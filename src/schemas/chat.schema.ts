import { z } from 'zod';

// Strict validation for incoming chat messages to prevent oversized payloads and malformed structures
export const ChatMessageSchema = z.object({
  id: z.string().optional().default(() => Math.random().toString(36).substring(7)),
  role: z.enum(['user', 'assistant', 'system']),
  content: z.string().max(8192, "Message content too large"),
  contentHi: z.string().optional(),
  timestamp: z.coerce.date().optional().default(() => new Date()),
  extractedData: z.any().optional(), // We allow flexible structured OCR data, but depth is limited by payload size middleware
});

export const ChatRequestSchema = z.object({
  messages: z.array(ChatMessageSchema).max(50, "Too many messages in history"),
  language: z.enum(['en', 'hi']).default('en'),
  memorySummary: z.string().max(16384, "Memory summary too large").optional().default(''),
});

export type ChatRequest = z.infer<typeof ChatRequestSchema>;
