import { GuidanceProfile } from '../memory/guidance-memory.service';
import { GoalPriorityService } from './goal-priority.service';
import { ConflictDetectionService } from './conflict-detection.service';
import { CognitiveLoadService } from './cognitive-load.service';
import { FeasibilityAnalysisService } from './feasibility-analysis.service';
import { OpportunityCostService } from './opportunity-cost.service';

export interface OrchestrationResult {
  strategicContext: string;
  cognitiveLoadLevel: string;
  activeConflicts: string[];
}

export class MultiGoalOrchestratorService {
  /**
   * Orchestrates multi-goal intelligence and generates a unified strategic context.
   */
  static orchestrate(profile: GuidanceProfile): OrchestrationResult {
    const strategies: string[] = [];

    // 1. Goal Priority Analysis
    if (profile.activeGoals.length > 0) {
      const prioritizedGoals = profile.activeGoals
        .map(g => GoalPriorityService.evaluatePriority(g, profile.unresolvedBlockers))
        .sort((a, b) => b.score - a.score);

      const topGoal = prioritizedGoals[0];
      if (topGoal.category === 'EMERGENCY' || topGoal.category === 'CRITICAL_BLOCKER') {
        strategies.push(`[STRATEGY: PRIORITY OVERRIDE]\nThe user has an urgent priority: ${topGoal.goal}. Address this FIRST before discussing other long-term goals.`);
      }
    }

    // 2. Conflict Detection
    const conflicts = ConflictDetectionService.detectConflicts(profile.activeGoals);
    if (conflicts.length > 0) {
      strategies.push(`[STRATEGY: CONFLICT AWARENESS]\nThe user is facing strategic conflicts: ${conflicts.map(c => c.description).join(' ')}`);
    }

    // 3. Cognitive Load Management
    const loadLevel = CognitiveLoadService.evaluateLoad(
      profile.activeGoals.length,
      profile.unresolvedBlockers.length,
      conflicts.length
    );
    const loadStrategy = CognitiveLoadService.getLoadManagementStrategy(loadLevel);
    if (loadStrategy) strategies.push(loadStrategy);

    // 4. Feasibility & Burnout Reasoning
    const feasibilityStrategy = FeasibilityAnalysisService.evaluateFeasibility(loadLevel, conflicts);
    if (feasibilityStrategy) strategies.push(feasibilityStrategy);

    // 5. Opportunity Cost Intelligence
    const costStrategy = OpportunityCostService.evaluateTradeoffs(profile.activeGoals);
    if (costStrategy) strategies.push(costStrategy);

    return {
      strategicContext: strategies.join('\n\n'),
      cognitiveLoadLevel: loadLevel,
      activeConflicts: conflicts.map(c => c.type)
    };
  }
}
