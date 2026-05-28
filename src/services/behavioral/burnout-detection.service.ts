export class BurnoutDetectionService {
  /**
   * Identifies signals of planning fatigue and cognitive overwhelm.
   */
  static detectBurnout(recentQueries: string[], activeGoalsCount: number): string[] {
    const burnoutIndicators: string[] = [];
    const queryStr = recentQueries.join(' ').toLowerCase();

    const fatiguePhrases = [
      'overwhelmed', 'too much', 'exhausted', 'can\'t keep up',
      'stress', 'give up', 'tired', 'too hard'
    ];

    let matchCount = 0;
    fatiguePhrases.forEach(phrase => {
      if (queryStr.includes(phrase)) matchCount++;
    });

    if (matchCount > 0) {
      burnoutIndicators.push('expressed_fatigue');
    }

    if (activeGoalsCount > 4) {
      burnoutIndicators.push('high_concurrent_goals');
    }

    return burnoutIndicators;
  }
}
