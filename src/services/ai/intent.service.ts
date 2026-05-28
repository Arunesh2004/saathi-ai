import { UserProfile } from '@/services/eligibility/eligibility.service';
import { AcademicState } from '@/types/education';
import { DocumentData, FieldSource } from '@/types/ocr';
import { SemanticExtractor } from './semantic.extractor';

export type IntentTier = 'Greeting' | 'Identity / Introduction' | 'Casual Conversation' | 'Capability Discovery' | 'Scheme Inquiry' | 'Eligibility Inquiry' | 'Verification' | 'Guidance / Application Support' | 'Recommendation' | 'Follow-up Support' | 'Discovery' | 'Out of Domain';
export type ConversationGoal = 'eligibility_discovery' | 'pension_inquiry' | 'scholarship_search' | 'disability_assistance' | 'application_guidance' | 'general';
export type DomainType = 'Social Welfare & Government Support' | 'Education / Admissions' | 'Jobs / Employment' | 'General Guidance' | 'Unsupported / Out-of-Scope';

export type EmotionalContext = 'distress' | 'hardship' | 'uncertainty' | 'confusion' | 'urgency' | 'neutral';
export type EmotionalIntensity = 'mild' | 'moderate' | 'high';

export interface ExtractedIntent {
  profile: UserProfile;
  queryType: IntentTier;
  activeGoal: ConversationGoal;
  inferredCategories: string[];
  knownFields: (keyof UserProfile)[];
  missingFields: (keyof UserProfile)[];
  uncertainFields: (keyof UserProfile)[];
  domain: DomainType;
  domainConfidence: number;
  domainReasoning: string[];
  academicState?: AcademicState;
  emotionalContext?: EmotionalContext;
  emotionalIntensity?: EmotionalIntensity;
  confidence?: number;
  reasoning?: string;
  // Longitudinal guidance memory
  newGoals?: string[];
  newBlockers?: string[];
  newPreferences?: Record<string, boolean | string>;
  strategicNotes?: string[];
}

