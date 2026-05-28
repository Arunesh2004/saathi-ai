export type CognitiveLoadLevel = 'LOW' | 'MODERATE' | 'HIGH' | 'CRITICAL';

export class CognitiveLoadService {
  /**
   * Estimates the user's cognitive load based on active goals, blockers, and conflicts.
   */
  static evaluateLoad(activeGoalsCount: number, unresolvedBlockersCount: number, activeConflictsCount: number): CognitiveLoadLevel {
    const score = (activeGoalsCount * 1) + (unresolvedBlockersCount * 2) + (activeConflictsCount * 3);

    if (score >= 8) return 'CRITICAL';
    if (score >= 5) return 'HIGH';
    if (score >= 3) return 'MODERATE';
    return 'LOW';
  }

  /**
   * Generates a strategy string to throttle the LLM's output density based on load.
   */
  static getLoadManagementStrategy(level: CognitiveLoadLevel): string {
    if (level === 'CRITICAL' || level === 'HIGH') {
      return `[STRATEGY: COGNITIVE LOAD REDUCTION]\nThe user is juggling too many priorities and is at risk of overwhelm. STRICTLY LIMIT your advice to the SINGLE most urgent next step. Do NOT provide long lists. Be extremely calm and reassuring. Suggest pausing lower-priority goals.`;
    }
    if (level === 'MODERATE') {
      return `[STRATEGY: COGNITIVE LOAD MANAGEMENT]\nProvide clear, structured advice. Keep action items limited to 2-3 steps maximum.`;
    }
    return ''; // Low load requires no special throttling
  }
}
