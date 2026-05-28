import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FileText, CheckCircle2, Check, AlertTriangle } from 'lucide-react';
import { DocumentData } from '@/types/ocr';
import ConfidenceBadge from './confidence-badge';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface ExtractionCardProps {
  data: DocumentData;
  language?: 'en' | 'hi';
  isPresentationLayout?: boolean;
  onFieldConfirmed?: (label: string, value: string) => void;
}

export default function ExtractionCard({ data, language = 'en', isPresentationLayout = false, onFieldConfirmed }: ExtractionCardProps) {
  const isHi = language === 'hi';
  const [editingIdx, setEditingIdx] = useState<number | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [confirmedFields, setConfirmedFields] = useState<Record<number, string>>({});

  const handleEdit = (idx: number, currentValue: string) => {
    setEditingIdx(idx);
    setEditValue(currentValue);
  };

  const handleSave = (idx: number, label: string) => {
    setConfirmedFields(prev => ({ ...prev, [idx]: editValue }));
    setEditingIdx(null);
    if (onFieldConfirmed) onFieldConfirmed(label, editValue);
  };

  const handleConfirm = (idx: number, currentValue: string, label: string) => {
    setConfirmedFields(prev => ({ ...prev, [idx]: currentValue }));
    if (onFieldConfirmed) onFieldConfirmed(label, currentValue);
  };

  const formatDocType = (type: string) => {
    switch (type) {
      case 'disability_certificate': return isHi ? 'विकलांगता प्रमाणपत्र' : 'Disability Certificate';
      case 'income_certificate': return isHi ? 'आय प्रमाण पत्र' : 'Income Certificate';
      case 'marksheet': return isHi ? 'मार्कशीट' : 'Marksheet';
      default: return isHi ? 'अज्ञात दस्तावेज़' : 'Unknown Document';
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 260, damping: 20 }}
      className={`bg-card border border-brand-indigo/30 shadow-lg rounded-2xl overflow-hidden my-4 w-full relative ${
        isPresentationLayout ? 'max-w-md ring-2 ring-brand-cyan/20 ring-offset-2 ring-offset-background shadow-brand-cyan/10' : 'max-w-sm'
      }`}
    >
      {isPresentationLayout && (
        <div className="absolute inset-0 bg-gradient-to-r from-brand-indigo/5 to-brand-cyan/5 animate-pulse pointer-events-none" />
      )}
      <div className={`bg-muted/50 px-4 border-b border-border flex items-center justify-between ${isPresentationLayout ? 'py-4' : 'py-3'}`}>
        <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
          <FileText className="w-4 h-4 text-brand-indigo" />
          {formatDocType(data.type)}
        </div>
        <ConfidenceBadge confidence={data.overallConfidence} language={language} />
      </div>
      
      <div className="p-4 flex flex-col gap-3">
        {data.fields.length > 0 ? (
          data.fields.map((field, idx) => {
            const isConfirmed = confirmedFields[idx] !== undefined;
            const displayValue = isConfirmed ? confirmedFields[idx] : field.value;
            const isWeakSource = field.source === 'llm_inferred' && !isConfirmed;
            
            return (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 + (idx * 0.1) }}
                className={`flex flex-col gap-2 pb-3 border-b border-border/50 last:border-0 last:pb-0 ${isWeakSource ? 'bg-amber-500/5 p-2 rounded-lg border-amber-500/20 border' : ''}`}
              >
                <div className="flex justify-between items-center">
                  <div className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                    {isWeakSource && <AlertTriangle className="w-3 h-3 text-amber-500" />}
                    {isHi && field.labelHi ? field.labelHi : field.label}
                  </div>
                  
                  {editingIdx === idx ? (
                    <div className="flex items-center gap-2">
                      <Input 
                        value={editValue} 
                        onChange={(e) => setEditValue(e.target.value)} 
                        className="h-7 text-sm py-1 px-2 w-24"
                        autoFocus
                      />
                      <Button size="icon" variant="ghost" className="h-7 w-7 text-green-500 hover:text-green-400 hover:bg-green-500/10" onClick={() => handleSave(idx, field.label)}>
                        <Check className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-bold ${isWeakSource ? 'text-amber-500' : 'text-foreground'}`}>
                        {displayValue}
                      </span>
                      {(field.source === 'ocr_verified' || isConfirmed) ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                      ) : null}
                    </div>
                  )}
                </div>

                {isWeakSource && editingIdx !== idx && (
                  <div className="flex gap-2 justify-end mt-1">
                    <Button size="sm" variant="outline" className="h-6 text-xs px-2 py-0" onClick={() => handleEdit(idx, field.value)}>
                      Edit
                    </Button>
                    <Button size="sm" variant="default" className="h-6 text-xs px-2 py-0 bg-amber-500 hover:bg-amber-600 text-white" onClick={() => handleConfirm(idx, field.value, field.label)}>
                      Confirm
                    </Button>
                  </div>
                )}
              </motion.div>
            );
          })
        ) : (
          <div className="text-sm text-muted-foreground text-center py-2">
            {isHi ? 'कोई विशिष्ट डेटा नहीं मिला।' : 'No specific fields extracted.'}
          </div>
        )}
      </div>
    </motion.div>
  );
}
