import { z } from 'zod'

export const MessageSchema = z.object({
  id: z.string(),
  content: z.string(),
  role: z.enum(['user', 'ai', 'human_agent', 'system']),
  timestamp: z.string().datetime(),
  conversationId: z.string(),
  metadata: z.record(z.any()).optional(),
})

export const ConversationSchema = z.object({
  id: z.string(),
  status: z.enum(['active', 'resolved', 'pending_human', 'archived']),
  createdAt: z.string().datetime(),
  updatedAt: z.string().datetime(),
  metadata: z.record(z.any()).optional(),
})