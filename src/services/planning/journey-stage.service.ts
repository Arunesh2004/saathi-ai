export type JourneyStage = 'exploration' | 'planning' | 'preparation' | 'application' | 'verification' | 'completion';

export class JourneyStageService {
  /**
   * Advances the journey stage based on conversation history and active goals.
   */
  static evaluateStage(currentStage: JourneyStage | undefined, recentQueries: string[], completedMilestones: string[]): JourneyStage {
    const stage = currentStage || 'exploration';
    
    // Very simplistic deterministic progression for demonstration
    const queryHistoryStr = recentQueries.join(' ').toLowerCase();

    if (stage === 'exploration') {
      // Move to planning if they are asking about specific universities or application processes
      if (queryHistoryStr.includes('how to apply') || queryHistoryStr.includes('which university') || queryHistoryStr.includes('cuet')) {
        return 'planning';
      }
    }

    if (stage === 'planning') {
      // Move to preparation if they ask about syllabus, mock tests, or docs
      if (queryHistoryStr.includes('syllabus') || queryHistoryStr.includes('prepare') || queryHistoryStr.includes('documents needed')) {
        return 'preparation';
      }
    }

    if (stage === 'preparation') {
      // Move to application if they upload docs or ask about forms
      if (queryHistoryStr.includes('upload') || queryHistoryStr.includes('form') || completedMilestones.includes('documents_gathered')) {
        return 'application';
      }
    }

    return stage;
  }
}
