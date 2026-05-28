"use client";

import React from 'react';
import { Scheme } from '@/types/chat';
import { motion, AnimatePresence } from 'framer-motion';
import { BadgeCheck, FileText, ExternalLink, ShieldCheck, Info, Sparkles, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

interface SchemeCardProps {
  scheme: Scheme;
  language: 'en' | 'hi';
  isPresentationLayout?: boolean;
}

export default function SchemeCard({ scheme, language, isPresentationLayout = false }: SchemeCardProps) {
  const isHi = language === 'hi';
  
  const title = isHi && scheme.titleHi ? scheme.titleHi : scheme.title;
  const description = isHi && scheme.descriptionHi ? scheme.descriptionHi : scheme.description;
  const category = isHi && scheme.categoryHi ? scheme.categoryHi : scheme.category;
  const requiredDocs = isHi && scheme.requiredDocumentsHi ? scheme.requiredDocumentsHi : scheme.requiredDocuments;

  const [isSimpleMode, setIsSimpleMode] = useState(false);

  // Fallback simple explanation for demo purposes
  const simpleExplanation = isHi 
    ? "सरल शब्दों में: यह योजना सरकार द्वारा आपको सीधे वित्तीय मदद या लाभ देने के लिए बनाई गई है। आपको बस नीचे दिए गए दस्तावेज़ जमा करने होंगे।" 
    : "In simple words: This scheme is designed by the government to provide you with direct financial assistance or benefits. You just need to submit the documents listed below.";

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card-hover rounded-xl overflow-hidden mb-4 relative"
    >
      {/* Glow effect for high match */}
      {scheme.matchPercentage >= 90 && (
        <div className="absolute -top-20 -right-20 w-40 h-40 bg-brand-cyan/20 blur-3xl rounded-full pointer-events-none" />
      )}
      
      <div className={`p-5 transition-all duration-300 ${isPresentationLayout ? 'p-7' : ''}`}>
        <div className="flex justify-between items-start gap-4 mb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/10 text-primary font-medium transition-all ${isPresentationLayout ? 'text-sm px-3 py-1.5' : 'text-xs'}`}>
                <ShieldCheck className="w-3.5 h-3.5" />
                {category}
              </div>
              <div className={`inline-flex items-center gap-1 px-2 py-1 rounded-full bg-green-500/10 text-green-600 dark:text-green-400 font-bold uppercase tracking-wider border border-green-500/20 transition-all ${isPresentationLayout ? 'text-xs px-3 py-1.5' : 'text-[10px]'}`}>
                <BadgeCheck className="w-3 h-3" />
                {isHi ? 'सरकारी सत्यापित' : 'Govt Verified'}
              </div>
              {scheme.ministry && (
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 font-medium transition-all ${isPresentationLayout ? 'text-xs px-3 py-1.5' : 'text-[10px]'}`}>
                  {scheme.ministry}
                </div>
              )}
            </div>
            <h4 className={`font-semibold leading-tight text-foreground pr-4 transition-all ${isPresentationLayout ? 'text-xl md:text-2xl font-bold mb-1' : 'text-lg'}`}>{title}</h4>
          </div>
          
          <div className="flex flex-col items-end">
            <div className={`flex items-center gap-1 font-bold transition-all ${
              scheme.matchLabel === 'Strong Match' ? 'text-emerald-500' :
              scheme.matchLabel === 'Good Match' ? 'text-brand-cyan' :
              scheme.matchLabel === 'Relevant Option' ? 'text-amber-500' :
              'text-gray-500'
            } ${isPresentationLayout ? 'text-lg md:text-xl' : 'text-base'}`}>
              <Activity className="w-4 h-4" />
              <span>{isHi ? (
                scheme.matchLabel === 'Strong Match' ? 'मजबूत मैच' :
                scheme.matchLabel === 'Good Match' ? 'अच्छा मैच' :
                scheme.matchLabel === 'Relevant Option' ? 'प्रासंगिक विकल्प' :
                'आंशिक मैच'
              ) : scheme.matchLabel || 'Relevant Option'}</span>
            </div>
            <div className={`text-[10px] text-muted-foreground uppercase tracking-wider font-semibold transition-all ${isPresentationLayout ? 'text-xs' : ''}`}>
              {scheme.eligibilityState === 'Eligible' ? (isHi ? 'पात्र' : 'Eligible') : (isHi ? 'पात्रता' : 'Match')}
            </div>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={isSimpleMode ? 'simple' : 'official'}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -5 }}
            transition={{ duration: 0.2 }}
            className={`mb-5 leading-relaxed p-4 rounded-xl border transition-all ${
              isPresentationLayout ? 'text-base md:text-lg p-5 border-brand-cyan/35' : 'text-sm'
            } ${
              isSimpleMode ? 'bg-brand-cyan/5 border-brand-cyan/20 text-foreground font-medium' : 'bg-transparent border-transparent text-foreground/80 px-0'
            }`}
          >
            {isSimpleMode && <Sparkles className="w-4 h-4 text-brand-cyan mb-2 inline-block mr-2" />}
            {isSimpleMode ? simpleExplanation : description}
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center justify-between mb-5">
          <button 
            onClick={() => setIsSimpleMode(!isSimpleMode)}
            className={`flex items-center gap-1.5 font-medium text-brand-cyan hover:text-brand-indigo transition-all ${isPresentationLayout ? 'text-sm' : 'text-xs'}`}
          >
            <Info className="w-3.5 h-3.5" />
            {isSimpleMode 
              ? (isHi ? 'आधिकारिक विवरण देखें' : 'View Official Details') 
              : (isHi ? 'सरल भाषा में समझें' : 'Explain Simply')}
          </button>
        </div>

        <div className="space-y-3 mb-5">
          <div className={`font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-2 transition-all ${isPresentationLayout ? 'text-xs' : 'text-xs'}`}>
            <FileText className="w-3.5 h-3.5" />
            {isHi ? 'आवश्यक दस्तावेज़:' : 'Required Documents:'}
          </div>
          <ul className="grid grid-cols-1 gap-2">
            {requiredDocs.map((doc, idx) => {
              const isVerified = doc.includes('(Verified)') || doc.includes('(सत्यापित)');
              return (
                <li key={idx} className={`flex items-center justify-between gap-2 text-foreground/80 bg-muted/30 px-3 py-1.5 rounded-lg border transition-all ${isPresentationLayout ? 'text-base py-2.5 font-medium border-border' : 'text-sm border-border/50'} ${isVerified && isPresentationLayout ? 'bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-300 shadow-sm' : ''}`}>
                  <div className="flex items-center gap-2">
                    <BadgeCheck className={`w-4 h-4 shrink-0 ${isVerified ? 'text-green-500' : 'text-brand-indigo'}`} />
                    <span>{doc.replace('(Verified)', '').replace('(सत्यापित)', '').trim()}</span>
                  </div>
                  {isVerified && isPresentationLayout && (
                    <span className="text-[10px] uppercase font-bold tracking-wider bg-green-500 text-white px-2 py-0.5 rounded-sm flex items-center gap-1 shadow-sm">
                      <ShieldCheck className="w-3 h-3" />
                      OCR Verified
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>

        <div className="pt-4 border-t border-border/50 flex gap-3">
          <Button className={`flex-1 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all ${isPresentationLayout ? 'h-12 text-base font-bold' : ''}`}>
            {isHi ? 'आवेदन में सहायता करें' : 'Guide Me to Apply'}
          </Button>
          <Button variant="outline" size="icon" className={`shrink-0 ${isPresentationLayout ? 'h-12 w-12' : ''}`}>
            <ExternalLink className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
