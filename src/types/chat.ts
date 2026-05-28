import { EducationOpportunity } from './education';

export type Language = 'en' | 'hi';

export interface Scheme {
  id: string;
  title: string;
  titleHi?: string;
  description: string;
  descriptionHi?: string;
  matchPercentage: number;
  matchLabel?: string;
  category: string;
  categoryHi?: string;
  requiredDocuments: string[];
  requiredDocumentsHi?: string[];
  url?: string;
  ministry?: string;
  officialSourceType?: string;
  lastReviewedAt?: string;
  eligibilityState?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  contentHi?: string;
  timestamp: Date;
  schemes?: Scheme[];
  educationOpportunities?: EducationOpportunity[];
  isScanning?: boolean;
  scanProgress?: string;
  scanProgressHi?: string;
  extractedData?: import('./ocr').DocumentData;
  telemetry?: string[];
  metadata?: Record<string, unknown>;
}

export type InputMode = 'text' | 'voice' | 'upload';

export interface MockScenario {
  id: string;
  title: string;
  titleHi: string;
  messages: ChatMessage[];
}
