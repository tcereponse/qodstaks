import express from 'express'
import helmet from 'helmet'
import { RateLimiterMemory } from 'rate-limiter-flexible'
import { z } from 'zod'

const app = express()
const port = process.env.PORT || 3001

app.use(helmet())
app.use(express.json())

const rateLimiter = new RateLimiterMemory({
  points: 100, // 100 requests
  duration: 60, // per 60 seconds
})

const authMiddleware = (req: express.Request, res: express.Response, next: express.NextFunction) => {
  const apiKey = req.headers['x-api-key']
  if (!apiKey || apiKey !== process.env.API_KEY) {
    res.status(401).json({ error: 'Unauthorized' })
    return
  }
  next()
}

const MessageSchema = z.object({
  content: z.string().min(1).max(5000),
  conversationId: z.string().optional(),
  metadata: z.record(z.any()).optional(),
})

app.post('/api/v1/chat', authMiddleware, async (req, res) => {
  try {
    await rateLimiter.consume(req.ip || 'unknown')
    
    const parsed = MessageSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid message format', details: parsed.error.format() })
      return
    }

    // TODO: Route to Transmission service
    res.json({
      success: true,
      messageId: `msg_${Date.now()}`,
      routedTo: 'transmission',
    })
  } catch (rateLimitError) {
    res.status(429).json({ error: 'Too many requests' })
  } catch (error) {
    console.error('Gateway error:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date().toISOString() })
})

app.listen(port, () => {
  console.log(`Gateway service running on port ${port}`)
})