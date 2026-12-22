'use client';

import { useState, useEffect } from 'react';
import { ChatCircleDots } from '@phosphor-icons/react';

interface HeaderProps {
  onChatToggle: () => void;
  chatOpen: boolean;
}

export default function Header({ onChatToggle, chatOpen }: HeaderProps) {
  const [dateLabel, setDateLabel] = useState('');

  useEffect(() => {
    setDateLabel(
      new Date().toLocaleDateString('es-CO', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      })
    );
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border/60 bg-bg/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-screen-2xl items-center justify-between px-6">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
              <circle cx="14" cy="14" r="14" fill="#FF441F" />
              <text x="14" y="19" textAnchor="middle" fill="white" fontSize="13" fontWeight="700" fontFamily="system-ui">R</text>
            </svg>
            <span className="font-semibold tracking-tight text-text">Rappi</span>
          </div>
          <span className="text-border">|</span>
          <span className="text-sm text-muted-fg">Store Availability</span>
          <span className="ml-1 inline-flex items-center gap-1 rounded-full bg-rappi-dim px-2 py-0.5 text-[10px] font-medium text-rappi">
            <span className="h-1.5 w-1.5 rounded-full bg-rappi animate-pulse" />
            Live
          </span>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-3">
          {dateLabel && (
            <span className="hidden text-xs text-text-dim sm:block font-mono">{dateLabel}</span>
          )}
          <button
            onClick={onChatToggle}
            className={`flex items-center gap-2 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
              chatOpen
                ? 'border-rappi/40 bg-rappi-dim text-rappi'
                : 'border-border text-muted-fg hover:border-border-active hover:text-text'
            }`}
          >
            <ChatCircleDots size={16} weight={chatOpen ? 'fill' : 'regular'} />
            <span className="hidden sm:inline">AI Chat</span>
          </button>
        </div>
      </div>
    </header>
  );
}
