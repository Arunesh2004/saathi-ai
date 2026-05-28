export type GuidanceAdaptationMode = 'OVERWHELM' | 'MOMENTUM' | 'EXPLORATION' | 'STABLE';

export class GuidanceAdaptationService {
  /**
   * Generates a strategic prompt injection based on the active adaptation mode.
   */
  static getAdaptationStrategy(mode: GuidanceAdaptationMode): string {
    switch (mode) {
      case 'OVERWHELM':
        return `[BEHAVIORAL STRATEGY: OVERWHELM MITIGATION]\nThe user is exhibiting signs of overwhelm or planning fatigue. STRICTLY limit your recommendations to ONE clear, manageable step. Adopt a calm, reassuring, and validating tone. Avoid long lists, complex sequencing, or future-focused anxiety.`;
      
      case 'MOMENTUM':
        return `[BEHAVIORAL STRATEGY: MOMENTUM ENHANCEMENT]\nThe user is showing consistent progress and high motivation. You may introduce deeper strategic sequencing and slightly more advanced preparation steps to capitalize on this momentum.`;
      
      case 'EXPLORATION':
        return `[BEHAVIORAL STRATEGY: EXPLORATION MODE]\nThe user's interests are fluid or uncommitted. Provide lightweight, discovery-oriented guidance. Do not force them into rigid long-term plans or heavy commitments yet.`;
      
      case 'STABLE':
      default:
        return '';
    }
  }
}
