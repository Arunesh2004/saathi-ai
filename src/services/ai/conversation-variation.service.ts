export class ConversationVariationService {
  /**
   * Generates a conversational injection to prevent repetitive AI templates.
   */
  static getVariationInstruction(messageCount: number): string {
    const strategies = [
      `[CONVERSATIONAL VARIATION]\nAvoid starting your response with "I understand" or "Here are some options." Start directly with a warm, natural observation about their situation.`,
      `[CONVERSATIONAL VARIATION]\nFrame your advice as a gentle suggestion rather than a formal plan. Use phrasing like "We could look into..." or "One path to consider is...".`,
      `[CONVERSATIONAL VARIATION]\nKeep the tone conversational and brief. Focus entirely on the immediate next step without summarizing everything we've discussed so far.`,
      `[CONVERSATIONAL VARIATION]\nInstead of listing options linearly, compare them naturally like a mentor weighing pros and cons out loud.`
    ];

    // Cycle through strategies based on message count to ensure variety
    return strategies[messageCount % strategies.length];
  }
}
