import { GoogleGenAI } from '@google/genai';
import { ChatMessage } from '@/types/chat';

const apiKey = process.env.GEMINI_API_KEY;
const ai = new GoogleGenAI({ apiKey: apiKey || '' });

export interface MemoryState {
  compressedSummary: string; // Will store the stringified JSON
  recentMessages: ChatMessage[];
}

export class MemoryService {
  private static readonly MAX_RECENT_MESSAGES = 6; // Keep the last 6 messages (3 turns)
  
  /**
   * Processes the chat history to create a rolling compression.
   * Retains the most recent messages while compressing older ones into a semi-structured JSON.
   */
  static async compressHistory(
    currentHistory: ChatMessage[],
    existingSummary: string = ''
  ): Promise<MemoryState> {
    
    // If history is small enough, no need to compress
    if (currentHistory.length <= this.MAX_RECENT_MESSAGES) {
      return {
        compressedSummary: existingSummary,
        recentMessages: currentHistory
      };
    }

    // Split history into "old" (to be compressed) and "recent" (to be retained)
    const splitIndex = currentHistory.length - this.MAX_RECENT_MESSAGES;
    const messagesToCompress = currentHistory.slice(0, splitIndex);
    const recentMessages = currentHistory.slice(splitIndex);

    const formattedOldMessages = messagesToCompress.map(m => 
      `${m.role.toUpperCase()}: ${m.contentHi || m.content}`
    ).join('\n');

    const prompt = `You are a memory compression engine for Saathi AI, a digital public assistant.
Your task is to take the existing conversation summary (which is in JSON format) and the new older messages, and generate a newly updated, dense JSON summary.

The output MUST be a valid JSON object. Do not include markdown code blocks, just the raw JSON.

CRITICAL SALIENCE RULES (What to prioritize):
- VERY HIGH PRIORITY: Hardships, missing documents, strict constraints, unsolved questions.
- MEDIUM PRIORITY: General context and domain history.
- LOW PRIORITY / IGNORE: Temporary conversational chatter, greetings, frustrations, or transient emotions. Do NOT include these in the summary.

You MUST preserve and update the following schema based on the new messages:
{
  "hardshipContext": ["string array of financial/emotional distress constraints"],
  "unresolvedQuestions": ["string array of pending queries"],
  "domainHistory": ["string array of domains discussed (e.g., 'Education', 'Social Welfare')"],
  "transientChatterIgnored": true
}

Existing Summary JSON:
${existingSummary || '{}'}

New Messages to Compress:
${formattedOldMessages}

Return ONLY the valid JSON object. Keep it concise.`;

    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          temperature: 0.1, // Very low temperature for factual structuring
          responseMimeType: 'application/json'
        }
      });

      const newSummary = response.text || existingSummary;

      return {
        compressedSummary: newSummary,
        recentMessages: recentMessages
      };
    } catch (error) {
      console.error("Memory Compression Error:", error);
      // In case of error, fallback to keeping the existing summary
      return {
        compressedSummary: existingSummary,
        recentMessages: recentMessages
      };
    }
  }
}
