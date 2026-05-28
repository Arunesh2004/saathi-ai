import { CognitiveLoadLevel } from './cognitive-load.service';
import { DetectedConflict } from './conflict-detection.service';

export class FeasibilityAnalysisService {
  /**
   * Evaluates if the current combination of goals and timeline is realistic without burnout.
   */
  static evaluateFeasibility(
    cognitiveLoad: CognitiveLoadLevel, 
    conflicts: DetectedConflict[]
  ): string {
    if (cognitiveLoad === 'CRITICAL' || cognitiveLoad === 'HIGH') {
      return `[STRATEGY: FEASIBILITY WARNING]\nThe current combination of ambitions is highly resource-intensive and creates burnout risk. Gently validate their ambition, but suggest sequencing (doing one thing first, then the next) rather than parallel execution. Tone: Realistic but empowering. Never dismiss their goals.`;
    }

    if (conflicts.length > 0) {
      return `[STRATEGY: TRADE-OFF AWARENESS]\nThe user is facing strategic conflicts (${conflicts.map(c => c.type).join(', ')}). Calmly explain the tradeoffs of pursuing these simultaneously, so they can make an informed choice on how to prioritize.`;
    }

    return '';
  }
}
