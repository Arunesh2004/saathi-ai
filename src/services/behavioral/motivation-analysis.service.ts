export class MotivationAnalysisService {
  /**
   * Differentiates exploratory curiosity from serious commitment.
   */
  static analyzeMotivation(
    recentQueries: string[], 
    activeGoals: string[], 
    existingConfidence: Record<string, number>
  ): Record<string, number> {
    const updatedConfidence = { ...existingConfidence };
    const queryStr = recentQueries.join(' ').toLowerCase();

    activeGoals.forEach(goal => {
      const lowerGoal = goal.toLowerCase();
      // Simple heuristic: if the goal is mentioned in recent queries, increase confidence
      if (queryStr.includes(lowerGoal) || queryStr.includes(lowerGoal.split(' ')[0])) {
        updatedConfidence[goal] = Math.min((updatedConfidence[goal] || 0) + 10, 100);
      } else {
        // Decay confidence if not mentioned recently
        updatedConfidence[goal] = Math.max((updatedConfidence[goal] || 0) - 5, 0);
      }
    });

    return updatedConfidence;
  }
}
