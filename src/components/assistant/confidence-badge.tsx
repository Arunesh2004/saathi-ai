import React from 'react';
import { CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';

interface ConfidenceBadgeProps {
  confidence: number;
  language?: 'en' | 'hi';
}

export default function ConfidenceBadge({ confidence, language = 'en' }: ConfidenceBadgeProps) {
  const isHi = language === 'hi';
  let color = 'text-green-500 bg-green-500/10 border-green-500/20';
  let Icon = CheckCircle2;
  let text = isHi ? 'उच्च विश्वास' : 'High Confidence';

  if (confidence < 70) {
    color = 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20';
    Icon = AlertTriangle;
    text = isHi ? 'कम विश्वास' : 'Low Confidence';
  } else if (confidence < 85) {
    color = 'text-brand-cyan bg-brand-cyan/10 border-brand-cyan/20';
    Icon = ShieldCheck;
    text = isHi ? 'सत्यापित' : 'Verified';
  }

  return (
    <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-semibold w-fit ${color}`}>
      <Icon className="w-3 h-3" />
      <span>{text} ({Math.round(confidence)}%)</span>
    </div>
  );
}
