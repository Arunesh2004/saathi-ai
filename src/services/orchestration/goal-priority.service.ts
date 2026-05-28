export interface GoalPriority {
  goal: string;
  score: number;
  urgency: 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'EMERGENCY' | 'CRITICAL_BLOCKER' | 'SHORT_TERM' | 'LONG_TERM';
}

export class GoalPriorityService {
  /**
   * Deterministically scores and categorizes goals based on inferred urgency and impact.
   * Higher score = higher priority.
   */
  static evaluatePriority(goal: string, unresolvedBlockers: string[]): GoalPriority {
    const lowerGoal = goal.toLowerCase();
    
    // Check if goal is actually trying to resolve a critical blocker
    const isResolvingBlocker = unresolvedBlockers.some(() => 
      lowerGoal.includes('certificate') || lowerGoal.includes('renew') || lowerGoal.includes('deadline')
    );

    if (lowerGoal.includes('emergency') || lowerGoal.includes('medical') || lowerGoal.includes('financial crisis')) {
      return { goal, score: 100, urgency: 'HIGH', category: 'EMERGENCY' };
    }

    if (isResolvingBlocker || lowerGoal.includes('expired') || lowerGoal.includes('urgent')) {
      return { goal, score: 80, urgency: 'HIGH', category: 'CRITICAL_BLOCKER' };
    }

    if (lowerGoal.includes('exam') || lowerGoal.includes('apply') || lowerGoal.includes('scholarship')) {
      return { goal, score: 60, urgency: 'MEDIUM', category: 'SHORT_TERM' };
    }

    // Default to long-term planning (e.g. "what university should I choose", "career options")
    return { goal, score: 40, urgency: 'LOW', category: 'LONG_TERM' };
  }
}
