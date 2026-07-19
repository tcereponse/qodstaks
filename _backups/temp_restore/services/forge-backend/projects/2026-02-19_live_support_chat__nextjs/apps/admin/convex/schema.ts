import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

export default defineSchema({
  conversations: defineTable({
    websiteId: v.string(),
    userId: v.string(),
    status: v.union(
      v.literal('active'),
      v.literal('waiting'),
      v.literal('resolved'),
      v.literal('archived')
    ),
    context: v.object({
      url: v.string(),
      userAgent: v.string(),
      screenshot: v.optional(v.string()),
      events: v.array(v.string()),
    }),
    metadata: v.object({
      createdAt: v.number(),
      updatedAt: v.number(),
      lastMessageAt: v.number(),
    }),
  }),
  messages: defineTable({
    conversationId: v.id('conversations'),
    senderType: v.union(
      v.literal('user'),
      v.literal('ai'),
      v.literal('agent')
    ),
    content: v.string(),
    audioUrl: v.optional(v.string()),
    metadata: v.object({
      timestamp: v.number(),
      isTrainingData: v.boolean(),
    }),
  }),
  websites: defineTable({
    name: v.string(),
    domain: v.string(),
    ownerId: v.string(),
    config: v.object({
      aiEnabled: v.boolean(),
      humanFallback: v.boolean(),
      appearance: v.object({
        primaryColor: v.string(),
        position: v.string(),
      }),
    }),
  }),
  trainingData: defineTable({
    websiteId: v.string(),
    question: v.string(),
    answer: v.string(),
    sourceConversationId: v.id('conversations'),
    metadata: v.object({
      createdAt: v.number(),
      usedCount: v.number(),
    }),
  }),
});