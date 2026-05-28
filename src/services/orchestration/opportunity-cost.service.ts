export class OpportunityCostService {
  /**
   * Evaluates opportunity costs and generates a strategic tradeoff note.
   */
  static evaluateTradeoffs(goals: string[]): string {
    const goalsStr = goals.join(' ').toLowerCase();

    if (goalsStr.includes('job') && (goalsStr.includes('exam') || goalsStr.includes('upsc'))) {
      return `[STRATEGY: OPPORTUNITY COST]\nThe user is weighing immediate employment vs long-term exam prep. Gently explain the tradeoff: taking a full-time job provides financial security now but limits daily prep hours, potentially delaying exam success. Offer to help them balance this (e.g., part-time work or longer prep timeline).`;
    }

    if (goalsStr.includes('scholarship') && goalsStr.includes('renew')) {
      return `[STRATEGY: DEPENDENCY OPPORTUNITY COST]\nDelaying document renewal (like a disability certificate) carries the immediate opportunity cost of missing upcoming scholarship deadlines. Emphasize document readiness as the prerequisite to financial aid.`;
    }

    return '';
  }
}
