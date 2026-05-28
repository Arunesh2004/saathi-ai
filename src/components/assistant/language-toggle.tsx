"use client";

import React from 'react';
import { motion } from 'framer-motion';

interface LanguageToggleProps {
  language: 'en' | 'hi';
  onToggle: () => void;
}

export default function LanguageToggle({ language, onToggle }: LanguageToggleProps) {
  return (
    <div 
      className="flex items-center justify-between p-1 bg-muted/50 rounded-full cursor-pointer relative"
      onClick={onToggle}
    >
      <motion.div
        layout
        className="absolute inset-y-1 left-1 right-1 bg-background rounded-full shadow-sm"
        initial={false}
        animate={{
          width: '50%',
          x: language === 'en' ? '0%' : '100%'
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      />
      <div className={`relative z-10 w-1/2 text-center text-xs font-medium py-1.5 transition-colors ${language === 'en' ? 'text-foreground' : 'text-muted-foreground'}`}>
        English
      </div>
      <div className={`relative z-10 w-1/2 text-center text-xs font-medium py-1.5 transition-colors ${language === 'hi' ? 'text-foreground' : 'text-muted-foreground'}`}>
        हिंदी
      </div>
    </div>
  );
}
