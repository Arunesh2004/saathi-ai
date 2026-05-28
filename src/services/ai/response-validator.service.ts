import { Scheme } from '@/lib/datasets/schemes';
import { EducationOpportunity, TransitionResult } from '@/types/education';
import { OutputSanitizerService } from '../security/output-sanitizer.service';

export interface ValidationResult {
  isValid: boolean;
  sanitizedResponse: string;
  reason?: string;
}

export class ResponseValidatorService {
  /**
   * Performs surgical, lightweight validation on Gemini's output.
   * Instead of nuking the entire response, it attempts to sanitize only unsafe fragments
   * (e.g., hallucinated URLs) while preserving conversational warmth and mentorship context.
   */
  static validate(
    generatedText: string,
    schemes: Scheme[] = [],
    educationOpportunities: (EducationOpportunity & { transition?: TransitionResult })[] = []
  ): ValidationResult {
    
    let sanitizedText = generatedText;
    let modified = false;
    const reasons: string[] = [];

    // 0. Fast-path Early Exit
    if (!sanitizedText.includes('http')) {
      return { isValid: true, sanitizedResponse: sanitizedText };
    }

    // 1. Surgical Link Validation
    // Find all URLs in the generated text
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const foundUrls = sanitizedText.match(urlRegex) || [];

    // Collect allowed URLs from retrieved data
    const allowedUrls = new Set<string>();
    schemes.forEach(s => {
      if (s.official_link) allowedUrls.add(s.official_link.toLowerCase());
    });
    // Education opportunities might have officialSource links
    educationOpportunities.forEach(e => {
      if (e.officialSource) allowedUrls.add(e.officialSource.toLowerCase());
    });

    // Sanitize any URL not explicitly in the allowed set
    foundUrls.forEach(url => {
      const cleanUrl = url.toLowerCase().trim().replace(/[.,!?:;)]+$/, ""); // remove trailing punctuation
      
      let isAllowed = false;
      for (const allowed of allowedUrls) {
        if (cleanUrl.includes(allowed) || allowed.includes(cleanUrl)) {
          isAllowed = true;
          break;
        }
      }

      if (!isAllowed && !cleanUrl.includes('cuet.samarth.ac.in') && !cleanUrl.includes('ncs.gov.in') && !cleanUrl.includes('gov.in')) {
         sanitizedText = sanitizedText.replace(url, '[Official Portal]');
         modified = true;
         reasons.push('Sanitized an unverified URL.');
      }
    });

    // 2. We explicitly DO NOT suppress common nouns ('university', 'scheme') anymore.
    // The prompt governance handles conversational safety.

    // 3. Global Output Sanitization (XSS / HTML stripping)
    const fullySanitizedText = OutputSanitizerService.sanitize(sanitizedText);
    
    if (fullySanitizedText !== sanitizedText) {
      modified = true;
      reasons.push('Unsafe HTML or payload removed');
    }

    return {
      isValid: true, // We rarely mark the whole response invalid now
      sanitizedResponse: fullySanitizedText,
      reason: modified ? reasons.join(' ') : undefined
    };
  }
}
