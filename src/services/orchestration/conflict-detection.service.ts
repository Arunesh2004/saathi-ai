export interface DetectedConflict {
  type: 'TIMELINE' | 'RESOURCE' | 'ELIGIBILITY';
  description: string;
  involvedGoals: string[];
}

export class ConflictDetectionService {
  /**
   * Detects strategic collisions between active goals.
   */
  static detectConflicts(goals: string[]): DetectedConflict[] {
    const conflicts: DetectedConflict[] = [];
    const goalsStr = goals.join(' ').toLowerCase();

    // 1. Timeline Conflicts
    if (goalsStr.includes('cuet ug') && goalsStr.includes('cuet pg')) {
      conflicts.push({
        type: 'TIMELINE',
        description: 'Preparing for both CUET UG and CUET PG simultaneously creates extreme timeline pressure and split focus.',
        involvedGoals: goals.filter(g => g.toLowerCase().includes('cuet'))
      });
    }

    // 2. Resource Conflicts
    if (goalsStr.includes('full-time job') && (goalsStr.includes('upsc') || goalsStr.includes('intensive prep'))) {
      conflicts.push({
        type: 'RESOURCE',
        description: 'Intensive competitive exam preparation while seeking or holding a full-time job creates severe time/energy resource constraints.',
        involvedGoals: goals.filter(g => g.toLowerCase().includes('job') || g.toLowerCase().includes('prep') || g.toLowerCase().includes('upsc'))
      });
    }

    // 3. Eligibility Conflicts (Placeholder for specific scheme exclusions)
    if (goalsStr.includes('scholarship a') && goalsStr.includes('scholarship b')) {
       // Just a mock example
    }

    return conflicts;
  }
}
