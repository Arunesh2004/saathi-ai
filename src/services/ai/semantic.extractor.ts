import { GoogleGenAI } from '@google/genai';
import { ExtractedIntent } from './intent.service';
import { UserProfile } from '../eligibility/eligibility.service';

export class SemanticExtractor {
  static async extract(
    query: string,
    existingProfile: UserProfile
  ): Promise<Partial<ExtractedIntent> & { profileUpdates?: Partial<UserProfile> } | null> {
    if (!process.env.GEMINI_API_KEY) {
      return null;
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      
      const systemPrompt = `You are the Semantic Extraction Layer for Saathi AI, a civic-tech public assistance AI for India (Bharat).
Your ONLY job is to UNDERSTAND the user's natural language, emotional context, infer relevant entities, and ROUTE the query to the correct domain.
DO NOT invent schemes. DO NOT make assumptions about eligibility.
Extract explicit and implicitly inferred fields from the user's query.
Keep in mind colloquial Indian phrasing, "yojna" terminology, and mixed Hindi-English speech.

CRITICAL ROUTING RULES:
- CUET, college admissions, exams, NEET, JEE, university cutoffs MUST route to "Education / Admissions" (not Social Welfare).
- Vacancies, hiring, job interviews MUST route to "Jobs / Employment".
- Pensions, disability support, subsidies, and government welfare schemes MUST route to "Social Welfare & Government Support".

Examples:
- "My father had an accident and cannot walk" -> Infer disability_status = true, domain = Social Welfare & Government Support.
- "We are financially struggling, sister wants to study" -> Infer emotionalContext: hardship, inferredCategories: scholarship, domain = Education / Admissions or Social Welfare & Government Support.
- "CUET PG psychology admissions" -> domain = Education / Admissions, academicState.targetEducation = "PG", academicState.targetField = "Psychology".
- "I did BA Humanities, want to do MA Psychology" -> academicState.currentEducation = "BA", academicState.currentField = "Humanities", academicState.targetEducation = "MA", academicState.targetField = "Psychology".

Output MUST be valid JSON with the following structure:
{
  "profileUpdates": { "age": number, "state": string, "income": number, "disability_status": boolean, "occupation": string, "gender": "male"|"female"|"other", "name": string, "category": string },
  "academicState": { "currentEducation": string, "currentField": string, "targetEducation": string, "targetField": string, "examPathway": string, "careerGoal": string, "confidence": number, "inferredFrom": ["string array"], "uncertaintyFlags": ["string array"] },
  "newGoals": ["string array of long-term goals identified"],
  "newBlockers": ["string array of unresolved blockers identified"],
  "newPreferences": { "key": "boolean or string value" },
  "strategicNotes": ["string array of strategic mentorship notes"],
  "queryType": "Greeting" | "Identity / Introduction" | "Casual Conversation" | "Capability Discovery" | "Scheme Inquiry" | "Eligibility Inquiry" | "Verification" | "Guidance / Application Support" | "Out of Domain",
  "activeGoal": "eligibility_discovery" | "pension_inquiry" | "scholarship_search" | "disability_assistance" | "application_guidance" | "general",
  "domain": "Social Welfare & Government Support" | "Education / Admissions" | "Jobs / Employment" | "General Guidance" | "Unsupported / Out-of-Scope",
  "domainConfidence": 0.0 to 1.0,
  "domainReasoning": ["string array explaining why this domain was chosen"],
  "inferredCategories": ["string array"],
  "emotionalContext": "distress" | "hardship" | "uncertainty" | "confusion" | "urgency" | "neutral",
  "confidence": 0.0 to 1.0,
  "reasoning": "brief explanation of why you extracted this (especially if confidence is low or assumptions were made)"
}

IMPORTANT: If you are guessing an entity and have low confidence, do NOT include it in profileUpdates. Set confidence lower (e.g. 0.4) so the system knows to ask clarification questions.
Respond ONLY with the JSON object.`;

      const userPrompt = `Existing Profile: ${JSON.stringify(existingProfile)}\n\nUser Query: "${query}"\n\nExtract JSON:`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [
          { role: 'user', parts: [{ text: systemPrompt + '\n\n' + userPrompt }] }
        ],
        config: {
          responseMimeType: 'application/json',
          temperature: 0.1
        }
      });

      const text = response.text;
      if (!text) return null;

      const parsed = JSON.parse(text);
      return parsed;
    } catch (error) {
      console.error('Semantic LLM Extraction failed:', error);
      return null;
    }
  }
}
