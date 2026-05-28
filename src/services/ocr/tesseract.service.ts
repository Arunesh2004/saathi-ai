import { createWorker, Worker, PSM } from 'tesseract.js';

export type ProgressCallback = (status: string, progress: number) => void;

class TesseractService {
  private worker: Worker | null = null;
  private isInitializing = false;

  async initWorker(onProgress?: ProgressCallback) {
    if (this.worker) return this.worker;
    if (this.isInitializing) {
      // Wait if already initializing
      while (this.isInitializing) {
        await new Promise(r => setTimeout(r, 100));
      }
      return this.worker!;
    }

    this.isInitializing = true;
    try {
      if (onProgress) onProgress('Initializing Analysis Engine...', 0.1);
      
      this.worker = await createWorker('eng+hin', 1, {
        logger: m => {
          if (m.status === 'recognizing text' && onProgress) {
            onProgress('Extracting Text...', 0.4 + (m.progress * 0.4));
          } else if (m.status.includes('loading') && onProgress) {
            onProgress('Loading Language Models...', 0.2);
          } else if (m.status.includes('initializing') && onProgress) {
            onProgress('Activating OCR Pipeline...', 0.3);
          }
        }
      });
      
      // Optimization parameters
      await this.worker.setParameters({
        tessedit_pageseg_mode: PSM.AUTO, // Automatic page segmentation
      });

      this.isInitializing = false;
      return this.worker;
    } catch (error) {
      this.isInitializing = false;
      console.error("Tesseract initialization failed:", error);
      throw error;
    }
  }

  async recognize(image: File | string, onProgress?: ProgressCallback): Promise<{ text: string, confidence: number }> {
    try {
      const worker = await this.initWorker(onProgress);
      if (onProgress) onProgress('Extracting Text...', 0.4);
      
      const { data } = await worker.recognize(image);
      
      return {
        text: data.text,
        confidence: data.confidence
      };
    } catch (error) {
      console.error("OCR recognition failed:", error);
      throw new Error("Failed to process document image.");
    }
  }

  async terminate() {
    if (this.worker) {
      await this.worker.terminate();
      this.worker = null;
    }
  }
}

export const tesseractService = new TesseractService();
