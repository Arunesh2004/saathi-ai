export class HesitationDetectionService {
  /**
   * Detects patterns of hesitation, uncertainty, or decision loops in recent queries.
   */
  static detectHesitation(recentQueries: string[]): string[] {
    const hesitationMarkers: string[] = [];
    const queryStr = recentQueries.join(' ').toLowerCase();

    const uncertaintyPhrases = [
      'not sure', 'what if', 'i don\'t know', 'confused', 
      'should i choose', 'can i really', 'fail', 'too hard',
      'worth it'
    ];

    let matchCount = 0;
    uncertaintyPhrases.forEach(phrase => {
      if (queryStr.includes(phrase)) matchCount++;
    });

    if (matchCount >= 2) {
      hesitationMarkers.push('decision_loop');
    }

    if (queryStr.includes('too late') || queryStr.includes('missed')) {
      hesitationMarkers.push('timeline_anxiety');
    }

    return hesitationMarkers;
  }
}
