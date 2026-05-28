"use client";

import React, { useState, useEffect } from 'react';
import ChatWindow from '@/components/assistant/chat-window';
import ChatInput from '@/components/assistant/chat-input';
import VoiceOrb from '@/components/assistant/voice-orb';
import DemoController from '@/components/assistant/demo-controller';
import { useChatContext } from '@/context/chat-context';
import { AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/use-auth';
import { useRouter } from 'next/navigation';

export default function AssistantPage() {
  const { isAuthenticated, loading, openLoginRequired } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push("/");
      // Short delay to allow navigation to resolve, then show gating prompt
      setTimeout(() => {
        openLoginRequired();
      }, 150);
    }
  }, [loading, isAuthenticated, router, openLoginRequired]);

  const {
    messages,
    isTyping,
    language,
    isListening,
    isDemoMode,
    setIsDemoMode,
    demoStep,
    nextDemoStep,
    resetDemo,
    progressState,
    isPresentationLayout,
    setIsPresentationLayout,
    messagesEndRef,
    handleSendMessage,
    handleFileUpload,
    startListening,
  } = useChatContext();

  const [showVoiceOrb, setShowVoiceOrb] = useState(false);

  const handleVoiceClick = () => {
    setShowVoiceOrb(true);
    startListening();
  };

  const handleStopVoice = () => {
    setShowVoiceOrb(false);
  };

  React.useEffect(() => {
    if (showVoiceOrb && !isListening && isTyping) {
      setShowVoiceOrb(false);
    }
  }, [isListening, isTyping, showVoiceOrb]);

  if (loading || !isAuthenticated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-[#0d0c15]">
        <div className="relative flex flex-col items-center">
          <div className="w-16 h-16 rounded-full border border-white/5 flex items-center justify-center bg-black/20 mb-4">
            <div className="w-8 h-8 rounded-full bg-brand-cyan/25 animate-ping" />
          </div>
          <p className="text-xs text-muted-foreground animate-pulse font-medium">Initializing Saathi Session...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex flex-col h-full relative bg-grid-white/[0.02] transition-all duration-500 ${isPresentationLayout ? 'presentation-mode px-4 md:px-12' : ''}`}>
      
      {/* Background Glows */}
      <div className="absolute top-0 left-0 w-full h-96 bg-brand-indigo/10 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-full h-96 bg-brand-cyan/10 blur-[100px] pointer-events-none" />

      {/* Main Chat Area */}
      <ChatWindow 
        messages={messages}
        isTyping={isTyping}
        progressState={progressState}
        language={language}
        messagesEndRef={messagesEndRef}
        onSelectPrompt={handleSendMessage}
        isPresentationLayout={isPresentationLayout}
      />

      {/* Input Area */}
      <div className="p-4 md:p-6 pb-6 md:pb-8 bg-gradient-to-t from-background via-background to-transparent z-10 w-full">
        <ChatInput 
          language={language}
          onSend={handleSendMessage}
          onVoiceClick={handleVoiceClick}
          onFileUpload={handleFileUpload}
          disabled={isTyping || showVoiceOrb}
        />
      </div>

      {/* Cinematic Voice Overlay */}
      <AnimatePresence>
        {showVoiceOrb && (
          <VoiceOrb 
            isListening={true} 
            onStop={handleStopVoice} 
            language={language} 
          />
        )}
      </AnimatePresence>

      <DemoController
        demoStep={demoStep}
        isDemoMode={isDemoMode}
        setIsDemoMode={setIsDemoMode}
        nextDemoStep={nextDemoStep}
        resetDemo={resetDemo}
        isPresentationLayout={isPresentationLayout}
        setIsPresentationLayout={setIsPresentationLayout}
      />
    </div>
  );
}
