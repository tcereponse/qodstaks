import { createContext, useContext, ReactNode } from 'react';

interface InteractionEngine {
  openUrl: (url: string) => void;
  showNotification: (title: string, message: string) => void;
}

const InteractionContext = createContext<InteractionEngine | null>(null);

export function InteractionProvider({ children }: { children: ReactNode }) {
  const engine: InteractionEngine = {
    openUrl: (url: string) => {
      console.log(`Opening URL: ${url}`);
      window.open(url, '_blank', 'noopener,noreferrer');
    },
    showNotification: (title: string, message: string) => {
      console.log(`Notification: ${title} - ${message}`);
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(title, { body: message });
      }
    },
  };

  return (
    <InteractionContext.Provider value={engine}>
      {children}
    </InteractionContext.Provider>
  );
}

export function useInteraction() {
  const context = useContext(InteractionContext);
  if (!context) {
    throw new Error('useInteraction must be used within InteractionProvider');
  }
  return context;
}
