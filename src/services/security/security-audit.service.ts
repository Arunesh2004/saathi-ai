/**
 * SecurityAuditService
 * Phase 27: Security Hardening
 * Structured security logger. Tracks injections and abuse without dumping raw prompts.
 */

type AuditEventType = 
  | 'PROMPT_INJECTION_ATTEMPT'
  | 'TOKEN_BUDGET_EXCEEDED'
  | 'OVERSIZED_PAYLOAD_REJECTED'
  | 'RATE_LIMIT_VIOLATION'
  | 'XSS_PAYLOAD_SANITIZED'
  | 'MALFORMED_SCHEMA_REJECTED';

interface AuditLog {
  timestamp: string;
  eventType: AuditEventType;
  sessionId: string;
  severity: 'WARNING' | 'ERROR' | 'CRITICAL';
  metadata: Record<string, string | number | boolean>;
}

export class SecurityAuditService {
  /**
   * Logs a security event. In a real production system, this would write to 
   * CloudWatch, Datadog, or a dedicated security SIEM.
   */
  static log(eventType: AuditEventType, sessionId: string, severity: 'WARNING' | 'ERROR' | 'CRITICAL', metadata: Record<string, string | number | boolean> = {}) {
    const logEntry: AuditLog = {
      timestamp: new Date().toISOString(),
      eventType,
      sessionId,
      severity,
      metadata
    };

    // Output structured JSON log for log aggregators
    console.log(JSON.stringify({ __type: 'SecurityAuditLog', ...logEntry }));
  }

  static logInjectionAttempt(sessionId: string, vectors: string[], riskLevel: string) {
    this.log('PROMPT_INJECTION_ATTEMPT', sessionId, riskLevel === 'CRITICAL' ? 'CRITICAL' : 'WARNING', {
      vectors: vectors.join(','),
      riskLevel
    });
  }

  static logTokenExhaustion(sessionId: string, projectedUsage: number) {
    this.log('TOKEN_BUDGET_EXCEEDED', sessionId, 'WARNING', {
      projectedUsage
    });
  }
}
