import { BlockerAnalysisService } from './blocker-analysis.service';

export interface ActionStep {
  id: string;
  title: string;
  description: string;
  isBlocker: boolean;
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  status: 'pending' | 'in_progress' | 'completed';
}

export class ActionPlannerService {
  /**
   * Generates a sequenced action plan prioritizing critical blockers.
   */
  static generatePlan(
    goals: string[],
    blockers: string[],
    dependencies: string[]
  ): ActionStep[] {
    const steps: ActionStep[] = [];
    let stepIdCounter = 1;

    // 1. Process Blockers (Highest Priority)
    const evaluatedBlockers = blockers.map(b => BlockerAnalysisService.evaluateSeverity(b));
    
    // Sort blockers by severity
    const severityWeight = { CRITICAL: 4, HIGH: 3, MEDIUM: 2, LOW: 1 };
    evaluatedBlockers.sort((a, b) => severityWeight[b.severity] - severityWeight[a.severity]);

    evaluatedBlockers.forEach(b => {
      steps.push({
        id: `step-${stepIdCounter++}`,
        title: `Resolve Blocker: ${b.blocker}`,
        description: b.reasoning,
        isBlocker: true,
        urgency: b.severity,
        status: 'pending'
      });
    });

    // 2. Process Dependencies (Medium Priority)
    // Basic deduplication
    const uniqueDependencies = Array.from(new Set(dependencies));
    uniqueDependencies.forEach(dep => {
      // Don't add if it's already a blocker
      if (!blockers.some(b => b.toLowerCase().includes(dep.toLowerCase()))) {
         steps.push({
           id: `step-${stepIdCounter++}`,
           title: `Prepare: ${dep}`,
           description: `This is a required dependency for your upcoming goals.`,
           isBlocker: false,
           urgency: 'MEDIUM',
           status: 'pending'
         });
      }
    });

    // 3. Process Goals (Standard Priority sequenced last)
    goals.forEach(goal => {
      steps.push({
        id: `step-${stepIdCounter++}`,
        title: `Action: ${goal}`,
        description: `Execute primary goal once prerequisites are met.`,
        isBlocker: false,
        urgency: 'LOW', // Standard progression
        status: 'pending'
      });
    });

    return steps;
  }
}
