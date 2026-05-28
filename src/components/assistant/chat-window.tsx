"use client";

import React, { RefObject } from 'react';
import { ChatMessage } from '@/types/chat';
import ChatMessageItem from './chat-message';
import TypingIndicator from './typing-indicator';
import PromptSuggestions from './prompt-suggestions';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface ChatWindowProps {
  messages: ChatMessage[];
  isTyping: boolean;
  progressState?: string;
  language: 'en' | 'hi';
  messagesEndRef: RefObject<HTMLDivElement | null>;
  onSelectPrompt: (text: string) => void;
  isPresentationLayout?: boolean;
}

export default function ChatWindow({ 
  messages, 
  isTyping,
  progressState, 
  language, 
  messagesEndRef,
  onSelectPrompt,
  isPresentationLayout = false
}: ChatWindowProps) {
  
  const isHi = language === 'hi';

  return (
    <div className={`flex-1 overflow-y-auto px-4 py-8 md:px-12 lg:px-24 xl:px-40 max-w-6xl mx-auto w-full transition-all duration-300 ${isPresentationLayout ? 'max-w-7xl pt-12 pb-24 scale-102' : ''}`}>
      {messages.length === 0 ? (
        <div className="h-full flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="mb-8 relative"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-brand-indigo via-brand-violet to-brand-cyan rounded-3xl flex items-center justify-center shadow-2xl mx-auto mb-6 relative z-10">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            {/* Background ambient glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-32 h-32 bg-brand-indigo/30 blur-3xl rounded-full z-0 pointer-events-none" />
            
            <h2 className="text-3xl md:text-4xl font-bold mb-3 bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
              {isHi ? 'नमस्ते, मैं Saathi AI हूँ' : 'Namaste, I am Saathi AI'}
            </h2>
            <p className="text-muted-foreground text-lg">
              {isHi 
                ? 'मैं आज आपकी कैसे सहायता कर सकता हूँ?' 
                : 'How can I assist you today?'}
            </p>
          </motion.div>

          <PromptSuggestions language={language} onSelect={onSelectPrompt} />
        </div>
      ) : (
        <div className="w-full pb-20">
          {messages.map((msg) => (
            <ChatMessageItem 
              key={msg.id} 
              message={msg} 
              language={language} 
              isPresentationLayout={isPresentationLayout}
            />
          ))}
          {isTyping && <TypingIndicator progressState={progressState} />}
          
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
}
