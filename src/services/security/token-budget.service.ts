/**
 * TokenBudgetService
 * Phase 27: Security Hardening
 * Tracks estimated token consumption to prevent token exhaustion attacks.
 * Implements soft degradation before lockout.
 */

export class TokenBudgetService {
  // Simple in-memory budget tracker. In production, use Redis.
  private static readonly sessionBudgets = new Map<string, { used: number; lastReset: number }>();
  
  private static readonly HOURLY_BUDGET = 50000; // 50k tokens per hour per session
  private static readonly SOFT_CAP = 40000;      // Start degrading at 40k tokens

  /**
   * Evaluates the current token budget for the session and applies constraints.
   */
  static evaluateBudget(sessionId: string, estimatedPromptTokens: number): { 
    allowed: boolean; 
    maxOutputTokens: number; 
    degradationApplied: boolean;
  } {
    const now = Date.now();
    let budget = this.sessionBudgets.get(sessionId);

    // Reset budget if an hour has passed
    if (!budget || now - budget.lastReset > 3600000) {
      budget = { used: 0, lastReset: now };
      this.sessionBudgets.set(sessionId, budget);
    }

    const projectedUsage = budget.used + estimatedPromptTokens;

    if (projectedUsage > this.HOURLY_BUDGET) {
      // Hard cap exceeded
      return { allowed: false, maxOutputTokens: 0, degradationApplied: true };
    }

    if (projectedUsage > this.SOFT_CAP) {
      // Soft cap exceeded — degrade performance by capping output heavily
      return { allowed: true, maxOutputTokens: 150, degradationApplied: true };
    }

    // Normal operation
    return { allowed: true, maxOutputTokens: 800, degradationApplied: false };
  }

  /**
   * Records actual token usage after a generation call.
   */
  static recordUsage(sessionId: string, tokensUsed: number) {
    const budget = this.sessionBudgets.get(sessionId);
    if (budget) {
      budget.used += tokensUsed;
    }
  }
}
