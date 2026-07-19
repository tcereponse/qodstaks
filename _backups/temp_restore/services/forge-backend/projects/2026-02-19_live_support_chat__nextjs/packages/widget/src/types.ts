export interface WidgetConfig {
  websiteId: string;
  apiUrl: string;
  appearance?: {
    primaryColor?: string;
    position?: 'bottom-right' | 'bottom-left';
  };
}

export interface Message {
  id: string;
  content: string;
  sender: 'user' | 'ai' | 'agent';
  timestamp: number;
  audioUrl?: string;
}

export interface ConversationContext {
  url: string;
  userAgent: string;
  screenshot?: string;
  events: string[];
}