export type DocumentType = 'disability_certificate' | 'income_certificate' | 'marksheet' | 'unknown';

export type FieldSource = 'ocr_verified' | 'user_provided' | 'llm_inferred' | 'manually_confirmed';

export interface ExtractedField {
  label: string;
  labelHi?: string;
  value: string;
  confidence: number;
  source?: FieldSource;
}

export interface DocumentData {
  type: DocumentType;
  fields: ExtractedField[];
  overallConfidence: number;
  rawText?: string;
}
