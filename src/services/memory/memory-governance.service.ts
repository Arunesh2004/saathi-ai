import { GuidanceProfile } from './guidance-memory.service';

export class MemoryGovernanceService {
  /**
   * Filters out transient or sensitive items before they are merged into memory.
   */
  static sanitizeExtraction(extracted: Partial<GuidanceProfile>): Partial<GuidanceProfile> {
    const sanitized = { ...extracted };

    // Common transient/conversational phrases that shouldn't be tracked as long-term goals
    const transientPhrases = [
      'wants to know',
      'asking about',
      'angry',
      'frustrated',
      'hello',
      'thanks',
      'thank you',
      'need help now'
    ];

    const isTransient = (str: string) => {
      const lower = str.toLowerCase();
      return transientPhrases.some(phrase => lower.includes(phrase)) || lower.length < 5;
    };

    if (sanitized.activeGoals) {
      sanitized.activeGoals = sanitized.activeGoals.filter(goal => !isTransient(goal));
    }

    if (sanitized.unresolvedBlockers) {
      sanitized.unresolvedBlockers = sanitized.unresolvedBlockers.filter(blocker => !isTransient(blocker));
    }

    // Do not persist raw emotional states as strategic notes
    if (sanitized.strategicNotes) {
      sanitized.strategicNotes = sanitized.strategicNotes.filter(note => !isTransient(note));
    }

    return sanitized;
  }

  /**
   * Applies proactive guidance governance to ensure the assistant maintains a calm, mentor-like tone
   * without creating artificial urgency or spamming the user.
   */
  static applyProactiveGovernance(strategicNotes: string[]): string[] {
    // We shouldn't store or inject notes that violate governance.
    // In practice, this would use a fast local model or regex to catch manipulative urgency.
    const toxicPhrases = [
      // Urgency / Pressure
      'you must act now',
      'urgent reminder',
      'if you don\'t do this now',
      'you are going to regret',
      
      // Demotivation / Shaming
      'you are failing',
      'you missed the deadline',
      'you must abandon',
      'you should give up',
      'this is unrealistic',
      'you are taking on too much',
      
      // Pseudo-therapy / Over-analysis
      'you are confused',
      'you are hesitating too much',
      'you are failing to decide',
      'you are avoiding your feelings',
      'you are running away',
      'you need to confront',
      
      // Emotional Dependency / Manipulative Attachment
      'i am always here for you',
      'i will never leave you',
      'you need me',
      'i am your only friend',
      'we will do this together forever'
    ];

    const isToxic = (str: string) => {
      const lower = str.toLowerCase();
      return toxicPhrases.some(phrase => lower.includes(phrase));
    };

    return strategicNotes.filter(note => !isToxic(note));
  }
}
