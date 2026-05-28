import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, ShieldCheck } from 'lucide-react';

interface AnalysisProgressProps {
  status: string;
  language?: 'en' | 'hi';
}

export default function AnalysisProgress({ status, language = 'en' }: AnalysisProgressProps) {
  const isHi = language === 'hi';
  
  return (
    <div className="bg-muted/40 border border-border/50 rounded-xl p-4 shadow-sm w-full max-w-sm mb-4 relative overflow-hidden">
      {/* Animated background scanline */}
      <motion.div 
        className="absolute top-0 bottom-0 left-0 right-0 bg-gradient-to-b from-brand-indigo/0 via-brand-indigo/5 to-brand-indigo/0 z-0"
        initial={{ y: '-100%' }}
        animate={{ y: '200%' }}
        transition={{ duration: 1.5, repeat: Infinity, ease: 'linear' }}
      />
      
      <div className="relative z-10 flex items-center gap-3">
        <div className="relative w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
          <Loader2 className="w-5 h-5 text-brand-indigo animate-spin" />
          <motion.div 
             className="absolute inset-0 rounded-full border border-brand-cyan/30"
             animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
             transition={{ duration: 2, repeat: Infinity }}
          />
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">{status}</p>
          <div className="flex items-center gap-1 mt-1 text-[10px] text-muted-foreground font-medium">
            <ShieldCheck className="w-3 h-3 text-brand-cyan" />
            {isHi ? 'सुरक्षित AI विश्लेषण...' : 'Secure AI Analysis...'}
          </div>
        </div>
      </div>
    </div>
  );
}
