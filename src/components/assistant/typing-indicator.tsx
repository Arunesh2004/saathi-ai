"use client";

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface TypingIndicatorProps {
  progressState?: string;
}

export default function TypingIndicator({ progressState }: TypingIndicatorProps) {
  return (
    <div className="flex w-full max-w-3xl mx-auto items-end gap-3 mb-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-indigo to-brand-violet flex items-center justify-center shadow-md shrink-0">
        <Sparkles className="w-4 h-4 text-white" />
      </div>
      
      <div className="bg-muted/50 border border-border/50 text-foreground px-4 py-3 rounded-2xl rounded-bl-sm inline-flex items-center gap-2 min-h-[44px]">
        {progressState && (
          <span className="text-sm font-medium text-brand-indigo animate-pulse mr-1">
            {progressState}
          </span>
        )}
        <div className="flex items-center gap-1.5 mt-0.5">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-1.5 h-1.5 rounded-full bg-brand-indigo/60"
              animate={{
                scale: [1, 1.3, 1],
                opacity: [0.3, 1, 0.3]
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                delay: i * 0.2,
                ease: "easeInOut"
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
