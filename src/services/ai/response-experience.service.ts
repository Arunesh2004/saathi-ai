import { ChatMessage } from '@/types/chat';
import { RelationshipMode } from '../relationship/relationship-mode.service';

export class ResponseExperienceService {
  /**
   * Cleans orchestration leakage from the LLM response to ensure natural mentorship dialogue.
   */
  static humanizeResponse(responseContent: string): string {
    let cleanText = responseContent;

    // 1. Orchestration Leakage Suppression
    const leakagePatterns = [
      /i analyzed (your|the) (request|query|profile)[^\.]*\./gi,
      /i retrieved (relevant )?(schemes|options|information)[^\.]*\./gi,
      /i processed (your )?information[^\.]*\./gi,
      /i found (some )?matching (schemes|options)[^\.]*\./gi,
      /based on the orchestration[^\.]*\./gi,
      /based on my analysis[^\.]*\./gi,
      /please explore (the )?(cards|options) below[^\.]*\./gi,
      /here are (some )?(schemes|options) (i found )?for you[^\.]*\./gi,
      /i have searched my database[^\.]*\./gi
    ];

    leakagePatterns.forEach(pattern => {
      cleanText = cleanText.replace(pattern, '').trim();
    });

    // Clean up resulting double newlines or awkward spacing
    cleanText = cleanText.replace(/\n{3,}/g, '\n\n').trim();

    return cleanText;
  }

  /**
   * Applies Conversational Minimalism by trimming overly-reflective AI framing.
   */
  static applyConversationalMinimalism(responseContent: string, mode?: RelationshipMode): string {
    if (mode === RelationshipMode.LIGHT_TOUCH || mode === RelationshipMode.LOW_ENGAGEMENT || mode === RelationshipMode.OVERWHELM_RECOVERY) {
       // In lightweight or overwhelm modes, aggressively trim philosophical fluff and keep it direct.
       const fluffPatterns = [
         /^it's completely natural to feel.*?\n/gim,
         /^i understand that.*?\n/gim,
         /^remember that your journey.*?\n/gim,
         /i'm here to support you.*$/gim,
         /take a deep breath.*$/gim,
         /^it is understandable.*?\n/gim
       ];
       let trimmed = responseContent;
       fluffPatterns.forEach(pattern => {
         trimmed = trimmed.replace(pattern, '').trim();
       });
       return trimmed;
    }
    return responseContent;
  }

  /**
   * Final pass before sending message to frontend.
   */
  static processMessage(message: ChatMessage, mode?: RelationshipMode): ChatMessage {
    const processedMessage = { ...message };
    
    if (processedMessage.content) {
      processedMessage.content = this.humanizeResponse(processedMessage.content);
      processedMessage.content = this.applyConversationalMinimalism(processedMessage.content, mode);
    }
    
    if (processedMessage.contentHi) {
      // Basic Hindi leakage suppression
      const hiLeakagePatterns = [
        /मैंने (आपके|तुम्हारे) (अनुरोध|प्रोफ़ाइल) का विश्लेषण किया[^\.]*\./g,
        /मुझे (कुछ )?प्रासंगिक (योजनाएं|योजनाएँ|विकल्प) मिले हैं[^\.]*\./g,
        /नीचे दिए गए कार्ड देखें[^\.]*\./g,
        /यहाँ कुछ (योजनाएं|विकल्प) हैं[^\.]*\./g
      ];
      
      let cleanHi = processedMessage.contentHi;
      hiLeakagePatterns.forEach(pattern => {
         cleanHi = cleanHi.replace(pattern, '').trim();
      });
      cleanHi = cleanHi.replace(/\n{3,}/g, '\n\n').trim();

      // Basic Hindi minimalism
      if (mode === RelationshipMode.LIGHT_TOUCH || mode === RelationshipMode.LOW_ENGAGEMENT || mode === RelationshipMode.OVERWHELM_RECOVERY) {
        const hiFluffPatterns = [
          /^यह पूरी तरह से स्वाभाविक है.*?\n/gim,
          /^मैं समझता हूँ कि.*?\n/gim,
          /मैं आपकी सहायता के लिए यहाँ हूँ.*$/gim
        ];
        hiFluffPatterns.forEach(pattern => {
          cleanHi = cleanHi.replace(pattern, '').trim();
        });
      }
      processedMessage.contentHi = cleanHi;
    }

    return processedMessage;
  }
}
