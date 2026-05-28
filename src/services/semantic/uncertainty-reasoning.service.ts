/**
 * UncertaintyReasoningService
 * Phase 26: Detects career doubt, hesitation, existential questions, and fear-of-failure framing.
 * Signals the orchestrator to avoid forcing scheme retrieval and instead
 * provide calm comparative reasoning.
 */

export type UncertaintyType =
  | 'CAREER_DOUBT'
  | 'COMPARATIVE_ANXIETY'
  | 'IDENTITY_HESITATION'
  | 'FEAR_OF_FAILURE'
  | 'DECISION_FATIGUE'
  | 'MOTIVATION_COLLAPSE'
  | 'NONE';

export interface UncertaintySignal {
  isUncertainty: boolean;
  type: UncertaintyType;
  suppressRetrieval: boolean; // If true, do NOT trigger scheme/education retrieval
  calmingContext: string;     // Inject into prompt to guide the response tone
}

export class UncertaintyReasoningService {
  private static readonly PATTERNS: Array<{ type: UncertaintyType; regex: RegExp; suppressRetrieval: boolean }> = [
    {
      type: 'CAREER_DOUBT',
      regex: /\b(what if psychology|is psychology|psychology career|is (cuet|upsc|ssc|neet) worth|worth preparing for|good career|right field|right path|right choice)\b/i,
      suppressRetrieval: true,
    },
    {
      type: 'COMPARATIVE_ANXIETY',
      regex: /\b(should i choose|du or|private or government|which is better|which one|or the other|cuet or ssc|upsc or|compare|vs\.?|versus)\b/i,
      suppressRetrieval: true,
    },
    {
      type: 'IDENTITY_HESITATION',
      regex: /\b(keep changing|i don't know what i want|what do i actually want|not sure what|confused about my|don't know who i am|lost)\b/i,
      suppressRetrieval: true,
    },
    {
      type: 'FEAR_OF_FAILURE',
      regex: /\b(what if i fail|fail all|scared to fail|not good enough|not smart enough|waste of time|no point|give up|should i quit|is it too late)\b/i,
      suppressRetrieval: true,
    },
    {
      type: 'DECISION_FATIGUE',
      regex: /\b(can't decide|cannot decide|keep changing my mind|going in circles|stuck|paralyzed|overwhelmed by choices|too many options)\b/i,
      suppressRetrieval: false, // May need some context
    },
    {
      type: 'MOTIVATION_COLLAPSE',
      regex: /\b(failing at everything|nothing is working|nothing works|feeling hopeless|don't want to|no motivation|what's the point|why bother)\b/i,
      suppressRetrieval: true,
    },
  ];

  private static readonly CALMING_CONTEXTS: Record<UncertaintyType, string> = {
    CAREER_DOUBT: `The user is expressing doubt about a career path. Do NOT recommend schemes or courses. Instead, briefly acknowledge the uncertainty, offer 1-2 concrete factual considerations (e.g., job market, exam difficulty) without pressure, and let the user reflect. Be calm, brief, and grounded.`,
    COMPARATIVE_ANXIETY: `The user is anxious about choosing between options. Do NOT force a recommendation. Instead, briefly name 1-2 real distinguishing factors between the options they mentioned. Keep it short and factual. Let them decide. Do not add strategic framing.`,
    IDENTITY_HESITATION: `The user doesn't know what they want. Do NOT retrieve schemes or pathways. Instead, ask one simple, open-ended question to help them clarify their priorities. Keep the response very short and non-judgmental.`,
    FEAR_OF_FAILURE: `The user is expressing fear of failure. Do NOT give a motivational speech. Instead, briefly acknowledge that uncertainty is normal, state one concrete and realistic perspective, and end without pressure. Keep the tone calm and human, not therapeutic.`,
    DECISION_FATIGUE: `The user is fatigued by too many choices. Simplify. Pick ONE thing to focus on if possible, or ask what matters most to them right now. Avoid adding more options or analysis.`,
    MOTIVATION_COLLAPSE: `The user is expressing a sense of failure or hopelessness. Do NOT retrieve schemes. Do NOT offer unsolicited advice. Briefly acknowledge what they said in one calm sentence, and ask what's been hardest lately. Keep it conversational, not clinical.`,
    NONE: '',
  };

  static analyze(query: string): UncertaintySignal {
    for (const pattern of this.PATTERNS) {
      if (pattern.regex.test(query)) {
        return {
          isUncertainty: true,
          type: pattern.type,
          suppressRetrieval: pattern.suppressRetrieval,
          calmingContext: this.CALMING_CONTEXTS[pattern.type],
        };
      }
    }
    return {
      isUncertainty: false,
      type: 'NONE',
      suppressRetrieval: false,
      calmingContext: '',
    };
  }
}
