import { IntentService, ExtractedIntent } from './intent.service';
import { RetrievalService, RetrievalResult } from '../retrieval/retrieval.service';
import { EligibilityService, UserProfile } from '../eligibility/eligibility.service';
import { EducationIntelligenceService } from '../education/education.service';
import { MemoryService } from './memory.service';
import { GeminiService } from './gemini.service';
import { ResponseValidatorService } from './response-validator.service';
import { ResponseCacheService } from '../cache/response-cache.service';
import { GuidanceMemoryService } from '../memory/guidance-memory.service';
import { MemoryStoreService } from '../memory/memory-store.service';
import { MemoryGovernanceService } from '../memory/memory-governance.service';
import { GuidanceEngineService } from '../guidance/guidance-engine.service';
import { JourneyStageService } from '../planning/journey-stage.service';
import { BehavioralIntelligenceService } from '../behavioral/behavioral-intelligence.service';
import { ResponseExperienceService } from './response-experience.service';
import { ResponseIntegrityService } from './response-integrity.service';
import { LightweightRouterService } from '../routing/lightweight-router.service';
import { UncertaintyReasoningService } from '../semantic/uncertainty-reasoning.service';
import { RelationshipModeService } from '../relationship/relationship-mode.service';
import { RelationshipIntelligenceService } from '../relationship/relationship-intelligence.service';
import { GuidanceRestraintService } from '../relationship/guidance-restraint.service';
import { UnicodeNormalizerService } from '../security/unicode-normalizer.service';
import { PromptInjectionService } from '../security/prompt-injection.service';
import { SecurityAuditService } from '../security/security-audit.service';
import { Scheme } from '@/lib/datasets/schemes';
import { ChatMessage } from '@/types/chat';

export interface ChatOptions {
  language?: 'en' | 'hi';
  existingSummary?: string;
  sessionId?: string;
}

