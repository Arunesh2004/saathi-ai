export type BlockerSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';

export interface BlockerEvaluation {
  blocker: string;
  severity: BlockerSeverity;
  reasoning: string;
}

export class BlockerAnalysisService {
  /**
   * Evaluates the severity of a given blocker.
   * CRITICAL: Prevents progression (expired docs, missed deadlines, missing eligibility docs).
   * HIGH: Incomplete applications, missing preparation.
   * MEDIUM: Optional documentation, uncertainty.
   * LOW: Informational confusion.
   */
  static evaluateSeverity(blocker: string): BlockerEvaluation {
    const lowerBlocker = blocker.toLowerCase();

    // Critical rules
    if (
      lowerBlocker.includes('expired') ||
      lowerBlocker.includes('missing udid') ||
      lowerBlocker.includes('missing disability certificate') ||
      lowerBlocker.includes('missing aadhaar') ||
      lowerBlocker.includes('deadline missed') ||
      lowerBlocker.includes('invalid document')
    ) {
      return { blocker, severity: 'CRITICAL', reasoning: 'Missing or expired critical eligibility document prevents any progress.' };
    }

    // High rules
    if (
      lowerBlocker.includes('incomplete') ||
      lowerBlocker.includes('not prepared') ||
      lowerBlocker.includes('missing income proof') ||
      lowerBlocker.includes('no bank account')
    ) {
      return { blocker, severity: 'HIGH', reasoning: 'Missing necessary preparation or secondary documentation.' };
    }

    // Medium rules
    if (
      lowerBlocker.includes('confused between') ||
      lowerBlocker.includes('optional') ||
      lowerBlocker.includes('which university') ||
      lowerBlocker.includes('unsure')
    ) {
      return { blocker, severity: 'MEDIUM', reasoning: 'User uncertainty requires guidance but does not strictly block eligibility.' };
    }

    // Low rules
    return { blocker, severity: 'LOW', reasoning: 'Informational or formatting friction.' };
  }
}
