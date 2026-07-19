import { Hono, Context } from 'hono'
import { AIOrchestrator } from '../services/ai-orchestrator'

const chatRoutes = new Hono()

// POST /api/v1/chat
chatRoutes.post('/', async (c: Context) => {
    try {
        const body = await c.req.json()
        const { message, projectPath, context } = body

        if (!message) {
            return c.json({ error: 'Message is required' }, 400)
        }

        const reply = await AIOrchestrator.solveChat(message, projectPath, context)
        return c.json(reply)
    } catch (err: any) {
        console.error('[CHAT_ROUTE] Error:', err.message)
        return c.json({ error: 'Internal Server Error', message: err.message }, 500)
    }
})

export { chatRoutes }
