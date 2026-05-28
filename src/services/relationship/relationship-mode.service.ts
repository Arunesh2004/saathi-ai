import { GuidanceProfile } from '../memory/guidance-memory.service';
import { ExtractedIntent } from '../ai/intent.service';

export enum RelationshipMode {
  LIGHT_TOUCH = 'LIGHT_TOUCH',
  EXPLORATION = 'EXPLORATION',
  STRATEGIC = 'STRATEGIC',
  OVERWHELM_RECOVERY = 'OVERWHELM_RECOVERY',
  MOMENTUM = 'MOMENTUM',
  LOW_ENGAGEMENT = 'LOW_ENGAGEMENT',
  REFOCUS = 'REFOCUS'
}

export class RelationshipModeService {
  /**
   * Dynamically determine relational pacing based on user inputs and memory context.
   */
  static determineMode(
    query: string,
    profile?: GuidanceProfile,
    intent?: ExtractedIntent
  ): RelationshipMode {
    const isShortQuery = query.trim().split(/\s+/).length <= 4;
    const isGreeting = /^(hi|hello|hey|namaste|thanks|thank you|ok|okay|sure)$/i.test(query.trim());
    
    // 1. Minimalism Triggers -> LIGHT_TOUCH
    if (isGreeting || (isShortQuery && !intent?.newGoals?.length && !intent?.newBlockers?.length)) {
      return RelationshipMode.LIGHT_TOUCH;
    }

    // 2. Overwhelm Recovery
    if (profile?.burnoutIndicators && profile.burnoutIndicators.length > 0) {
      return RelationshipMode.OVERWHELM_RECOVERY;
    }
    
    if (intent?.newBlockers && intent.newBlockers.length >= 3) {
      return RelationshipMode.OVERWHELM_RECOVERY;
    }

    // 3. Momentum
    if (profile?.consistencySignals && profile.consistencySignals.length > 2) {
      return RelationshipMode.MOMENTUM;
    }

    // 4. Refocus / Longitudinal Drift
    if (profile?.hesitationPatterns && profile.hesitationPatterns.length > 0) {
      return RelationshipMode.REFOCUS;
    }
    if (profile?.abandonedGoals && profile.abandonedGoals.length > 0) {
      return RelationshipMode.REFOCUS; // gentle re-anchoring
    }

    // Default to a balanced strategic or exploration mode depending on current state
    if (profile?.activeGoals && profile.activeGoals.length > 0) {
      return RelationshipMode.STRATEGIC;
    }

    return RelationshipMode.EXPLORATION;
  }
}
