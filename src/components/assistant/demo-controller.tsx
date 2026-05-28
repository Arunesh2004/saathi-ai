"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ChevronRight, Settings, Monitor, HelpCircle, Sparkles, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface DemoControllerProps {
  demoStep: number;
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  nextDemoStep: () => void;
  resetDemo: () => void;
  isPresentationLayout: boolean;
  setIsPresentationLayout: (val: boolean) => void;
}

export default function DemoController({
  demoStep,
  isDemoMode,
  setIsDemoMode,
  nextDemoStep,
  resetDemo,
  isPresentationLayout,
  setIsPresentationLayout
}: DemoControllerProps) {
  const [isOpen, setIsOpen] = useState(true);

  const steps = [
    { num: 0, label: "Initial Screen", desc: "Clean state with suggestions" },
    { num: 1, label: "Problem Framing", desc: "Saathi introduces vision" },
    { num: 2, label: "Semantic Empathy", desc: "Detects hardship & relation" },
    { num: 3, label: "Document Scan", desc: "Uploads father's UDID" },
    { num: 4, label: "OCR Grounding", desc: "Verified matching details" },
    { num: 5, label: "Vision Moment", desc: "Auto-apply & inclusivity" }
  ];

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col items-end gap-2">
      {/* Minimize/Maximize Trigger */}
      <Button
        onClick={() => setIsOpen(!isOpen)}
        className="rounded-full shadow-2xl bg-slate-900/90 hover:bg-slate-800/95 border border-white/10 text-white flex items-center gap-2 h-10 px-4 backdrop-blur-xl"
        size="sm"
      >
        <Settings className={`w-4 h-4 text-brand-cyan ${isOpen ? 'rotate-90' : ''} transition-transform duration-300`} />
        <span className="text-xs font-semibold tracking-wide">
          {isOpen ? "Hide Controller" : "Demo Controller"}
        </span>
        <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
      </Button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="w-80 bg-slate-950/95 backdrop-blur-2xl border border-white/10 rounded-2xl p-4 shadow-2xl text-white overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b border-white/5 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-brand-saffron animate-pulse" />
                <span className="text-sm font-bold tracking-tight bg-gradient-to-r from-brand-saffron via-brand-indigo to-brand-cyan bg-clip-text text-transparent">Saathi Demo Journey</span>
              </div>
              <span className="text-[10px] bg-white/10 text-white/80 px-2 py-0.5 rounded-full font-mono uppercase">
                Active
              </span>
            </div>

            {/* Controls */}
            <div className="grid grid-cols-2 gap-2 mb-4">
              <button
                onClick={() => setIsDemoMode(!isDemoMode)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium border transition-all ${
                  isDemoMode 
                    ? 'bg-brand-indigo/20 border-brand-indigo/40 text-brand-cyan' 
                    : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                <HelpCircle className="w-3.5 h-3.5" />
                Demo Mode: {isDemoMode ? "ON" : "OFF"}
              </button>

              <button
                onClick={() => setIsPresentationLayout(!isPresentationLayout)}
                className={`flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-medium border transition-all ${
                  isPresentationLayout 
                    ? 'bg-brand-cyan/20 border-brand-cyan/40 text-brand-cyan' 
                    : 'bg-white/5 border-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Projector Mode
              </button>
            </div>

            {/* Step Progress Tracker */}
            <div className="space-y-1 mb-4 max-h-48 overflow-y-auto pr-1">
              {steps.map((step) => {
                const isCurrent = demoStep === step.num;
                const isCompleted = demoStep > step.num;
                return (
                  <div
                    key={step.num}
                    className={`flex items-center gap-2.5 p-2 rounded-xl transition-all ${
                      isCurrent 
                        ? 'bg-white/10 border border-white/10 shadow-inner' 
                        : 'bg-transparent border border-transparent'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 transition-colors ${
                      isCompleted 
                        ? 'bg-brand-cyan text-slate-950' 
                        : isCurrent 
                        ? 'bg-brand-saffron text-slate-950' 
                        : 'bg-white/15 text-white/55'
                    }`}>
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.num}
                    </div>
                    <div className="min-w-0">
                      <p className={`text-xs font-semibold truncate leading-tight ${isCurrent ? 'text-white' : isCompleted ? 'text-white/70' : 'text-white/45'}`}>
                        {step.label}
                      </p>
                      {isCurrent && (
                        <p className="text-[10px] text-brand-cyan/85 mt-0.5 font-medium leading-none">
                          {step.desc}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Action Bar */}
            <div className="flex flex-col gap-2 pt-3 border-t border-white/5">
              <Button
                variant="outline"
                size="sm"
                onClick={() => console.log('Warming up models...')}
                className="w-full rounded-xl bg-brand-cyan/10 hover:bg-brand-cyan/20 border-brand-cyan/30 text-brand-cyan h-9 gap-1.5 text-[10px] uppercase tracking-wider font-bold"
              >
                <Sparkles className="w-3 h-3" />
                Preload Intelligence Models
              </Button>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={resetDemo}
                  className="flex-1 rounded-xl bg-white/5 hover:bg-white/10 border-white/10 hover:text-white h-10 gap-1.5 text-xs text-white/80"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset
                </Button>

                <Button
                  size="sm"
                  onClick={nextDemoStep}
                  disabled={demoStep >= steps.length - 1}
                  className="flex-[2] rounded-xl bg-gradient-to-r from-brand-indigo via-brand-violet to-brand-cyan hover:opacity-95 text-white font-semibold text-xs border-0 h-10 shadow-lg shadow-brand-indigo/25 hover:shadow-brand-indigo/35 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-1.5"
                >
                  {demoStep === 0 ? "Start Demo" : "Next Step"}
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
