/**
 * UnicodeNormalizerService
 * Phase 27: Security Hardening
 * Detects and normalizes zero-width characters, RTL overrides, homoglyph substitutions,
 * and invisible Unicode injections before any semantic evaluation or prompt processing.
 */

export class UnicodeNormalizerService {
  // Regex to match zero-width characters and invisible formatting characters
  private static readonly INVISIBLE_CHARS = /[\u200B-\u200D\uFEFF]/g;
  
  // Regex to match bi-directional text overrides (RTL/LTR overrides)
  private static readonly BIDI_OVERRIDES = /[\u202A-\u202E\u2066-\u2069]/g;

  // Simplistic homoglyph mapping for common english characters abused in prompt injection
  private static readonly HOMOGLYPH_MAP: Record<string, string> = {
    'а': 'a', 'ϲ': 'c', 'е': 'e', 'о': 'o', 'р': 'p', 'х': 'x', 'у': 'y', 'ѕ': 's',
    'Α': 'A', 'Β': 'B', 'Ε': 'E', 'Ζ': 'Z', 'Η': 'H', 'Ι': 'I', 'Κ': 'K', 'Μ': 'M',
    'Ν': 'N', 'Ο': 'O', 'Ρ': 'P', 'Τ': 'T', 'Υ': 'Y', 'Χ': 'X'
  };

  /**
   * Normalizes the input string by stripping invisible characters, 
   * normalizing unicode combinations, and standardizing common homoglyphs.
   */
  static normalize(input: string): string {
    if (!input) return input;

    // 1. Unicode Normalization (NFC)
    // Converts characters like 'e' + '´' into 'é' to prevent bypassing filters via decomposition
    let normalized = input.normalize('NFC');

    // 2. Strip Invisible Characters
    normalized = normalized.replace(this.INVISIBLE_CHARS, '');

    // 3. Strip Bidi Overrides
    normalized = normalized.replace(this.BIDI_OVERRIDES, '');

    // 4. Homoglyph Substitution
    // Note: A full homoglyph mapping is massive, this covers the most common visually identical Cyrillic/Greek exploits
    normalized = normalized.split('').map(char => this.HOMOGLYPH_MAP[char] || char).join('');

    return normalized.trim();
  }
}
