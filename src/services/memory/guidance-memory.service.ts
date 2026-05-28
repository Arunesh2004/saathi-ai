import { JourneyStage } from '../planning/journey-stage.service';
import { GuidanceAdaptationMode } from '../behavioral/guidance-adaptation.service';
import { RelationshipMode } from '../relationship/relationship-mode.service';

export interface EducationalJourney {
  currentEducation?: string;
  targetEducation?: string;
}

export interface GuidanceProfile {
  id: string; // Session ID or User ID
  activeGoals: string[];
  abandonedGoals: string[];
  deferredGoals: string[];
  completedGoals: string[];
  unresolvedBlockers: string[];
  preferences: Record<string, boolean | string>;
  educationalJourney: EducationalJourney;
  strategicNotes: string[];
  journeyStage?: JourneyStage;
  completedMilestones: string[];
  actionHistory: string[];
  activeConflicts: string[];
  cognitiveLoadLevel?: string;
  // Behavioral Fields
  consistencySignals: string[];
  hesitationPatterns: string[];
  burnoutIndicators: string[];
  motivationConfidence: Record<string, number>;
  decisionLoops: string[];
  abandonedActionChains: string[];
  guidanceAdaptationMode?: GuidanceAdaptationMode;
  
  // Relational Intelligence Fields
  trajectoryPatterns?: string[];
  engagementRhythm?: string;
  goalConsistencyScore?: number;
  avoidanceSignals?: string[];
  relationshipMode?: RelationshipMode;
  guidanceSaturationLevel?: string;

  lastUpdated: number;
}

export class GuidanceMemoryService {
  /**
   * Semantically compares two strings to avoid duplicate goals/blockers.
   * Extremely simplistic exact/substring match for now.
   * Future: use vector embeddings or LLM deduplication.
   */
  private static isDuplicate(existing: string[], newItem: string): boolean {
    const normalizedNew = newItem.toLowerCase().trim();
    return existing.some(item => {
      const normalizedExisting = item.toLowerCase().trim();
      return normalizedExisting === normalizedNew || 
             normalizedExisting.includes(normalizedNew) || 
             normalizedNew.includes(normalizedExisting);
    });
  }

