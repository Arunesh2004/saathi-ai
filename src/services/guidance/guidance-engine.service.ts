import { GuidanceProfile } from '../memory/guidance-memory.service';
import { MultiGoalOrchestratorService } from '../orchestration/multi-goal-orchestrator.service';
import { GuidanceAdaptationService } from '../behavioral/guidance-adaptation.service';

export class GuidanceEngineService {
  /**
   * Generates strategic guidance context to inject into the LLM prompt.
   * Compares the user's longitudinal GuidanceProfile with their current intent.
   */
  static generateStrategicContext(profile: GuidanceProfile): string {
    const strategies: string[] = [];

    // 1. Blocker Follow-up
    if (profile.unresolvedBlockers.length > 0) {
      const activeBlockers = profile.unresolvedBlockers.slice(0, 2).map(b => `- ${b}`).join('\n');
      strategies.push(
        `[STRATEGY: BLOCKER FOLLOW-UP]\nThe user has unresolved blockers:\n${activeBlockers}\nIf natural and relevant, gently ask if they have made progress on these, or offer alternative solutions that don't require them.`
      );
    }

    // 2. Goal Continuity
    if (profile.activeGoals.length > 0) {
      const topGoals = profile.activeGoals.slice(0, 2).map(g => `- ${g}`).join('\n');
      strategies.push(
        `[STRATEGY: LONGITUDINAL GOAL CONTINUITY]\nThe user's active long-term goals are:\n${topGoals}\nConnect your current advice to these broader goals. If they seem to be straying, gently remind them of their primary objectives or how the current topic aligns.`
      );
    }

    // 3. Preference Adaptability
    const prefs = Object.entries(profile.preferences);
    if (prefs.length > 0) {
      const prefStrings = prefs.map(([k, v]) => `- ${k}: ${v}`).join('\n');
      strategies.push(
        `[STRATEGY: PREFERENCE ADAPTABILITY]\nThe user has stated preferences:\n${prefStrings}\nStrictly adhere to these preferences when suggesting institutions, locations, or pathways.`
      );
    }

    // 4. Educational Journey Continuity
    if (profile.educationalJourney.targetEducation) {
      strategies.push(
        `[STRATEGY: EDUCATIONAL JOURNEY]\nThe user is aiming for: ${profile.educationalJourney.targetEducation}. Keep this long-term ambition in mind when providing guidance.`
      );
    }

    // 5. Multi-Goal Orchestration Intelligence
    const orchestration = MultiGoalOrchestratorService.orchestrate(profile);
    if (orchestration.strategicContext) {
      strategies.push(orchestration.strategicContext);
    }

    // 6. Journey Stage Intelligence
    if (profile.journeyStage) {
       strategies.push(
         `[STRATEGY: JOURNEY PROGRESSION]\nThe user is currently in the "${profile.journeyStage.toUpperCase()}" stage of their journey. Adapt your advice accordingly (e.g., if in Exploration, provide broad options; if in Application, focus on exact procedures and deadlines).`
       );
    }

    // 7. Behavioral Adaptation Intelligence
    if (profile.guidanceAdaptationMode) {
      const adaptationStrategy = GuidanceAdaptationService.getAdaptationStrategy(profile.guidanceAdaptationMode);
      if (adaptationStrategy) {
        strategies.push(adaptationStrategy);
      }
    }

    if (strategies.length === 0) {
      return '';
    }

    return `\n\n--- LONGITUDINAL STRATEGIC GUIDANCE ---\n${strategies.join('\n\n')}\n\nIMPORTANT: Do NOT sound creepy. Do NOT say "I remember you said". Use this context naturally, like a mentor connecting the dots (e.g., "Earlier you mentioned exploring...").`;
  }
}
