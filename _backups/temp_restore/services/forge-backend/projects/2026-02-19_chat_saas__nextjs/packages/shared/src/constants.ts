export const AI_RESPONSE_TIMEOUT_MS = 100

export const CONVERSATION_STATUS = {
  ACTIVE: 'active',
  RESOLVED: 'resolved',
  PENDING_HUMAN: 'pending_human',
  ARCHIVED: 'archived',
} as const

export const MESSAGE_ROLE = {
  USER: 'user',
  AI: 'ai',
  HUMAN_AGENT: 'human_agent',
  SYSTEM: 'system',
} as const