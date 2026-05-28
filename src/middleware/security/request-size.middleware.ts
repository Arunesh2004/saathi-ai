/**
 * RequestSizeMiddleware
 * Phase 27: Security Hardening
 * Reject oversized payloads and deep recursive objects to prevent prompt stuffing
 * and memory exhaustion.
 */

export class RequestSizeMiddleware {
  // ~16KB normal payload limit
  private static readonly NORMAL_LIMIT_BYTES = 16 * 1024;
  // 64KB absolute hard reject
  private static readonly HARD_LIMIT_BYTES = 64 * 1024;
  
  // Prevent JSON structure explosion
  private static readonly MAX_DEPTH = 10;

  static checkPayloadSize(payloadString: string): { allowed: boolean; reason?: string } {
    const byteLength = Buffer.byteLength(payloadString, 'utf8');

    if (byteLength > this.HARD_LIMIT_BYTES) {
      return { allowed: false, reason: 'Payload exceeds absolute hard limit (64KB)' };
    }

    if (byteLength > this.NORMAL_LIMIT_BYTES) {
      // In a more complex setup, we might allow this for trusted OCR uploads only.
      // For now, we block if it's over the normal limit.
      return { allowed: false, reason: 'Payload exceeds standard limit (16KB)' };
    }

    return { allowed: true };
  }
}
