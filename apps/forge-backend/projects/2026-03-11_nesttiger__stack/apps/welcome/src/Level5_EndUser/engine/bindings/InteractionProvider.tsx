import React, { createContext, useContext, ReactNode } from 'react';

type InteractionAction = 'openUrl' | 'navigate' | 'showNotification';

interface InteractionContextType {
  openUrl: (url: string) => void;
  navigate: (path: string) => void;
  showNotification: (message: string) => void;
}

const InteractionContext = createContext<InteractionContextType | undefined>(undefined);

export const useInteraction = () => {
  const context = useContext(InteractionContext);
  if (!context) {
    throw new Error('useInteraction must be used within InteractionProvider');
  }
  return context;
};

interface InteractionProviderProps {
  children: ReactNode;
}

export const InteractionProvider: React.FC<InteractionProviderProps> = ({ children }) => {
  const openUrl = (url: string) => {
    if (url.startsWith('https://')) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      console.warn('Invalid URL scheme. Only HTTPS is allowed.');
    }
  };

  const navigate = (path: string) => {
    // In a real app, you'd use react-router's navigate
    window.location.href = path;
  };

  const showNotification = (message: string) => {
    // Simple browser notification (requires permission)
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Tiger Road Colore', { body: message });
    } else if ('Notification' in window && Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          new Notification('Tiger Road Colore', { body: message });
        }
      });
    }
    // Fallback to console
    console.log(`Notification: ${message}`);
  };

  const value: InteractionContextType = {
    openUrl,
    navigate,
    showNotification,
  };

  return (
    <InteractionContext.Provider value={value}>
      {children}
    </InteractionContext.Provider>
  );
};