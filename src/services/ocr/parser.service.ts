import { DocumentData, DocumentType, ExtractedField, FieldSource } from '@/types/ocr';

export class ParserService {
  parse(rawText: string, confidence: number): DocumentData {
    const text = rawText.toLowerCase();
    
    // Detect Document Type
    let type: DocumentType = 'unknown';
    if (text.includes('disability') || text.includes('udid') || text.includes('handicap') || text.includes('locomotor') || text.includes('दिव्यांग')) {
      type = 'disability_certificate';
    } else if (text.includes('income') || text.includes('salary') || text.includes('आय प्रमाण') || text.includes('rupees')) {
      type = 'income_certificate';
    }

    const fields: ExtractedField[] = [];

    // Base confidence penalty if overall OCR confidence is low
    const baseConfidence = Math.max(0, confidence - 5);
    
    const determineSource = (conf: number): FieldSource => {
      // If our parsed confidence is high, we consider it ocr_verified.
      // If low, we flag it as llm_inferred (needs confirmation).
      return conf >= 85 ? 'ocr_verified' : 'llm_inferred';
    };

    if (type === 'disability_certificate') {
      // Name parsing
      const nameMatch = rawText.match(/(?:Name|Name of Person|Shri|Smt|Kumari)[\s\:\-]+([A-Za-z\s]{3,40})/i);
      if (nameMatch && nameMatch[1]) {
        const conf = Math.min(95, baseConfidence + 5);
        fields.push({
          label: 'Name',
          labelHi: 'नाम',
          value: nameMatch[1].trim(),
          confidence: conf,
          source: determineSource(conf)
        });
      }

      // Disability Percentage parsing
      const pctMatch = rawText.match(/(\d{1,3})\s*%/);
      if (pctMatch && pctMatch[1]) {
        const conf = Math.min(99, baseConfidence + 10);
        fields.push({
          label: 'Disability Percentage',
          labelHi: 'विकलांगता प्रतिशत',
          value: `${pctMatch[1]}%`,
          confidence: conf,
          source: determineSource(conf)
        });
      }

      // Disability Type parsing
      const types = ['Locomotor', 'Visual', 'Hearing', 'Mental', 'Intellectual', 'Multiple', 'Autism', 'Cerebral Palsy'];
      for (const t of types) {
        if (text.includes(t.toLowerCase())) {
          const conf = Math.min(92, baseConfidence + 2);
          fields.push({
            label: 'Disability Type',
            labelHi: 'विकलांगता का प्रकार',
            value: `${t} Disability`,
            confidence: conf,
            source: determineSource(conf)
          });
          break;
        }
      }

      // Certificate Number
      const certMatch = rawText.match(/(?:Certificate No|Registration No|UDID)[\s\:\.\-]+([A-Z0-9\-\/]{6,20})/i);
      if (certMatch && certMatch[1]) {
        const conf = Math.min(90, baseConfidence);
        fields.push({
          label: 'Certificate Number',
          labelHi: 'प्रमाणपत्र संख्या',
          value: certMatch[1].trim(),
          confidence: conf,
          source: determineSource(conf)
        });
      }

      // Issue Date
      const dateMatch = rawText.match(/(?:Date of Issue|Date|Issued On)[\s\:\-]+(\d{2}[\/\-]\d{2}[\/\-]\d{4})/i);
      if (dateMatch && dateMatch[1]) {
        const conf = Math.min(90, baseConfidence);
        fields.push({
          label: 'Issue Date',
          labelHi: 'जारी करने की तिथि',
          value: dateMatch[1].trim(),
          confidence: conf,
          source: determineSource(conf)
        });
      }
      
      // Authority
      const authMatch = rawText.match(/(?:Issuing Authority|Issued By|Medical Board)[\s\:\-]+([A-Za-z\s\,]{5,50})/i);
      if (authMatch && authMatch[1]) {
         const conf = Math.min(85, baseConfidence - 5);
         fields.push({
          label: 'Issuing Authority',
          labelHi: 'जारीकर्ता प्राधिकारी',
          value: authMatch[1].trim(),
          confidence: conf,
          source: determineSource(conf)
        });
      }

    } 
    else if (type === 'income_certificate') {
      // Income parsing
      const incomeMatch = rawText.match(/(?:Rs\.?|Rupees|₹|Rs)\s*([\d,\.]+)/i);
      if (incomeMatch && incomeMatch[1]) {
        const conf = Math.min(95, baseConfidence + 3);
        fields.push({
          label: 'Annual Income',
          labelHi: 'वार्षिक आय',
          value: `₹${incomeMatch[1]}`,
          confidence: conf,
          source: determineSource(conf)
        });
      }
    }

    return {
      type,
      fields,
      overallConfidence: confidence,
      rawText
    };
  }
}

export const parserService = new ParserService();