export class IntentService {
  /**
   * Upgraded Simulated LLM Intent Extraction with memory correction, OCR merging, and active goal tracking.
   */
  static async extractIntent(query: string, existingProfile: UserProfile = {}, extractedData?: DocumentData): Promise<ExtractedIntent> {
    const qLower = query.toLowerCase();
    
    // --- SEMANTIC HYBRID LAYER (LLM-first approach) ---
    const semanticResult = await SemanticExtractor.extract(query, existingProfile);
    
    if (semanticResult && semanticResult.confidence !== undefined) {
       const profile: UserProfile = { ...existingProfile };
       if (!profile.fieldSources) profile.fieldSources = {};
       
       if (semanticResult.profileUpdates) {
          for (const [key, val] of Object.entries(semanticResult.profileUpdates)) {
             (profile as Record<string, unknown>)[key] = val;
             profile.fieldSources[key] = 'llm_inferred';
          }
       }
       
       // Process OCR Extracted Data Overrides (Highest Confidence)
       if (extractedData && extractedData.fields) {
         for (const field of extractedData.fields) {
           if (field.label === 'Disability') {
              profile.disability_status = true;
              profile.fieldSources.disability_status = 'ocr_verified';
              const pctMatch = field.value.match(/(\d+)%/);
              if (pctMatch) {
                profile.disability_percentage = parseInt(pctMatch[1], 10);
                profile.fieldSources.disability_percentage = 'ocr_verified';
              }
           }
           if (field.label === 'Annual Income') {
              const incMatch = field.value.match(/(\d+)/);
              if (incMatch) {
                profile.income = parseInt(incMatch[0], 10);
                profile.fieldSources.income = 'ocr_verified';
              }
           }
           if (field.label === 'State') {
              profile.state = field.value.toLowerCase();
              profile.fieldSources.state = 'ocr_verified';
           }
         }
       }
       
       const knownFields: (keyof UserProfile)[] = Object.keys(profile).filter(k => k !== 'fieldSources') as (keyof UserProfile)[];
       const allExpectedFields: (keyof UserProfile)[] = ['age', 'income', 'state', 'occupation', 'gender', 'category'];
       const missingFields: (keyof UserProfile)[] = allExpectedFields.filter(f => !knownFields.includes(f));
       const uncertainFields: (keyof UserProfile)[] = knownFields.filter(f => profile.fieldSources?.[f] === 'llm_inferred');

       return {
         profile,
         queryType: semanticResult.queryType || 'Scheme Inquiry',
         activeGoal: semanticResult.activeGoal || 'general',
         inferredCategories: semanticResult.inferredCategories || [],
         knownFields,
         missingFields,
         uncertainFields,
         domain: semanticResult.domain || 'Social Welfare & Government Support',
         domainConfidence: semanticResult.domainConfidence ?? 1.0,
         domainReasoning: semanticResult.domainReasoning || ['Inferred by Semantic Layer'],
         academicState: semanticResult.academicState,
         emotionalContext: semanticResult.emotionalContext,
         emotionalIntensity: semanticResult.emotionalContext === 'distress' || semanticResult.emotionalContext === 'urgency' ? 'high' : (semanticResult.emotionalContext === 'hardship' ? 'moderate' : 'mild'),
         confidence: semanticResult.confidence,
         reasoning: semanticResult.reasoning,
         newGoals: semanticResult.newGoals,
         newBlockers: semanticResult.newBlockers,
         newPreferences: semanticResult.newPreferences,
         strategicNotes: semanticResult.strategicNotes
       };
    }

    // --- DETERMINISTIC FALLBACK (Regex) ---
    const profile: UserProfile = { ...existingProfile };
    if (!profile.fieldSources) profile.fieldSources = {};
    
    // Negation-aware memory correction
    const negations = [
      { regex: /\bnot (?:a )?(student|studying)\b/, field: 'occupation' },
      { regex: /\bnot (?:a )?(farmer|farming)\b/, field: 'occupation' },
      { regex: /\bnot (?:disabled|divyang)\b/, field: 'disability_status' },
      { regex: /\bnot (?:my )?(father|mother|sister|spouse|child)\b/, field: 'forWhom' },
      { regex: /\bnot (?:sc|st|obc|minority)\b/, field: 'category' }
    ];
    for (const neg of negations) {
      if (neg.regex.test(qLower)) {
        delete profile[neg.field as keyof UserProfile];
        if (profile.fieldSources) delete profile.fieldSources[neg.field];
      }
    }

    // Deterministic Emotional Context & Intensity Extraction
    let emotionalContext: EmotionalContext | undefined = undefined;
    let emotionalIntensity: EmotionalIntensity = 'mild';
    
    if (qLower.match(/\b(urgent|emergency|immediately|jaldi|turant)\b/)) {
      emotionalContext = 'urgency';
      emotionalIntensity = 'high';
    } else if (qLower.match(/\b(distress|help me|die|pain|bimar|hospital)\b/)) {
      emotionalContext = 'distress';
      emotionalIntensity = 'high';
    } else if (qLower.match(/\b(hardship|poor|struggle|struggling|garib|paise nahi|debt|karza|financial)\b/)) {
      emotionalContext = 'hardship';
      emotionalIntensity = 'moderate';
    } else if (qLower.match(/\b(confused|don't know|samajh nahi|what to do)\b/)) {
      emotionalContext = 'confusion';
      emotionalIntensity = 'mild';
    }

    // Process OCR Extracted Data First (Highest Confidence)
    if (extractedData && extractedData.fields) {
      for (const field of extractedData.fields) {
        if (field.label === 'Disability') {
           profile.disability_status = true;
           profile.fieldSources.disability_status = 'ocr_verified';
           const pctMatch = field.value.match(/(\d+)%/);
           if (pctMatch) {
             profile.disability_percentage = parseInt(pctMatch[1], 10);
             profile.fieldSources.disability_percentage = 'ocr_verified';
           }
        }
        if (field.label === 'Annual Income') {
           const incMatch = field.value.match(/(\d+)/);
           if (incMatch) {
             profile.income = parseInt(incMatch[0], 10);
             profile.fieldSources.income = 'ocr_verified';
           }
        }
        if (field.label === 'State') {
           profile.state = field.value.toLowerCase();
           profile.fieldSources.state = 'ocr_verified';
        }
      }
    }
    
    // Natural Language Extraction (Lower confidence than OCR, update only if not OCR verified)
    const setField = (key: keyof UserProfile, val: string | number | boolean, source: FieldSource) => {
      if (profile.fieldSources![key] !== 'ocr_verified') {
        (profile as Record<string, unknown>)[key] = val;
        profile.fieldSources![key] = source;
      }
    };

    // Age Extraction
    const ageMatch = qLower.match(/(?:i am|age is|age|i'm)\s*(\d{1,2})/);
    if (ageMatch && ageMatch[1]) setField('age', parseInt(ageMatch[1], 10), 'llm_inferred');

    // Income Extraction
    const incomeMatch = qLower.match(/(?:income|earn|salary)\s*(?:is\s*)?(?:rs\.?|₹)?\s*(\d+)\s*(lakh|k|thousand)?/);
    if (incomeMatch) {
      let amount = parseInt(incomeMatch[1], 10);
      const multiplier = incomeMatch[2];
      if (multiplier === 'lakh') amount *= 100000;
      if (multiplier === 'k' || multiplier === 'thousand') amount *= 1000;
      setField('income', amount, 'llm_inferred');
    }

    // State Extraction
    const states = ['maharashtra', 'karnataka', 'gujarat', 'delhi', 'punjab', 'uttar pradesh', 'bihar', 'rajasthan', 'tamil nadu'];
    for (const state of states) {
      if (qLower.includes(state)) {
        setField('state', state, 'llm_inferred');
        break;
      }
    }

    // Occupation Extraction
    if (qLower.match(/\b(farmer|farming|agriculture|kisan)\b/)) {
      setField('occupation', 'farmer', 'llm_inferred');
    } else if (qLower.match(/\b(student|studying|vidyarthi|padhai)\b/)) {
      setField('occupation', 'student', 'llm_inferred');
    } else if (qLower.match(/\b(business|startup|entrepreneur|vyapar)\b/)) {
      setField('occupation', 'business', 'llm_inferred');
    }

    // Relationship / For Whom Extraction
    if (qLower.match(/\b(father|dad|papa)\b/)) setField('forWhom', 'father', 'llm_inferred');
    else if (qLower.match(/\b(mother|mom|maa|mummy)\b/)) setField('forWhom', 'mother', 'llm_inferred');
    else if (qLower.match(/\b(sister|brother|bhai|behen)\b/)) setField('forWhom', 'sister', 'llm_inferred');
    else if (qLower.match(/\b(child|son|daughter|beta|beti)\b/)) setField('forWhom', 'child', 'llm_inferred');
    else if (qLower.match(/\b(spouse|husband|wife|pati|patni)\b/)) setField('forWhom', 'spouse', 'llm_inferred');
    else if (qLower.match(/\b(myself|me|mera)\b/)) setField('forWhom', 'self', 'llm_inferred');

    // Gender Extraction
    if (qLower.includes('woman') || qLower.includes('female') || qLower.includes('girl') || qLower.includes('mahila')) {
      setField('gender', 'female', 'llm_inferred');
    } else if (qLower.includes('man') || qLower.includes('male') || qLower.includes('boy') || qLower.includes('purush')) {
      setField('gender', 'male', 'llm_inferred');
    }

    // Disability
    if (qLower.includes('disability') || qLower.includes('handicap') || qLower.includes('disabled') || qLower.includes('blind') || qLower.includes('divyang')) {
      setField('disability_status', true, 'llm_inferred');
    }

    // Category
    if (qLower.match(/\b(sc|st|obc|minority)\b/)) {
       if(qLower.match(/\bminority\b/)) setField('category', 'Minority', 'llm_inferred');
       if(qLower.match(/\bsc\b/)) setField('category', 'SC', 'llm_inferred');
       if(qLower.match(/\bst\b/)) setField('category', 'ST', 'llm_inferred');
    }
    
    // Education
    if (qLower.includes('graduate') || qLower.includes('degree')) setField('education', 'Graduate', 'llm_inferred');
    else if (qLower.includes('12th') || qLower.includes('inter')) setField('education', '12th Pass', 'llm_inferred');
    else if (qLower.includes('10th') || qLower.includes('matric')) setField('education', '10th Pass', 'llm_inferred');

    // Name Extraction
    const nameMatch = qLower.match(/(?:my name is|mera naam hai|mera naam)\s+([a-zA-Z]+)/);
    if (nameMatch) {
       setField('name', nameMatch[1].charAt(0).toUpperCase() + nameMatch[1].slice(1), 'llm_inferred');
    }

    // Intent Tier Classification
    let queryType: IntentTier = 'Scheme Inquiry';
    const greetings = ['hi', 'hello', 'namaste', 'hey', 'start', 'good morning', 'good evening', 'good afternoon'];
    
    if (extractedData) {
      queryType = 'Verification';
    } else if (greetings.some(g => qLower === g || qLower.startsWith(`${g} `) || qLower === `${g}!`)) {
      queryType = 'Greeting';
    } else if (qLower.includes('my name is') || qLower.match(/i am [a-z]+$/) || qLower.includes('mera naam')) {
      queryType = 'Identity / Introduction';
    } else if (qLower.includes('how are you') || qLower.includes('thank you') || qLower.includes('thanks') || qLower.includes('what are you doing') || qLower.includes('nice to meet you') || qLower === 'ok' || qLower === 'okay') {
      queryType = 'Casual Conversation';
    } else if (qLower.includes('what can you do') || qLower.includes('help me') || qLower.includes('who are you') || qLower.includes('features')) {
      queryType = 'Capability Discovery';
    } else if (qLower.includes('am i eligible') || qLower.includes('can i apply') || qLower.includes('eligibility') || qLower.includes('patrata')) {
      queryType = 'Eligibility Inquiry';
    } else if (qLower.includes('how to apply') || qLower.includes('application process') || qLower.includes('where to apply') || qLower.includes('apply kaise') || qLower.includes('guidance')) {
      queryType = 'Guidance / Application Support';
    } else if (qLower.includes('weather') || qLower.includes('movie') || qLower.includes('joke') || qLower.includes('play song')) {
      queryType = 'Out of Domain';
    } else if (qLower.match(/\b(scheme|yojana|pension|scholarship|search|madad|chahiye)\b/)) {
      queryType = 'Scheme Inquiry';
    } else {
      queryType = 'Scheme Inquiry';
    }


    // Goal Tracking (Context Resets)
    let activeGoal: ConversationGoal = 'general';
    if (qLower.includes('pension') || qLower.includes('old age')) activeGoal = 'pension_inquiry';
    else if (qLower.includes('scholarship') || profile.occupation === 'student') activeGoal = 'scholarship_search';
    else if (qLower.includes('disability') || profile.disability_status) activeGoal = 'disability_assistance';
    else if (queryType === 'Eligibility Inquiry' || queryType === 'Scheme Inquiry') activeGoal = 'eligibility_discovery';
    else if (queryType === 'Guidance / Application Support') activeGoal = 'application_guidance';

    // Inferred Categories
    const inferredCategories: string[] = [];
    if (profile.occupation === 'farmer' || qLower.includes('crop') || qLower.includes('farm') || qLower.includes('krishi')) inferredCategories.push('agriculture');
    if (profile.occupation === 'student' || qLower.includes('education') || qLower.includes('college') || qLower.includes('scholarship')) inferredCategories.push('scholarship');
    if (profile.disability_status) inferredCategories.push('disability');
    if (qLower.includes('pension') || qLower.includes('retirement') || qLower.includes('old age') || qLower.includes('vridhavastha')) inferredCategories.push('pension');
    if (qLower.includes('business') || qLower.includes('loan')) inferredCategories.push('women_entrepreneurship');

    // Domain Routing & Locks (Deterministic)
    let domain: DomainType = 'Social Welfare & Government Support';
    let domainConfidence = 0.5;
    const domainReasoning: string[] = ['Deterministic fallback'];

    if (qLower.match(/\b(cuet|university|admissions|college|cutoff|jee|neet)\b/)) {
      domain = 'Education / Admissions';
      domainConfidence = 1.0;
      domainReasoning.push('Detected explicit education/admission keyword');
    } else if (qLower.match(/\b(vacancy|jobs|hiring|interview|career)\b/)) {
      domain = 'Jobs / Employment';
      domainConfidence = 1.0;
      domainReasoning.push('Detected explicit employment keyword');
    } else if (qLower.match(/\b(pension|scheme|disability|subsidy|yojana)\b/)) {
      domain = 'Social Welfare & Government Support';
      domainConfidence = 1.0;
      domainReasoning.push('Detected explicit welfare keyword');
    }

    // Field Tracking
    const knownFields: (keyof UserProfile)[] = Object.keys(profile).filter(k => k !== 'fieldSources') as (keyof UserProfile)[];
    const allExpectedFields: (keyof UserProfile)[] = ['age', 'income', 'state', 'occupation', 'gender', 'category'];
    const missingFields: (keyof UserProfile)[] = allExpectedFields.filter(f => !knownFields.includes(f));
    const uncertainFields: (keyof UserProfile)[] = knownFields.filter(f => profile.fieldSources?.[f] === 'llm_inferred'); 

    return {
      profile,
      queryType,
      activeGoal,
      inferredCategories,
      knownFields,
      missingFields,
      uncertainFields,
      domain,
      domainConfidence,
      domainReasoning,
      emotionalContext,
      emotionalIntensity
    };
  }
}
