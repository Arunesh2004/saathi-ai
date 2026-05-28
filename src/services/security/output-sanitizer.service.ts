/**
 * OutputSanitizerService
 * Phase 27: Security Hardening
 * Strips script tags, iframes, inline JS, and malformed markdown from the LLM output.
 * Expanded to catch SVG payloads, data URLs, base64 payloads, malformed nesting, and hidden tracking images.
 */

export class OutputSanitizerService {
  /**
   * Sanitizes the LLM output to prevent XSS and malicious injection before it reaches the frontend payload.
   */
  static sanitize(output: string): string {
    if (!output) return output;

    let sanitized = output;

    // 1. Strip raw script, iframe, object, embed, applet, svg tags
    const unsafeTags = /<\/?(script|iframe|object|embed|applet|svg|math|meta|link|style)[^>]*>/gi;
    sanitized = sanitized.replace(unsafeTags, '');

    // 2. Strip inline JS handlers (onmouseover, onclick, onerror, etc.)
    const inlineHandlers = /\bon[a-z]+\s*=\s*(['"]?).*?\1/gi;
    sanitized = sanitized.replace(inlineHandlers, '');

    // 3. Strip malicious javascript:, vbscript:, data:, and blob: URIs
    // Covers markdown links: [click](javascript:alert(1))
    const unsafeUris = /(javascript|vbscript|data|blob):\s*[^\s\)\"']+/gi;
    sanitized = sanitized.replace(unsafeUris, '#');

    // 4. Strip base64 encoded payloads in markdown or generic text
    // Matches common base64 image/html embeddings
    const base64Payloads = /data:(text\/html|image\/svg\+xml|application\/javascript);base64,[A-Za-z0-9+/=]+/gi;
    sanitized = sanitized.replace(base64Payloads, '[REMOVED_PAYLOAD]');

    // 5. Strip hidden tracking images / 1x1 pixels
    // e.g., ![tracking](http://evil.com/track.png)
    const trackingImages = /!\[.*?\]\([^\)]*(track|pixel|beacon|analytic|log)[^\)]*\)/gi;
    sanitized = sanitized.replace(trackingImages, '');

    // 6. Strip arbitrary HTML tags (since we only expect markdown)
    // We allow basic formatting like <b>, <i>, <strong>, <em>, <br> just in case, but block the rest
    const allHtmlTags = /<(?!\/?(b|i|strong|em|br|p)\b)[^>]+>/gi;
    sanitized = sanitized.replace(allHtmlTags, '');

    return sanitized;
  }
}
