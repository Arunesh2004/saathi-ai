"use client";

import React, { useState, useRef } from 'react';
import { Send, Mic, Paperclip } from 'lucide-react';
import { Button } from '@/components/ui/button';
import UploadZone from './upload-zone';

interface ChatInputProps {
  onSend: (text: string) => void;
  onVoiceClick: () => void;
  onFileUpload: (file: File) => void;
  language: 'en' | 'hi';
  disabled?: boolean;
}

export default function ChatInput({ 
  onSend, 
  onVoiceClick, 
  onFileUpload, 
  language,
  disabled 
}: ChatInputProps) {
  const [text, setText] = useState('');
  const [showUpload, setShowUpload] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  
  const isHi = language === 'hi';

  const handleSend = () => {
    if (text.trim() && !disabled) {
      onSend(text);
      setText('');
      // Reset height
      if (inputRef.current) {
        inputRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Auto-resize textarea
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (inputRef.current) {
      inputRef.current.style.height = 'auto';
      inputRef.current.style.height = `${Math.min(inputRef.current.scrollHeight, 120)}px`;
    }
  };

  return (
    <div className="relative w-full max-w-3xl mx-auto">
      
      {showUpload && (
        <UploadZone 
          language={language}
          onClose={() => setShowUpload(false)}
          onUpload={onFileUpload}
        />
      )}

      <div className="relative flex items-end gap-2 bg-sidebar/80 backdrop-blur-xl border border-border/50 rounded-3xl p-2 shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
        
        {/* Upload Button */}
        <Button 
          variant="ghost" 
          size="icon" 
          className="shrink-0 rounded-full h-10 w-10 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors"
          onClick={() => setShowUpload(!showUpload)}
          disabled={disabled}
        >
          <Paperclip className="w-5 h-5" />
        </Button>
        
        {/* Text Input */}
        <textarea
          ref={inputRef}
          value={text}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder={isHi ? "अपना प्रश्न यहाँ टाइप करें..." : "Message Saathi AI..."}
          className="flex-1 max-h-[120px] min-h-[24px] py-2.5 bg-transparent border-0 focus:ring-0 resize-none text-foreground text-[15px] placeholder:text-muted-foreground/60 leading-relaxed disabled:opacity-50"
          rows={1}
        />

        {/* Actions (Voice or Send) */}
        <div className="shrink-0 flex items-center h-10">
          {text.trim() ? (
            <Button 
              size="icon" 
              className="rounded-full h-10 w-10 bg-primary hover:bg-primary/90 text-primary-foreground shadow-sm transition-all"
              onClick={handleSend}
              disabled={disabled}
            >
              <Send className="w-4 h-4 ml-0.5" />
            </Button>
          ) : (
            <Button 
              size="icon" 
              variant="secondary"
              className="rounded-full h-10 w-10 bg-muted/80 hover:bg-muted text-foreground transition-all hover:text-brand-indigo group"
              onClick={onVoiceClick}
              disabled={disabled}
            >
              <Mic className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </Button>
          )}
        </div>
      </div>
      
      <div className="text-center mt-3">
        <p className="text-[11px] text-muted-foreground/60">
          {isHi 
            ? 'Saathi AI गलतियाँ कर सकता है। महत्वपूर्ण जानकारी को सत्यापित करें।' 
            : 'Saathi AI can make mistakes. Consider verifying important information.'}
        </p>
      </div>
    </div>
  );
}
