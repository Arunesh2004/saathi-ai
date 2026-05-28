"use client";

import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, MessageSquare, X, Settings, Accessibility } from 'lucide-react';
import { useChatContext } from '@/context/chat-context';
import LanguageToggle from './language-toggle';
import { mockScenarios } from '@/lib/mock-data/chat';

interface SidebarProps {
  onClose?: () => void;
}

export default function Sidebar({ onClose }: SidebarProps) {
  const { 
    language, 
    toggleLanguage, 
    setMessages,
    resetDemo
  } = useChatContext();

  return (
    <div className="flex flex-col h-full overflow-hidden text-sidebar-foreground">
      {/* Header */}
      <div className="p-4 flex items-center justify-between">
        <div className="font-bold text-xl bg-clip-text text-transparent bg-gradient-to-r from-brand-indigo to-brand-violet">
          Saathi AI
        </div>
        {onClose && (
          <Button variant="ghost" size="icon" onClick={onClose} className="md:hidden text-muted-foreground hover:text-foreground">
            <X className="w-5 h-5" />
          </Button>
        )}
      </div>

      {/* New Chat Button */}
      <div className="px-4 pb-4">
        <Button 
          className="w-full justify-start gap-2 bg-primary/10 hover:bg-primary/20 text-primary border border-primary/20 shadow-none"
          size="lg"
          onClick={() => {
            resetDemo();
            onClose?.();
          }}
        >
          <Plus className="w-5 h-5" />
          {language === 'en' ? 'New Conversation' : 'नई बातचीत'}
        </Button>
      </div>

      {/* History */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1">
        <div className="px-2 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          {language === 'en' ? 'Recent Queries' : 'हाल के प्रश्न'}
        </div>
        
        {mockScenarios.map((scenario) => (
          <button
            key={scenario.id}
            onClick={() => {
              setMessages(scenario.messages);
              onClose?.();
            }}
            className="w-full flex items-center gap-3 px-3 py-3 text-sm text-left text-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground rounded-lg transition-colors group focus-visible:ring-2 focus-visible:ring-brand-cyan focus-visible:outline-none"
          >
            <MessageSquare className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
            <span className="truncate">
              {language === 'en' ? scenario.title : scenario.titleHi}
            </span>
          </button>
        ))}
      </div>

      {/* Footer Controls */}
      <div className="p-4 border-t border-sidebar-border mt-auto space-y-4 bg-sidebar">
        
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground px-1">
            {language === 'en' ? 'Language / भाषा' : 'Language / भाषा'}
          </div>
          <LanguageToggle language={language} onToggle={toggleLanguage} />
        </div>

        <div className="flex gap-2">
          <Button variant="ghost" size="icon" className="w-full text-muted-foreground hover:text-foreground">
            <Accessibility className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="icon" className="w-full text-muted-foreground hover:text-foreground">
            <Settings className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
