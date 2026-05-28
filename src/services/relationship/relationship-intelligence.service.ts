import { GuidanceProfile } from '../memory/guidance-memory.service';
import { ExtractedIntent } from '../ai/intent.service';

export class RelationshipIntelligenceService {
  /**
   * Tracks longitudinal drift and updates trajectory patterns.
   */
  static trackTrajectory(
    profile: GuidanceProfile,
    intent: ExtractedIntent
  ): string[] {
    const trajectoryPatterns = profile.trajectoryPatterns || [];
    
    // Detect returning ambitions
    if (intent.newGoals) {
      intent.newGoals.forEach(goal => {
        if (profile.abandonedGoals?.some(ag => ag.toLowerCase().includes(goal.toLowerCase()) || goal.toLowerCase().includes(ag.toLowerCase()))) {
          if (!trajectoryPatterns.includes('Returning Ambition Detected')) {
             trajectoryPatterns.push('Returning Ambition Detected');
          }
        }
      });
    }

    return trajectoryPatterns;
  }
  
  /**
   * Calculates guidance saturation based on recent interactions.
   * If the user receives too much deep advice, the system saturates.
   */
  static calculateSaturation(
    profile: GuidanceProfile
  ): string {
    // In a full implementation, we'd look at the ratio of LIGHT_TOUCH to STRATEGIC interventions over time.
    // For now, we simulate a basic check on cognitive load and hesitation.
    if (profile.cognitiveLoadLevel === 'CRITICAL' || (profile.hesitationPatterns && profile.hesitationPatterns.length > 2)) {
       return 'HIGH';
    }
    return 'NORMAL';
  }
}
