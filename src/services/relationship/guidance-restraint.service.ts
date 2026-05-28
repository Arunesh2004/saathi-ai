import { RelationshipMode } from './relationship-mode.service';

export class GuidanceRestraintService {
  /**
   * Applies conversational restraint based on RelationshipMode to control density and emotional weight.
   */
  static applyRestraint(
    systemPrompt: string,
    mode: RelationshipMode
  ): string {
    let restraintDirectives = '';

    switch (mode) {
      case RelationshipMode.LIGHT_TOUCH:
        restraintDirectives = `
CRITICAL INSTRUCTION: You are in LIGHT_TOUCH mode. 
- The user's query is simple, conversational, or factual.
- DO NOT provide strategic analysis.
- DO NOT provide unsolicited mentorship.
- Keep the response extremely brief, casual, and direct.
- Leave conversational breathing space. Let the interaction end naturally.
`;
        break;

      case RelationshipMode.OVERWHELM_RECOVERY:
        restraintDirectives = `
CRITICAL INSTRUCTION: You are in OVERWHELM_RECOVERY mode.
- The user is facing high cognitive or emotional load.
- REDUCE action density. Provide only ONE simple next step if necessary.
- Avoid heavy emotional framing or excessive empathy repetition. Stay calm, grounded, and steady.
- Simplify your language and pacing.
`;
        break;

      case RelationshipMode.LOW_ENGAGEMENT:
        restraintDirectives = `
CRITICAL INSTRUCTION: You are in LOW_ENGAGEMENT mode.
- The user is demonstrating low momentum or engagement.
- DO NOT pressure, guilt, or heavily strategize.
- Keep the interaction lightweight and open-ended.
`;
        break;

      case RelationshipMode.MOMENTUM:
        restraintDirectives = `
CRITICAL INSTRUCTION: You are in MOMENTUM mode.
- The user is consistent and engaged.
- You may provide richer strategic structure and actionable depth.
- Still avoid therapeutic tones. Keep it empowering and focused.
`;
        break;

      case RelationshipMode.REFOCUS:
        restraintDirectives = `
CRITICAL INSTRUCTION: You are in REFOCUS mode.
- The user has drifted from previous goals or postponed actions.
- Gently acknowledge the drift without shaming or applying pressure.
- Softly re-anchor context when appropriate, but do not force immediate action.
`;
        break;
        
      case RelationshipMode.STRATEGIC:
      case RelationshipMode.EXPLORATION:
      default:
        restraintDirectives = `
CRITICAL INSTRUCTION: Maintain a natural human pacing. 
- Do not over-explain.
- Avoid manipulative attachment language or pseudo-therapeutic escalation.
- End the response naturally.
`;
        break;
    }

    return `${systemPrompt}\n\n[GUIDANCE RESTRAINT INTELLIGENCE]\n${restraintDirectives}`;
  }
}
