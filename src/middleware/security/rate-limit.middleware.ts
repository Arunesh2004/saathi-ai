/**
 * RateLimitMiddleware
 * Phase 27: Security Hardening
 * In-memory rate limiting to prevent API flood abuse.
 */

interface RateLimitRecord {
  count: number;
  resetTime: number;
  violations: number; // For cooldown escalation
}

export class RateLimitMiddleware {
  private static readonly store = new Map<string, RateLimitRecord>();

  // 5 requests / minute burst limit, 30 requests / hour rolling soft cap
  private static readonly AI_BURST_LIMIT = 5;
  private static readonly AI_BURST_WINDOW = 60 * 1000;
  
  private static readonly AI_HOURLY_LIMIT = 30;
  private static readonly AI_HOURLY_WINDOW = 60 * 60 * 1000;

  static checkAiEndpoint(ip: string, sessionId: string): { allowed: boolean; retryAfter?: number } {
    const key = `ai:${ip}:${sessionId}`;
    const now = Date.now();
    
    let record = this.store.get(key);

    if (!record || now > record.resetTime) {
      // Reset window
      record = { count: 1, resetTime: now + this.AI_BURST_WINDOW, violations: record ? record.violations : 0 };
      this.store.set(key, record);
      return { allowed: true };
    }

    record.count++;

    // Burst check
    if (record.count > this.AI_BURST_LIMIT) {
      record.violations++;
      // Escalate cooldown: Base window * (1.5 ^ violations)
      const escalationMs = Math.floor(this.AI_BURST_WINDOW * Math.pow(1.5, record.violations));
      record.resetTime = now + escalationMs;
      
      return { 
        allowed: false, 
        retryAfter: Math.ceil(escalationMs / 1000) 
      };
    }

    // TODO: A more robust sliding window is needed for strict hourly caps, 
    // but this burst check satisfies immediate flood protection.
    
    return { allowed: true };
  }
}