  /**
   * Safely merges new extracted data into an existing Guidance Profile.
   * Ensures deduplication and prevents random overwrites.
   */
  static mergeProfile(existing: GuidanceProfile, updates: Partial<GuidanceProfile>): GuidanceProfile {
    const merged: GuidanceProfile = { ...existing, lastUpdated: Date.now() };

    if (updates.activeGoals) {
      updates.activeGoals.forEach(goal => {
        if (!this.isDuplicate(merged.activeGoals, goal) && !this.isDuplicate(merged.completedGoals, goal)) {
          merged.activeGoals.push(goal);
        }
      });
    }

    if (updates.unresolvedBlockers) {
      updates.unresolvedBlockers.forEach(blocker => {
        if (!this.isDuplicate(merged.unresolvedBlockers, blocker)) {
          merged.unresolvedBlockers.push(blocker);
        }
      });
    }

    if (updates.preferences) {
      merged.preferences = { ...merged.preferences, ...updates.preferences };
    }

    if (updates.educationalJourney) {
      merged.educationalJourney = {
        currentEducation: updates.educationalJourney.currentEducation || merged.educationalJourney.currentEducation,
        targetEducation: updates.educationalJourney.targetEducation || merged.educationalJourney.targetEducation,
      };
    }

    if (updates.strategicNotes) {
      updates.strategicNotes.forEach(note => {
        if (!this.isDuplicate(merged.strategicNotes, note)) {
          merged.strategicNotes.push(note);
        }
      });
    }

    if (updates.journeyStage) {
      merged.journeyStage = updates.journeyStage;
    }

    if (updates.completedMilestones) {
      updates.completedMilestones.forEach(m => {
        if (!this.isDuplicate(merged.completedMilestones, m)) {
          merged.completedMilestones.push(m);
        }
      });
    }

    if (updates.actionHistory) {
      updates.actionHistory.forEach(a => {
        if (!this.isDuplicate(merged.actionHistory, a)) {
          merged.actionHistory.push(a);
        }
      });
    }

    if (updates.abandonedGoals) {
      updates.abandonedGoals.forEach(g => {
        if (!this.isDuplicate(merged.abandonedGoals, g)) {
          merged.abandonedGoals.push(g);
        }
        // Remove from active if abandoned
        merged.activeGoals = merged.activeGoals.filter(ag => !this.isDuplicate([ag], g));
      });
    }

    if (updates.deferredGoals) {
      updates.deferredGoals.forEach(g => {
        if (!this.isDuplicate(merged.deferredGoals, g)) {
          merged.deferredGoals.push(g);
        }
        // Remove from active if deferred
        merged.activeGoals = merged.activeGoals.filter(ag => !this.isDuplicate([ag], g));
      });
    }

    if (updates.activeConflicts) {
      merged.activeConflicts = updates.activeConflicts; // Override entirely for fresh snapshot
    }

    if (updates.cognitiveLoadLevel) {
      merged.cognitiveLoadLevel = updates.cognitiveLoadLevel;
    }

    if (updates.guidanceAdaptationMode) {
      merged.guidanceAdaptationMode = updates.guidanceAdaptationMode;
    }

    if (updates.motivationConfidence) {
      merged.motivationConfidence = updates.motivationConfidence;
    }

    // Behavioral Decay Rules (Progressive soft decay)
    if (updates.hesitationPatterns !== undefined) {
      merged.hesitationPatterns = updates.hesitationPatterns;
    } else {
      if (merged.hesitationPatterns.length > 0) merged.hesitationPatterns.shift(); // Soft decay
    }

    if (updates.burnoutIndicators !== undefined) {
      merged.burnoutIndicators = updates.burnoutIndicators;
    } else {
      if (merged.burnoutIndicators.length > 0) merged.burnoutIndicators.shift(); // Soft decay
    }

    if (updates.consistencySignals) {
      updates.consistencySignals.forEach(s => {
        if (!this.isDuplicate(merged.consistencySignals, s)) merged.consistencySignals.push(s);
      });
    }

    if (updates.decisionLoops) {
      updates.decisionLoops.forEach(l => {
        if (!this.isDuplicate(merged.decisionLoops, l)) merged.decisionLoops.push(l);
      });
    }

    if (updates.abandonedActionChains) {
       updates.abandonedActionChains.forEach(a => {
         if (!this.isDuplicate(merged.abandonedActionChains, a)) merged.abandonedActionChains.push(a);
       });
    }

    // Relational Intelligence Merge
    if (updates.trajectoryPatterns) {
      merged.trajectoryPatterns = updates.trajectoryPatterns;
    }
    if (updates.engagementRhythm) {
      merged.engagementRhythm = updates.engagementRhythm;
    }
    if (updates.goalConsistencyScore !== undefined) {
      merged.goalConsistencyScore = updates.goalConsistencyScore;
    }
    if (updates.avoidanceSignals) {
      merged.avoidanceSignals = updates.avoidanceSignals;
    }
    if (updates.relationshipMode) {
      merged.relationshipMode = updates.relationshipMode;
    }
    if (updates.guidanceSaturationLevel) {
      merged.guidanceSaturationLevel = updates.guidanceSaturationLevel;
    }

    // Keep size reasonable to prevent token bloat
    if (merged.activeGoals.length > 10) merged.activeGoals = merged.activeGoals.slice(-10);
    if (merged.unresolvedBlockers.length > 5) merged.unresolvedBlockers = merged.unresolvedBlockers.slice(-5);
    if (merged.strategicNotes.length > 10) merged.strategicNotes = merged.strategicNotes.slice(-10);

    return merged;
  }
}
