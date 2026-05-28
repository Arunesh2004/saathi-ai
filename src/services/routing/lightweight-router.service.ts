/**
 * LightweightRouterService
 * Phase 26: TIER 0 — Bypasses all orchestration for trivial conversational queries.
 * This is the most important latency optimization in the platform.
 */

export type OrchestrationTier = 0 | 1 | 2 | 3;

// Randomized natural responses for common lightweight queries
const LIGHTWEIGHT_RESPONSES_EN: Record<string, string[]> = {
  greeting: [
    "Hi! What would you like help with today?",
    "Hello! How can I help you?",
    "Namaste! What can I do for you?",
    "Hey there! What are you looking for today?",
  ],
  acknowledgment: [
    "Got it. What else would you like to know?",
    "Sure, let me know if there's anything else.",
    "Alright. Feel free to ask anything.",
    "Of course. What else can I help with?",
  ],
  gratitude: [
    "Happy to help! Anything else on your mind?",
    "Glad I could help. Let me know if you need more.",
    "You're welcome! Is there anything else?",
    "Of course. Feel free to ask anytime.",
  ],
  affirmation: [
    "Sure! Go ahead.",
    "Of course.",
    "Absolutely.",
    "Yes, let's do that.",
  ],
  uncertainty_simple: [
    "Take your time. What's weighing on you most right now?",
    "No rush. Tell me what's on your mind.",
    "That's okay. What would be most useful to talk through?",
  ],
};

const LIGHTWEIGHT_RESPONSES_HI: Record<string, string[]> = {
  greeting: [
    "नमस्ते! आज मैं आपकी कैसे मदद कर सकता हूँ?",
    "हेलो! बताइए, कैसे सहायता करूँ?",
    "नमस्ते! आज क्या खोज रहे हैं?",
  ],
  acknowledgment: [
    "ठीक है। और कुछ जानना है?",
    "समझ गया। कोई और सवाल हो तो पूछें।",
    "बिल्कुल। और क्या मदद चाहिए?",
  ],
  gratitude: [
    "खुशी हुई मदद करके! और कुछ जानना है?",
    "ठीक है! कोई और सवाल हो तो बताइए।",
    "जरूर पूछें कभी भी।",
  ],
  affirmation: [
    "बिल्कुल।",
    "हाँ, जरूर।",
    "हाँ, बताइए।",
  ],
  uncertainty_simple: [
    "कोई जल्दी नहीं। क्या बात परेशान कर रही है?",
    "ठीक है। बताइए क्या सोच रहे हैं।",
    "समझ में आता है। क्या सबसे पहले बात करें?",
  ],
};

/**
 * Detects if a query is a lightweight conversational message and returns a tier.
 */
export class LightweightRouterService {
  private static readonly TIER0_PATTERNS: Array<{ type: string; regex: RegExp }> = [
    { type: 'greeting', regex: /^(hi|hello|hey|namaste|hii|helo|howdy|sup|yo|good morning|good evening|good afternoon|नमस्ते|हेलो|हाय)[\s!.,?]*$/i },
    { type: 'acknowledgment', regex: /^(ok|okay|got it|alright|sure|cool|understood|i see|noted|ठीक है|समझ गया|अच्छा|हाँ ठीक है|ओके)[\s!.,?]*$/i },
    { type: 'gratitude', regex: /^(thanks|thank you|thank you so much|thanks a lot|dhanyawad|shukriya|धन्यवाद|शुक्रिया|थैंक्स)[\s!.,?]*$/i },
    { type: 'affirmation', regex: /^(yes|no|yeah|nope|yep|nah|haan|nahi|हाँ|नहीं|हां)[\s!.,?]*$/i },
    { type: 'uncertainty_simple', regex: /^(hmm|hm|uhh|umm|ah|oh|idk|i see|interesting)[\s!.,?]*$/i },
  ];

  private static readonly TIER1_PATTERNS: RegExp[] = [
    /^(what is|what are|how does|can you explain|tell me about|briefly|shortly|in short|quickly)/i,
    /^(who|where|when|which)\s+\w+/i,
  ];

  private static readonly UNCERTAINTY_PATTERNS: RegExp[] = [
    /\b(confused|don't know|cant decide|keep changing|what if i fail|not sure|maybe|or maybe|hesitat|worried|scared|afraid|anxious)\b/i,
    /\b(should i|is it worth|better or|vs\.?|versus|compare|which one|or the other)\b/i,
    /\b(give up|quit|stop trying|too hard|impossible|unrealistic|what's the point)\b/i,
  ];

  /**
   * Determines the orchestration tier for a given query.
   * TIER 0: Skip all orchestration, return instant local response.
   * TIER 1: Minimal orchestration (no behavioral, no memory compression).
   * TIER 2: Standard orchestration.
   * TIER 3: Full orchestration (overwhelm, complex civic planning).
   */
  static classify(query: string): { tier: OrchestrationTier; responseType?: string } {
    const trimmed = query.trim();

    // TIER 0: Exact or near-exact lightweight patterns
    for (const pattern of this.TIER0_PATTERNS) {
      if (pattern.regex.test(trimmed)) {
        return { tier: 0, responseType: pattern.type };
      }
    }

    // TIER 0 also for very short queries with no domain signal
    if (trimmed.split(/\s+/).length <= 3 && !/\b(scheme|yojana|disability|scholarship|pension|cuet|upsc|job|income|certificate|college)\b/i.test(trimmed)) {
      return { tier: 0, responseType: 'acknowledgment' };
    }

    // TIER 1: Simple informational questions
    for (const pattern of this.TIER1_PATTERNS) {
      if (pattern.test(trimmed)) return { tier: 1 };
    }

    // TIER 3: Overwhelm / high-complexity signals
    const overwhelmSignals = [
      /\b(overwhelm|stressed|anxious|everything|don't know where to start|too much|completely lost)\b/i,
      /\b(upsc|cuet|financial|family pressure|job|disability|certificate)\b.*\b(upsc|cuet|financial|family pressure|job|disability|certificate)\b/i, // multiple domains
    ];
    for (const pattern of overwhelmSignals) {
      if (pattern.test(trimmed)) return { tier: 3 };
    }

    // UNCERTAINTY: career doubt / hesitation → route to TIER 1 with uncertainty flag
    for (const pattern of this.UNCERTAINTY_PATTERNS) {
      if (pattern.test(trimmed)) return { tier: 1 };
    }

    // Default: TIER 2
    return { tier: 2 };
  }

  /**
   * Returns an instant lightweight response without calling any external service.
   * Only valid for TIER 0 queries.
   */
  static getInstantResponse(responseType: string, language: 'en' | 'hi'): string {
    const pool = language === 'hi' ? LIGHTWEIGHT_RESPONSES_HI : LIGHTWEIGHT_RESPONSES_EN;
    const responses = pool[responseType] || pool['acknowledgment'];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  /**
   * Checks if a query relates to career uncertainty / hesitation
   * to prevent forcing scheme retrieval on emotional/reflective queries.
   */
  static isUncertaintyQuery(query: string): boolean {
    return this.UNCERTAINTY_PATTERNS.some(p => p.test(query));
  }
}
