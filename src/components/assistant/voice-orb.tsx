"use client";

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface VoiceOrbProps {
  isListening: boolean;
  onStop: () => void;
  language: 'en' | 'hi';
}

type VoiceState = 'listening' | 'processing' | 'responding';

export default function VoiceOrb({ isListening, onStop, language }: VoiceOrbProps) {
  const [orbState, setOrbState] = useState<VoiceState>('listening');

  useEffect(() => {
    if (isListening) {
      setOrbState('listening');
      // Simulate transitioning to processing and responding for demo magic
      const timer1 = setTimeout(() => setOrbState('processing'), 2000);
      const timer2 = setTimeout(() => setOrbState('responding'), 3500);
      return () => {
        clearTimeout(timer1);
        clearTimeout(timer2);
      };
    }
  }, [isListening]);

  if (!isListening) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.9 }}
        className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-background/95 backdrop-blur-xl pb-20"
      >
        <div className="text-center mb-12 h-16 flex flex-col items-center justify-end">
          <motion.h3 
            key={orbState}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-2xl md:text-3xl font-light text-foreground/80 tracking-wide"
          >
            {orbState === 'listening' && (language === 'hi' ? 'सुन रहा हूँ...' : 'Listening...')}
            {orbState === 'processing' && (language === 'hi' ? 'समझ रहा हूँ...' : 'Processing...')}
            {orbState === 'responding' && (language === 'hi' ? 'जवाब दे रहा हूँ...' : 'Responding...')}
          </motion.h3>
        </div>

        {/* The Cinematic Orb */}
        <div className="relative w-48 h-48 md:w-64 md:h-64 flex items-center justify-center">
          {/* Ambient Outer Glow */}
          <motion.div
            className="absolute inset-0 rounded-full bg-brand-cyan/20 blur-[60px]"
            animate={{
              scale: orbState === 'listening' ? [1, 1.2, 1] : orbState === 'processing' ? [1, 1.5, 1] : [1, 1.1, 1],
              opacity: orbState === 'listening' ? [0.4, 0.7, 0.4] : orbState === 'processing' ? [0.6, 1, 0.6] : [0.3, 0.5, 0.3],
            }}
            transition={{
              duration: orbState === 'listening' ? 2 : orbState === 'processing' ? 1 : 0.5,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />

          {/* Breathing Waveform Ring */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-brand-cyan/30"
            animate={{
              scale: orbState === 'listening' ? [1, 1.5, 1.8] : [1, 1.2, 1.5],
              opacity: orbState === 'listening' ? [0.8, 0.3, 0] : [0.5, 0.1, 0],
            }}
            transition={{
              duration: orbState === 'listening' ? 1.5 : 2,
              repeat: Infinity,
              ease: "easeOut"
            }}
          />

          {/* Inner Energy Rings */}
          <motion.div
            className="absolute inset-4 rounded-full border border-brand-indigo/30"
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 4,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          <motion.div
            className="absolute inset-8 rounded-full border border-brand-cyan/40"
            animate={{
              scale: [1, 1.2, 1],
              rotate: [360, 180, 0],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
          />

          {/* Core Orb */}
          <motion.div
            className="relative w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-br from-brand-indigo via-brand-violet to-brand-cyan flex items-center justify-center shadow-[0_0_40px_rgba(79,70,229,0.5)] z-10"
            animate={{
              scale: orbState === 'listening' ? [1, 1.05, 1] : orbState === 'processing' ? [1, 0.9, 1] : [1, 1.1, 1, 1.05, 1],
            }}
            transition={{
              duration: orbState === 'listening' ? 1.5 : orbState === 'processing' ? 0.8 : 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          >
            {orbState === 'listening' ? (
              <Mic className="w-8 h-8 md:w-10 md:h-10 text-white" />
            ) : (
              <div className="flex items-center gap-1">
                {[0, 1, 2].map((i) => (
                  <motion.div
                    key={i}
                    className="w-1.5 h-1.5 md:w-2 md:h-2 bg-white rounded-full"
                    animate={{
                      y: orbState === 'processing' ? ['0%', '-50%', '0%'] : ['0%', '0%', '0%'],
                      scale: orbState === 'responding' ? [1, 1.5, 1] : [1, 1, 1]
                    }}
                    transition={{
                      duration: orbState === 'processing' ? 0.6 : 0.4,
                      repeat: Infinity,
                      delay: i * 0.15,
                      ease: "easeInOut"
                    }}
                  />
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-16"
        >
          <Button 
            variant="ghost" 
            size="lg" 
            onClick={onStop}
            className="rounded-full px-8 border border-border/50 bg-muted/30 hover:bg-muted/60 text-foreground/70"
          >
            <X className="w-4 h-4 mr-2" />
            {language === 'hi' ? 'रद्द करें' : 'Cancel'}
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
