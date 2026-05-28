/**
 * ResponseIntegrityService
 * Phase 26: Prevents ghost-reference failures where the AI text mentions cards/pathways
 * that are not actually present in the payload.
 */

export class ResponseIntegrityService {
  // Phrases that imply renderable content exists below the text
  private static readonly FORWARD_REFERENCE_PATTERNS = [
    /explore (the )?(options|schemes|cards|pathways|programs|opportunities) (above|below|here)/gi,
    /please (see|explore|check|review) (the )?(cards|options|schemes|results|details) (below|above)/gi,
    /here are (the )?(schemes|options|programs|pathways|opportunities)/gi,
    /(these|the following) (schemes|options|pathways|programs|opportunities)/gi,
    /I (have |)retrieved (some |)(strong |relevant )?(schemes|pathways|options|educational opportunities)/gi,
    /I (have |)found (some |)(matching |relevant )?(schemes|pathways|options)/gi,
  ];

  // Replacement phrases that work without renderable content
  private static readonly SAFE_GENERAL_RESPONSE_EN =
    "Could you tell me a bit more about your situation? I'd like to give you the most relevant guidance.";
  private static readonly SAFE_GENERAL_RESPONSE_HI =
    "क्या आप अपनी स्थिति के बारे में थोड़ा और बता सकते हैं? मैं आपको सबसे उचित मार्गदर्शन देना चाहता हूँ।";

  /**
   * Validates that if the AI response references renderable content,
   * that content actually exists in the payload. If not, rewrites the response.
   */
  static enforceIntegrity(
    responseText: string,
    hasSchemes: boolean,
    hasEducationOpportunities: boolean,
    language: 'en' | 'hi'
  ): string {
    const hasRenderableContent = hasSchemes || hasEducationOpportunities;
    
    if (hasRenderableContent) {
      // Content exists — response is valid, no rewrite needed
      return responseText;
    }

    // Check if the response contains forward references to non-existent content
    const hasForwardReference = this.FORWARD_REFERENCE_PATTERNS.some(p => p.test(responseText));

    if (!hasForwardReference) {
      // No ghost references — response is clean
      return responseText;
    }

    // Ghost reference detected — strip the dangling reference and substitute a natural response
    let cleanedText = responseText;
    for (const pattern of this.FORWARD_REFERENCE_PATTERNS) {
      cleanedText = cleanedText.replace(pattern, '').trim();
    }

    // Remove trailing orphaned sentence fragments like "Please explore the options above."
    cleanedText = cleanedText.replace(/\.\s*$/, '').trim();
    cleanedText = cleanedText.replace(/\n{2,}/g, '\n\n').trim();

    // If cleaning leaves very little text (< 30 chars), use a safe fallback instead
    if (cleanedText.length < 30) {
      return language === 'hi' ? this.SAFE_GENERAL_RESPONSE_HI : this.SAFE_GENERAL_RESPONSE_EN;
    }

    return cleanedText;
  }
}
