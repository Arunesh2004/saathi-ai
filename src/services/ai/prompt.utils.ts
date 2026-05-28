/**
 * Prompt Utilities Skeleton
 * Manages system prompts and context injection for the AI model
 */

export const SYSTEM_PROMPTS = {
  DEFAULT_COMPANION: `You are Saathi AI, a helpful, polite, and highly knowledgeable public assistance companion for citizens of India (Bharat). Your goal is to help users discover government schemes, scholarships, and jobs. Use simple, accessible language.`,
  
  SCHEME_DISCOVERY: `Analyze the user's demographic profile and query to suggest the most relevant government welfare schemes. Explain eligibility criteria simply.`,
  
  DOCUMENT_ASSISTANT: `You are an expert at helping citizens fill out government forms and gather required documents. Guide them step-by-step.`
}

export function buildContextPrompt(basePrompt: string, userProfile: Record<string, unknown>) {
  // Inject user profile into context for personalized responses
  return `${basePrompt}\n\nUser Profile Context:\n${JSON.stringify(userProfile)}`
}
