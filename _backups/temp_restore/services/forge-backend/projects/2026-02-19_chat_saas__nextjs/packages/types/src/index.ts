export interface Message {
  id: string
  content: string
  role: 'user' | 'ai' | 'human_agent' | 'system'
  timestamp: string
  conversationId: string
  metadata?: Record<string, any>
}

export interface Conversation {
  id: string
  status: 'active' | 'resolved' | 'pending_human' | 'archived'
  createdAt: string
  updatedAt: string
  metadata?: Record<string, any>
}

export interface UserSession {
  id: string
  websiteId: string
  currentUrl: string
  userAgent: string
  ipAddress?: string
  metadata?: Record<string, any>
}

export interface AISettings {
  tone: 'professional' | 'friendly' | 'formal' | 'casual'
  responseRules: string[]
  contextWindow: number
  confidenceThreshold: number
}