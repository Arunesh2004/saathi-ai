# Saathi AI Production Security Checklist

## 1. Infrastructure & Edge Security
- [ ] Next.js headers explicitly deny framing (`X-Frame-Options: DENY`)
- [ ] Strict Transport Security (HSTS) is enabled
- [ ] `X-Powered-By` is stripped from responses
- [ ] Content Security Policy (CSP) restricts `script-src` and blocks wildcard external execution

## 2. API Hardening
- [ ] Rate limits are enforced on all Chat and API endpoints
- [ ] Payload size middleware restricts inputs to ~16KB standard, 64KB hard block
- [ ] Strict Zod validation is applied to all incoming API requests
- [ ] API rejects unexpected schemas immediately with generic error strings

## 3. Prompt Injection & Poisoning Defense
- [ ] Unicode normalization runs *before* any prompt evaluation
- [ ] Semantic injection scanner intercepts `SYSTEM_PROMPT_EXTRACTION` and `ROLE_OVERRIDE` attempts
- [ ] Memory writes and profile evolutions are strictly disabled if injection risk is `MEDIUM` or higher
- [ ] Zero system context is leaked during a downgraded "safe fallback" response

## 4. Output Sanitization & XSS Prevention
- [ ] Chat UI (`chat-message.tsx`) strictly avoids `dangerouslySetInnerHTML`
- [ ] Output Sanitizer intercepts Gemini payloads before serialization
- [ ] Output Sanitizer explicitly strips data URLs, inline JS, base64 payloads, and tracking pixels
- [ ] Malformed or malicious markdown (e.g. `javascript:`) is neutralized

## 5. Token Governance
- [ ] Maximum output tokens are explicitly capped to prevent generation loops
- [ ] Token Budget Service tracks usage and applies degradation (shorter responses) before hard lockout
- [ ] Suspicious orchestration token explosions are logged to structured audit trails

## 6. Deployment Gate
- [ ] `npx tsx scripts/security-audit.ts` passes with 0 warnings
- [ ] Zero environment variables prefixed with `NEXT_PUBLIC_` that contain sensitive keys (e.g. Gemini API Key)
- [ ] Linter reports 0 errors