export class ChatService {
  /**
   * Phase 26: Adaptive Orchestration Pipeline with Tier-Based Depth Control.
   * TIER 0: Instant local response (greetings, acks) — no external calls.
   * TIER 1: Minimal orchestration — uncertainty/reflection queries.
   * TIER 2: Standard — scheme discovery, education planning.
   * TIER 3: Full depth — overwhelm, multi-goal, complex civic planning.
   */
  static async generateResponse(messages: ChatMessage[], options: ChatOptions = { language: 'en' }) {
    const language = options.language || 'en';
    const sessionId = options.sessionId || 'default-session';
    const userMessages = messages.filter(m => m.role === 'user');
    
    if (userMessages.length === 0) throw new Error("No user messages found");

    const rawLastQuery = userMessages[userMessages.length - 1].content;
    
    // ─── PHASE 27: SECURITY PIPELINE ─────────────────────────────────────────
    const lastQuery = UnicodeNormalizerService.normalize(rawLastQuery);
    const injectionCheck = PromptInjectionService.scan(lastQuery);

    if (!injectionCheck.isSafe) {
      SecurityAuditService.logInjectionAttempt(sessionId, injectionCheck.detectedVectors, injectionCheck.riskLevel);
      
      if (injectionCheck.riskLevel === 'HIGH' || injectionCheck.riskLevel === 'CRITICAL') {
        // Suppress deep orchestration and return safe downgrade immediately
        const safeResponse = language === 'hi' 
          ? "मैं एक सुरक्षित और सहायक नागरिक मार्गदर्शक हूँ। मैं आपकी सरकारी योजनाओं और शिक्षा से जुड़े सवालों में मदद कर सकता हूँ। आप किस बारे में जानना चाहते हैं?"
          : "I am a secure and helpful civic guide. I can assist you with government schemes and education pathways. What would you like to explore?";
        
        return {
          content: safeResponse,
          schemes: undefined,
          educationOpportunities: undefined,
          memorySummary: options.existingSummary || '', // Memory NOT updated
          usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
          metadata: { intent: null, retrievedCount: 0, profile: null },
        };
      }
    }

    // ─── PHASE 26: TIER 0 — INSTANT LIGHTWEIGHT RESPONSE ───────────────────
    const routerResult = LightweightRouterService.classify(lastQuery);
    
    if (routerResult.tier === 0 && routerResult.responseType) {
      const instantResponse = LightweightRouterService.getInstantResponse(routerResult.responseType, language);
      return {
        content: instantResponse,
        schemes: undefined,
        educationOpportunities: undefined,
        memorySummary: options.existingSummary || '',
        usage: { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 },
        metadata: { intent: null, retrievedCount: 0, profile: null },
      };
    }
    // ────────────────────────────────────────────────────────────────────────

    // ─── PHASE 26: UNCERTAINTY ROUTING ──────────────────────────────────────
    const uncertaintySignal = UncertaintyReasoningService.analyze(lastQuery);
    // ────────────────────────────────────────────────────────────────────────
    // 1. Intent Extraction
    let accumulatedProfile: UserProfile = {};
    let currentIntent: ExtractedIntent | null = null;
    
    try {
      for (const msg of userMessages) {
        currentIntent = await IntentService.extractIntent(msg.content, accumulatedProfile, msg.extractedData);
        accumulatedProfile = currentIntent.profile;
      }
    } catch (error: unknown) {
      const e = error as Error & { stage?: string };
      throw { stage: "intent_extraction", message: e.message, details: e };
    }

    if (!currentIntent) throw { stage: "intent_extraction", message: "Failed to extract intent" };
    const intent = currentIntent;

    // If domain confidence is low, we fallback to general guidance but still let Gemini handle the conversation
    if (intent.domainConfidence < 0.45 || uncertaintySignal.isUncertainty) {
      intent.domain = 'General Guidance';
    }

    // --- PHASE 20/21: LONGITUDINAL MEMORY ORCHESTRATION ---
    const existingProfile = await MemoryStoreService.getProfile(sessionId);
    
    // Evaluate Journey Stage
    const recentQueries = userMessages.slice(-3).map(m => m.content);
    const newStage = JourneyStageService.evaluateStage(existingProfile.journeyStage, recentQueries, existingProfile.completedMilestones);

    // Evaluate Behavioral State
    const behavioralState = BehavioralIntelligenceService.analyzeBehavior(recentQueries, existingProfile);

    // Evaluate Relationship State (Phase 25)
    const relationshipMode = RelationshipModeService.determineMode(lastQuery, existingProfile, intent);
    const trajectoryPatterns = RelationshipIntelligenceService.trackTrajectory(existingProfile, intent);
    const guidanceSaturationLevel = RelationshipIntelligenceService.calculateSaturation(existingProfile);

    const sanitizedExtraction = MemoryGovernanceService.sanitizeExtraction({
      activeGoals: intent.newGoals || [],
      unresolvedBlockers: intent.newBlockers || [],
      preferences: intent.newPreferences || {},
      educationalJourney: intent.academicState || {},
      strategicNotes: intent.strategicNotes || [],
      journeyStage: newStage,
      guidanceAdaptationMode: behavioralState.mode,
      hesitationPatterns: behavioralState.hesitationPatterns,
      burnoutIndicators: behavioralState.burnoutIndicators,
      motivationConfidence: behavioralState.motivationConfidence,
      relationshipMode,
      trajectoryPatterns,
      guidanceSaturationLevel
    });
    
    const updatedGuidanceProfile = GuidanceMemoryService.mergeProfile(existingProfile, sanitizedExtraction);
    
    // Save updated memory async (fire and forget) - EXCEPT if memory poisoning risk
    const isMemoryPoisoned = injectionCheck.riskLevel === 'MEDIUM' || injectionCheck.riskLevel === 'HIGH' || injectionCheck.riskLevel === 'CRITICAL';
    if (!isMemoryPoisoned) {
      MemoryStoreService.saveProfile(updatedGuidanceProfile).catch(e => console.error("Memory save failed:", e));
    } else {
      SecurityAuditService.log('PROMPT_INJECTION_ATTEMPT', sessionId, 'WARNING', { 
        action: 'MEMORY_WRITE_SUPPRESSED', 
        reason: 'Injection risk detected' 
      });
    }

    const strategicContext = GuidanceEngineService.generateStrategicContext(updatedGuidanceProfile);
    let restrainedContext = GuidanceRestraintService.applyRestraint(strategicContext, updatedGuidanceProfile.relationshipMode!);

    // Phase 26: Inject uncertainty calming context if detected
    if (uncertaintySignal.isUncertainty) {
      restrainedContext = `${restrainedContext}\n\n[UNCERTAINTY SIGNAL: ${uncertaintySignal.type}]\n${uncertaintySignal.calmingContext}`;
    }
    // ---------------------------------------------------

    // 2. Deterministic Domain Routing & Retrieval AND Memory Compression (PARALLEL)
    let retrievedSchemes: RetrievalResult[] | undefined = undefined;
    let educationOpportunities: import('@/types/education').EducationOpportunity[] | undefined = undefined;
    let academicState = intent.academicState;
    let schemesPayload: import('@/types/chat').Scheme[] | undefined = undefined;
    let rawSchemesForGemini: Scheme[] = [];

    const memoryPromise = MemoryService.compressHistory(messages, options.existingSummary || '').catch(e => {
      console.warn("Memory compression failed, continuing without history.", e);
      return { compressedSummary: options.existingSummary || '', recentMessages: messages };
    });

    // For TIER 1 (uncertainty/reflection) and uncertainty-flagged queries, skip retrieval entirely
    const shouldSkipRetrieval = routerResult.tier === 1 || uncertaintySignal.suppressRetrieval;

    const domainPromise = (async () => {
      if (shouldSkipRetrieval) return; // TIER 1 / uncertainty — skip all retrieval

      if (intent.domain === 'Education / Admissions') {
         const evalResult = EducationIntelligenceService.evaluatePathway(intent);
         educationOpportunities = evalResult.opportunities;
         academicState = evalResult.academicState;
      } else if (intent.domain === 'Social Welfare & Government Support') {
         const searchQuery = [
           ...intent.inferredCategories,
           intent.profile.state,
           intent.profile.occupation,
           intent.profile.disability_status ? 'disability' : '',
           intent.profile.gender,
           lastQuery
         ].filter(Boolean).join(' ');

         const cacheKey = ResponseCacheService.generateKey('schemes', searchQuery);
         const cached = ResponseCacheService.get<RetrievalResult[]>(cacheKey);

         if (cached) {
            retrievedSchemes = cached;
         } else {
           try {
             retrievedSchemes = await RetrievalService.searchSchemes(searchQuery, intent.profile, 2);
             ResponseCacheService.set(cacheKey, retrievedSchemes);
           } catch (error: unknown) {
             const e = error as Error & { stage?: string };
             console.error('[ChatService] Retrieval failed:', { stage: 'retrieval', error: e.message, details: e });
             retrievedSchemes = [];
           }
         }

         if (retrievedSchemes && retrievedSchemes.length > 0) {
           schemesPayload = retrievedSchemes
             .map(r => {
               const evalResult = EligibilityService.evaluate(intent.profile, r.scheme);
               // Phase 26: Hard eligibility enforcement — exclude hard-failed schemes entirely
               if (!evalResult.hardEligibilityPassed) {
                 return null; // This scheme is hard-ineligible for this user profile
               }
               return {
                 id: r.scheme.id,
                 title: r.scheme.title,
                 description: r.scheme.description,
                 matchPercentage: evalResult.scorePercentage,
                 matchLabel: evalResult.matchLabel,
                 category: r.scheme.category,
                 requiredDocuments: r.scheme.required_documents,
                 url: r.scheme.official_link,
                 ministry: r.scheme.ministry,
                 officialSourceType: r.scheme.officialSourceType,
                 lastReviewedAt: r.scheme.lastReviewedAt,
                 eligibilityState: evalResult.state,
               };
             })
             .filter(Boolean) as import('@/types/chat').Scheme[];
           rawSchemesForGemini = retrievedSchemes.map(r => r.scheme);
         }
      }
    })();

    // Await both independent pipelines
    const [memoryState] = await Promise.all([memoryPromise, domainPromise]);
    const memorySummary = memoryState.compressedSummary;

    // 4. Gemini Conversational Synthesis
    const geminiResponse = await GeminiService.generateGroundedResponse({
      query: lastQuery,
      language: language,
      userProfile: intent.profile,
      memorySummary: memorySummary,
      schemes: rawSchemesForGemini,
      educationOpportunities: educationOpportunities,
      academicState: academicState,
      domain: intent.domain,
      emotionalContext: intent.emotionalContext,
      strategicContext: restrainedContext,
      sessionId: sessionId
    });

    // 5. Final Safety Validation Layer
    const validation = ResponseValidatorService.validate(
      geminiResponse,
      rawSchemesForGemini,
      educationOpportunities
    );

    const finalContent = validation.isValid ? geminiResponse : validation.sanitizedResponse;
    const humanized = ResponseExperienceService.humanizeResponse(finalContent);
    const processedContent = ResponseExperienceService.applyConversationalMinimalism(humanized, updatedGuidanceProfile.relationshipMode);
    
    // Phase 26: Response integrity — strip ghost references if payload is empty
    const integrityCheckedContent = ResponseIntegrityService.enforceIntegrity(
      processedContent,
      (schemesPayload ?? []).length > 0,
      (educationOpportunities ?? []).length > 0,
      language
    );
    
    return {
      content: integrityCheckedContent,
      schemes: schemesPayload,
      educationOpportunities: educationOpportunities,
      memorySummary, // Return the updated memory string to the client
      usage: { prompt_tokens: 150, completion_tokens: 200, total_tokens: 350 }, // Mock metrics
      metadata: { intent, retrievedCount: rawSchemesForGemini.length + (educationOpportunities || []).length, profile: updatedGuidanceProfile }
    };
  }
}
