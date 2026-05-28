"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';

interface PromptSuggestionsProps {
  language: 'en' | 'hi';
  onSelect: (text: string) => void;
}

export default function PromptSuggestions({ language, onSelect }: PromptSuggestionsProps) {
  const suggestions = [
    {
      id: 'farmer',
      en: 'I am a farmer. Which government schemes can help me?',
      hi: 'मैं एक किसान हूँ। कौन सी सरकारी योजनाएं मेरी मदद कर सकती हैं?'
    },
    {
      id: 'scholarship',
      en: 'Are there any scholarships for a 10th pass student?',
      hi: 'क्या 10वीं पास छात्र के लिए कोई छात्रवृत्ति है?'
    },
    {
      id: 'business',
      en: 'I want to start a home tailoring business.',
      hi: 'मैं घर से सिलाई का व्यवसाय शुरू करना चाहती हूँ।'
    }
  ];

  return (
    <div className="flex flex-wrap gap-2 justify-center mt-8 max-w-2xl mx-auto">
      {suggestions.map((suggestion, index) => (
        <motion.div
          key={suggestion.id}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Button
            variant="outline"
            className="rounded-full bg-background/50 backdrop-blur-md border-border/60 hover:bg-primary/5 hover:text-primary hover:border-primary/30 transition-all text-xs sm:text-sm whitespace-normal text-left h-auto py-2"
            onClick={() => onSelect(language === 'en' ? suggestion.en : suggestion.hi)}
          >
            {language === 'en' ? suggestion.en : suggestion.hi}
          </Button>
        </motion.div>
      ))}
    </div>
  );
}
