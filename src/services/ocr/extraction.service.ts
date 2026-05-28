import { DocumentData } from '@/types/ocr';
import { tesseractService, ProgressCallback } from './tesseract.service';
import { parserService } from './parser.service';

export class ExtractionService {
  async processDocument(file: File, onProgress?: ProgressCallback): Promise<DocumentData> {
    try {
      // 1. Initial validation
      if (!file.type.startsWith('image/')) {
        throw new Error('Unsupported format. Please upload a clear image (JPG, PNG).');
      }

      // 2. OCR Extraction
      const ocrResult = await tesseractService.recognize(file, onProgress);
      
      if (onProgress) onProgress('Structuring Information...', 0.9);

      // 3. Parsing & Structuring
      const documentData = parserService.parse(ocrResult.text, ocrResult.confidence);
      
      if (onProgress) onProgress('Running Eligibility Analysis...', 1.0);

      return documentData;
    } catch (error) {
      console.error("Extraction pipeline failed:", error);
      throw error;
    }
  }
}

export const extractionService = new ExtractionService();
