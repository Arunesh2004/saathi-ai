import React from 'react';
import type { Metadata } from 'next';
import AssistantLayoutWrapper from '@/components/assistant/assistant-layout';
import { ChatProvider } from '@/context/chat-context';

export const metadata: Metadata = {
  title: 'Saathi AI - Assistant',
  description: 'Your personal AI companion for Bharat.',
};

export default function AssistantLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-background">
      <ChatProvider>
        <AssistantLayoutWrapper>
          {children}
        </AssistantLayoutWrapper>
      </ChatProvider>
    </div>
  );
}
