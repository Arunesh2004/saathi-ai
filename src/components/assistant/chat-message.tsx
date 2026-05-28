"use client";

import React from 'react';
import { ChatMessage } from '@/types/chat';
import { motion } from 'framer-motion';
import { User, Sparkles, FileText, Activity } from 'lucide-react';
import SchemeCard from './scheme-card';
import AnalysisProgress from './analysis-progress';
import ExtractionCard from './extraction-card';
import { EducationCard } from './education-card';
import { ExtractedIntent } from '@/services/ai/intent.service';
import { GuidanceProfile } from '@/services/memory/guidance-memory.service';
import { RelationshipMode } from '@/services/relationship/relationship-mode.service';

interface ChatMessageProps {
  message: ChatMessage;
  language: 'en' | 'hi';
  isPresentationLayout?: boolean;
}

export default function ChatMessageItem({ message, language, isPresentationLayout = false }: ChatMessageProps) {
  const isUser = message.role === 'user';
  const content = (language === 'hi' && message.contentHi) ? message.contentHi : message.content;
  const isHi = language === 'hi';

  const profile = message.metadata?.profile as GuidanceProfile | undefined;
  const relationshipMode = profile?.relationshipMode;
  
  // Quiet Intelligence: Hide complex orchestration badges in lightweight/overwhelmed states
  const showComplexBadges = !relationshipMode || 
    [RelationshipMode.STRATEGIC, RelationshipMode.MOMENTUM].includes(relationshipMode);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex w-full max-w-4xl mx-auto mb-8 transition-all duration-300 ${
        isPresentationLayout ? 'gap-6 mb-12 max-w-5xl' : 'gap-4'
      } ${isUser ? 'flex-row-reverse' : ''}`}
    >
      {/* Avatar */}
      <div className={`rounded-full flex items-center justify-center shrink-0 shadow-md transition-all duration-300
        ${isPresentationLayout ? 'w-11 h-11' : 'w-8 h-8'}
        ${isUser ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-gradient-to-br from-brand-indigo to-brand-violet text-white'}
      `}>
        {isUser ? (
          <User className={isPresentationLayout ? 'w-5 h-5' : 'w-4 h-4'} />
        ) : (
          <Sparkles className={isPresentationLayout ? 'w-5 h-5' : 'w-4 h-4'} />
        )}
      </div>

      {/* Message Content */}
      <div className={`flex flex-col max-w-[85%] ${isUser ? 'items-end' : 'items-start'}`}>
        
        {/* Telemetry Indicator (Presentation Mode) */}
        {showComplexBadges && message.telemetry && message.telemetry.length > 0 && isPresentationLayout && !isUser && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-2 mb-3 ml-1"
          >
            {message.telemetry.map((t, idx) => (
              <span key={idx} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-[10px] uppercase font-bold tracking-wider shadow-sm">
                <Activity className="w-3.5 h-3.5" />
                {t}
              </span>
            ))}
          </motion.div>
        )}
        
        {/* Journey Stage Indicator */}
        {showComplexBadges && profile?.journeyStage && !isUser && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-2 mb-3 ml-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 text-[10px] uppercase font-bold tracking-wider shadow-sm">
              <Sparkles className="w-3.5 h-3.5" />
              {isHi ? 'चरण: ' : 'Stage: '} {(message.metadata?.profile as GuidanceProfile).journeyStage}
            </span>
          </motion.div>
        )}

        {/* Cognitive Load Indicator */}
        {showComplexBadges && profile?.cognitiveLoadLevel && 
         ['HIGH', 'CRITICAL'].includes(profile.cognitiveLoadLevel!) && 
         !isUser && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-2 mb-3 ml-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 text-[10px] uppercase font-bold tracking-wider shadow-sm">
              <Activity className="w-3.5 h-3.5" />
              {isHi ? 'प्राथमिकता मोड' : 'Priority Focus'}
            </span>
          </motion.div>
        )}

        {/* Active Conflicts Indicator */}
        {showComplexBadges && profile?.activeConflicts && 
         profile.activeConflicts.length > 0 && 
         !isUser && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-2 mb-3 ml-1"
          >
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-rose-200/50 text-rose-500/80 text-[10px] font-medium tracking-wide">
              <Activity className="w-3 h-3" />
              {isHi ? 'रणनीतिक विकल्प' : 'Tradeoffs Detected'}
            </span>
          </motion.div>
        )}

        {/* Relationship Mode Indicator — hidden in production for invisible intelligence */}
        {false && relationshipMode && !isUser && relationshipMode !== RelationshipMode.LIGHT_TOUCH && (() => {
          const rm = relationshipMode as RelationshipMode;
          return (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="flex flex-wrap gap-2 mb-3 ml-1"
            >
              <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-[10px] font-medium tracking-wide shadow-sm
                ${rm === RelationshipMode.OVERWHELM_RECOVERY ? 'border-teal-200/50 text-teal-600 bg-teal-50/50' : ''}
                ${rm === RelationshipMode.MOMENTUM ? 'border-indigo-200/50 text-indigo-600 bg-indigo-50/50' : ''}
                ${rm === RelationshipMode.STRATEGIC ? 'border-brand-violet/20 text-brand-violet/80 bg-brand-violet/5' : ''}
                ${rm === RelationshipMode.REFOCUS ? 'border-amber-200/50 text-amber-600 bg-amber-50/50' : ''}
                ${(![RelationshipMode.OVERWHELM_RECOVERY, RelationshipMode.MOMENTUM, RelationshipMode.STRATEGIC, RelationshipMode.REFOCUS].includes(rm)) ? 'border-slate-200/50 text-slate-500 bg-slate-50/50' : ''}
              `}>
                <Sparkles className="w-3 h-3" />
                {isHi ? rm : rm.replace('_', ' ')}
              </span>
            </motion.div>
          );
        })()}
        
        {/* Longitudinal Memory Cues — Goal Stored */}
        {(message.metadata?.intent as ExtractedIntent)?.newGoals && ((message.metadata?.intent as ExtractedIntent).newGoals as string[]).length > 0 && !isUser && false && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-2 mb-3 ml-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-brand-violet/10 border border-brand-violet/20 text-brand-violet text-[10px] uppercase font-bold tracking-wider shadow-sm">
              <Activity className="w-3.5 h-3.5" />
              {isHi ? 'लक्ष्य सहेजा गया' : 'Goal Stored'}
            </span>
          </motion.div>
        )}

        {/* Longitudinal Memory Cues — Blocker Tracked */}
        {(message.metadata?.intent as ExtractedIntent)?.newBlockers && ((message.metadata?.intent as ExtractedIntent).newBlockers as string[]).length > 0 && !isUser && false && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="flex flex-wrap gap-2 mb-3 ml-1"
          >
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-600 text-[10px] uppercase font-bold tracking-wider shadow-sm">
              <Activity className="w-3.5 h-3.5" />
              {isHi ? 'बाधा ट्रैक की गई' : 'Blocker Tracked'}
            </span>
          </motion.div>
        )}
        
        {message.isScanning ? (
          <div className="flex flex-col gap-2">
             <div className="bg-muted/50 border border-brand-indigo/30 px-4 py-3 rounded-2xl rounded-br-sm inline-flex items-center gap-2 text-sm font-medium">
               <FileText className="w-4 h-4 text-brand-indigo" />
               <span>{content}</span>
             </div>
             <AnalysisProgress 
                status={message.scanProgressHi && language === 'hi' ? message.scanProgressHi : (message.scanProgress || 'Analyzing...')} 
                language={language} 
             />
          </div>
        ) : (
          <div className={`px-5 py-4 leading-relaxed shadow-sm transition-all duration-300 ${
            isPresentationLayout 
              ? 'text-lg md:text-xl px-7 py-5 font-medium border-[1.5px] border-brand-indigo/30' 
              : 'text-base'
          } ${
            isUser 
              ? 'bg-primary text-primary-foreground rounded-2xl rounded-br-sm' 
              : 'bg-muted/50 border border-border/50 text-foreground rounded-2xl rounded-bl-sm glass-card'
          }`}>
            {content.split('\n').map((line, i) => (
              <span key={i}>
                {line}
                <br />
              </span>
            ))}
          </div>
        )}

        {/* Embedded Extraction Card */}
        {message.extractedData && !message.isScanning && (
           <ExtractionCard data={message.extractedData} language={language} isPresentationLayout={isPresentationLayout} />
        )}

        {/* Embedded Education Opportunities */}
        {message.educationOpportunities && message.educationOpportunities.length > 0 && (
          <div className="mt-4 space-y-3 w-full">
            {message.educationOpportunities.map(opp => (
              <EducationCard 
                key={opp.id} 
                opportunity={opp} 
                isHi={isHi} 
              />
            ))}
          </div>
        )}

        {/* Embedded Schemes */}
        {message.schemes && message.schemes.length > 0 && (
          <div className={`mt-4 w-full flex flex-col transition-all duration-300 ${isPresentationLayout ? 'gap-5 mt-6' : 'gap-3'}`}>
            {message.schemes.map(scheme => (
              <SchemeCard 
                key={scheme.id} 
                scheme={scheme} 
                language={language} 
                isPresentationLayout={isPresentationLayout}
              />
            ))}
          </div>
        )}
      </div>
    </motion.div>
  );
}
