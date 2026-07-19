'use client';

import React, { useState, useEffect } from 'react';
import { ChatInterface } from './components/chat-interface';
import { Bubble } from './components/bubble';
import { WidgetConfig } from './types';

export function createChatWidget(config: WidgetConfig) {
  const ChatWidget = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
      setIsLoaded(true);
      // Initialize context capture
    }, []);

    if (!isLoaded) return null;

    return (
      <>
        <Bubble onClick={() => setIsOpen(true)} config={config} />
        {isOpen && (
          <ChatInterface
            config={config}
            onClose={() => setIsOpen(false)}
          />
        )}
      </>
    );
  };

  return ChatWidget;
}