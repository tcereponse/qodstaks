import { NextRequest, NextResponse } from 'next/server'
import { get } from '@vercel/edge-config'
import { z } from 'zod'

export const runtime = 'edge'

const MessageSchema = z.object({
  content: z.string().min(1),
  conversationId: z.string().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = MessageSchema.safeParse(body)
    
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Invalid message format' },
        { status: 400 }
      )
    }

    // Check feature flag
    const aiEnabled = await get('aiEnabled')
    if (!aiEnabled) {
      return NextResponse.json(
        { error: 'AI service temporarily unavailable' },
        { status: 503 }
      )
    }

    // TODO: Route to Transmission service
    // Simulate AI response
    const aiResponse = {
      content: `AI Response to: ${parsed.data.content}`,
      conversationId: parsed.data.conversationId || 'new-conv',
      timestamp: new Date().toISOString(),
    }

    return NextResponse.json(aiResponse, { status: 200 })
  } catch (error) {
    console.error('Chat API error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}