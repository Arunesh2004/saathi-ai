import { GoogleGenAI } from '@google/genai';
import { PromptBuilder } from './prompt.builder';
import { UserProfile } from '../eligibility/eligibility.service';
import { Scheme } from '@/lib/datasets/schemes';
import { EducationOpportunity, AcademicState, TransitionResult } from '@/types/education';
import { TokenBudgetService } from '../security/token-budget.service';
import { SecurityAuditService } from '../security/security-audit.service';

// Ensure the API key is available
const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) {
  console.warn("GEMINI_API_KEY is missing from environment variables.");
}

const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export interface GroundedGenerationParams {
  query: string;
  language: 'en' | 'hi';
  userProfile: Partial<UserProfile>;
  memorySummary?: string;
  schemes?: Scheme[];
  educationOpportunities?: (EducationOpportunity & { transition?: TransitionResult })[];
  academicState?: AcademicState;
  domain: string;
  emotionalContext?: string;
  strategicContext?: string;
  sessionId?: string;
}

export class GeminiService {
  private static buildGracefulFallbackResponse(params: GroundedGenerationParams): string {
    const isHi = params.language === 'hi';
    
    // Phase 26: Humane fallback — never expose infrastructure narration
    if (params.schemes && params.schemes.length > 0) {
      return isHi 
        ? 'आपकी स्थिति के आधार पर कुछ विकल्प नीचे दिखाए गए हैं।'
        : 'Here are some options that may be relevant to your situation.';
    }
    
    if (params.educationOpportunities && params.educationOpportunities.length > 0) {
      return isHi 
        ? 'आपकी शैक्षणिक पृष्ठभूमि के आधार पर कुछ अवसर नीचे दिए गए हैं।'
        : 'Here are some educational opportunities that match your background.';
    }
    
    // General fallback — ask a clarifying question, not a system confession
    return isHi
      ? 'क्या आप थोड़ा और बता सकते हैं? मैं आपको सटीक सहायता देना चाहता हूँ।'
      : 'Could you tell me a bit more? I want to make sure I give you the right guidance.';
  }

  private static cleanupResponse(text: string): string {
    if (!text) return '';
    // Strip accidental JSON or code blocks if any leaked
    let cleaned = text.replace(/```(?:json|markdown|html)?[\s\S]*?```/g, '');
    // Clean up multiple newlines
    cleaned = cleaned.replace(/\n{3,}/g, '\n\n');
    return cleaned.trim();
  }

  /**
   * Generates a conversational response that is strictly grounded in the provided datasets.
   */
  static async generateGroundedResponse(params: GroundedGenerationParams): Promise<string> {
    const {
      query,
      language,
      userProfile,
      memorySummary,
      schemes,
      educationOpportunities,
      academicState,
      domain,
      emotionalContext,
      sessionId = 'default-session'
    } = params;

    // 1. Construct Domain-Specific System Instructions
    const systemPrompt = PromptBuilder.buildPrompt(domain, language);

    // 2. Format Context Data
    const profileKeys = Object.keys(userProfile);
    let contextData = '';
    
    if (profileKeys.length > 0) {
      contextData += `\n[PROFILE]: ${profileKeys.map(k => `${k}: ${(userProfile as Record<string, unknown>)[k]}`).join(' | ')}\n`;
    }

    if (memorySummary && memorySummary.length > 5) {
      contextData += `\n[MEMORY]: ${memorySummary.replace(/\n/g, ' ')}\n`;
    }

    if (academicState && Object.keys(academicState).length > 0) {
      contextData += `\n[ACADEMIC]: ${Object.entries(academicState).map(([k,v]) => `${k}:${v}`).join(' | ')}\n`;
    }

    if (emotionalContext) {
      contextData += `\n[EMOTIONAL STATE]: User is feeling ${emotionalContext}. Ensure the tone is appropriately empathetic.\n`;
    }

    if (params.strategicContext) {
      contextData += `\n${params.strategicContext}\n`;
    }

    if ((schemes && schemes.length > 0) || (educationOpportunities && educationOpportunities.length > 0)) {
      contextData += `\n[RETRIEVED DATA (STRICT GROUNDING)]:\n`;
      
      if (schemes && schemes.length > 0) {
        schemes.forEach(s => {
          // Compress deterministic JSON to flat string
          const flatRules = typeof s.eligibility_rules === 'object' ? JSON.stringify(s.eligibility_rules) : s.eligibility_rules;
          contextData += `- SCHEME: ${s.title}. Rules: ${flatRules}. Benefits: ${s.benefits?.join(', ')}\n`;
        });
      }

      if (educationOpportunities && educationOpportunities.length > 0) {
        educationOpportunities.forEach(e => {
          contextData += `- EDU: ${e.course} @ ${e.university} (Exam: ${e.entranceExam}). Eligibility: ${e.eligibility}.\n`;
          if (e.transition) {
            contextData += `  Compatibility: ${e.transition.compatibility}. Notes: ${e.transition.compatibilityReasoning.join(' ')}\n`;
          }
        });
      }
    }

    const prompt = `${systemPrompt}\n${contextData}\n\nUSER: "${query}"\n\nProvide your response now:`;

    // ─── PHASE 27: TOKEN BUDGET GOVERNANCE ─────────────────────────────────────
    // Rough estimation: 1 character ~ 0.25 tokens
    const estimatedPromptTokens = Math.ceil(prompt.length * 0.25);
    const budget = TokenBudgetService.evaluateBudget(sessionId, estimatedPromptTokens);
    
    if (!budget.allowed) {
      SecurityAuditService.logTokenExhaustion(sessionId, estimatedPromptTokens);
      throw new Error("TOKEN_BUDGET_EXHAUSTED");
    }

    if (budget.degradationApplied) {
      SecurityAuditService.log('TOKEN_BUDGET_EXCEEDED', sessionId, 'WARNING', { 
        action: 'DEGRADATION_APPLIED',
        maxOutputTokens: budget.maxOutputTokens
      });
    }

    const timeoutPromise = new Promise<never>((_, reject) => {
      setTimeout(() => reject(new Error('GEMINI_TIMEOUT')), 15000);
    });

    try {
      const response = await Promise.race([
        ai.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            temperature: 0.3, // Low temperature for groundedness, slightly above 0 for natural warmth
            maxOutputTokens: budget.maxOutputTokens
          }
        }),
        timeoutPromise
      ]) as unknown as Record<string, unknown>;

      // Record Usage
      // If the API returns actual usage stats, we should use them, but fallback to estimation
      const actualOutputTokens = Math.ceil(JSON.stringify(response).length * 0.25);
      TokenBudgetService.recordUsage(sessionId, estimatedPromptTokens + actualOutputTokens);

      // Safe candidate traversal
      const candidates = response?.candidates as Array<Record<string, unknown>> | undefined;
      const content = candidates?.[0]?.content as Record<string, unknown> | undefined;
      const parts = content?.parts as Array<Record<string, unknown>> | undefined;
      const text = parts?.[0]?.text as string | undefined || response?.text as string;
      
      if (!text || text.trim().length === 0) {
        console.warn("[GeminiService] Empty response received from Gemini.");
        return this.buildGracefulFallbackResponse(params);
      }

      return this.cleanupResponse(text);
      
    } catch (error: unknown) {
      console.error("[GeminiService] Generation Error/Timeout:", (error as Error)?.message || error);
      return this.buildGracefulFallbackResponse(params);
    }
  }
}
