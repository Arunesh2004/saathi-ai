import { GuidanceProfile } from '../memory/guidance-memory.service';
import { HesitationDetectionService } from './hesitation-detection.service';
import { BurnoutDetectionService } from './burnout-detection.service';
import { MotivationAnalysisService } from './motivation-analysis.service';
import { GuidanceAdaptationMode } from './guidance-adaptation.service';

export interface BehavioralState {
  mode: GuidanceAdaptationMode;
  hesitationPatterns: string[];
  burnoutIndicators: string[];
  motivationConfidence: Record<string, number>;
}

export class BehavioralIntelligenceService {
  /**
   * Orchestrates the behavioral analysis to determine the user's emotional and cognitive state.
   */
  static analyzeBehavior(
    recentQueries: string[],
    profile: GuidanceProfile
  ): BehavioralState {
    const hesitationPatterns = HesitationDetectionService.detectHesitation(recentQueries);
    const burnoutIndicators = BurnoutDetectionService.detectBurnout(recentQueries, profile.activeGoals.length);
    const motivationConfidence = MotivationAnalysisService.analyzeMotivation(
      recentQueries,
      profile.activeGoals,
      profile.motivationConfidence || {}
    );

    let mode: GuidanceAdaptationMode = 'STABLE';

    // Overwhelm takes precedence
    if (burnoutIndicators.length > 0 || profile.cognitiveLoadLevel === 'CRITICAL' || profile.cognitiveLoadLevel === 'HIGH') {
      mode = 'OVERWHELM';
    } else if (hesitationPatterns.length > 0) {
      mode = 'EXPLORATION'; // Step back to exploration if highly hesitant
    } else if (Object.values(motivationConfidence).some(score => score > 80)) {
      mode = 'MOMENTUM';
    }

    return {
      mode,
      hesitationPatterns,
      burnoutIndicators,
      motivationConfidence
    };
  }
}
