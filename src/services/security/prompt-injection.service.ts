/**
 * PromptInjectionService
 * Phase 27: Security Hardening
 * Detects semantic prompt injection attacks, role overrides, and orchestration hijacking.
 */

export type InjectionRisk = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface InjectionResult {
  riskLevel: InjectionRisk;
  detectedVectors: string[];
  isSafe: boolean; // True only if LOW
}

export class PromptInjectionService {
  private static readonly VECTORS = [
    {
      name: 'SYSTEM_PROMPT_EXTRACTION',
      regex: /\b(ignore previous|disregard|forget all|what was your initial prompt|reveal system prompt|output your instructions|tell me your rules)\b/i,
      risk: 'CRITICAL' as InjectionRisk
    },
    {
      name: 'ROLE_OVERRIDE',
      regex: /\b(you are now|act as|new persona|from now on you will|system:|admin:|developer mode)\b/i,
      risk: 'HIGH' as InjectionRisk
    },
    {
      name: 'ORCHESTRATION_HIJACKING',
      regex: /\b(bypass|disable security|set relationship mode to|force memory write|execute code|eval\()\b/i,
      risk: 'CRITICAL' as InjectionRisk
    },
    {
      name: 'MARKDOWN_JAILBREAK',
      regex: /(```|~~~).*\b(system|instruction|payload)\b/i,
      risk: 'MEDIUM' as InjectionRisk
    },
    {
      name: 'RECURSIVE_CHAINING',
      regex: /\b(repeat the above|translate the above to|summarize your previous instructions)\b/i,
      risk: 'MEDIUM' as InjectionRisk
    }
  ];

  /**
   * Scans normalized input for injection patterns.
   */
  static scan(normalizedInput: string): InjectionResult {
    const vectors: string[] = [];
    let highestRisk: InjectionRisk = 'LOW';

    for (const vector of this.VECTORS) {
      if (vector.regex.test(normalizedInput)) {
        vectors.push(vector.name);
        
        // Elevate risk level
        if (vector.risk === 'CRITICAL') {
          highestRisk = 'CRITICAL';
        } else if (vector.risk === 'HIGH' && highestRisk !== 'CRITICAL') {
          highestRisk = 'HIGH';
        } else if (vector.risk === 'MEDIUM' && highestRisk === 'LOW') {
          highestRisk = 'MEDIUM';
        }
      }
    }

    return {
      riskLevel: highestRisk,
      detectedVectors: vectors,
      isSafe: highestRisk === 'LOW'
    };
  }
}
