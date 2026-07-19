console.log("🟢 [DEBUG] Starting Forge Backend index.ts...");
import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { logger } from "hono/logger"
import { cors } from "hono/cors"
console.log("🟠 [DEBUG] Importing routes...");
import { projectRoutes } from "./routes/projects"
import { skillRoutes } from "./routes/skills"
import { sopRoutes } from "./routes/sops"
import { sopExecutionRoutes } from "./routes/sop-execution"
import { docsRoutes } from "./routes/docs"
import { forgeRoutes } from "./routes/forge"
import { chatRoutes } from "./routes/chat"
import { systemRoutes } from "./routes/system"
import { cognitiveRoutes } from "./routes/cognitive"
let legacyRoutes: any;
try {
  console.log("🟡 [DEBUG] Attempting to import legacyRoutes...");
  const legacyModule = require("./routes/legacy");
  legacyRoutes = legacyModule.legacyRoutes;
  console.log("✅ [DEBUG] legacyRoutes imported successfully.");
} catch (e: any) {
  console.error("❌ [DEBUG] Failed to import legacyRoutes:", e.message);
  const fs = require('fs');
  const path = require('path');
  fs.appendFileSync(path.join(process.cwd(), 'startup_crash.log'), `\n--- IMPORT ERROR ${new Date().toISOString()} ---\n${e.stack}\n`);
}
import { autonomyRoutes } from "./routes/autonomy"
import { streamSSE } from 'hono/streaming'

const app = new Hono({ strict: false })

// Broadcaster system for SSE (Centralized in index for stability)
const sseClients = new Set<any>()

export const broadcastLog = async (text: string) => {
  const data = JSON.stringify({ text, timestamp: new Date().toLocaleTimeString() })
  // Small delay to prevent flooding the client's event loop
  await new Promise(resolve => setTimeout(resolve, 5));
  sseClients.forEach(client => {
    try {
      client.writeSSE({ data })
    } catch (e) {
      sseClients.delete(client)
    }
  })
}

// Intercept console.log & console.error to stream (Centralized with recursion guard)
let isBroadcasting = false
const originalLog = console.log
const originalError = console.error

const interceptor = (originalFn: any, label: string) => (...args: any[]) => {
  try {
    originalFn.apply(console, args)
    if (isBroadcasting) return

    const text = args.map(a => {
      try {
        if (a instanceof Error) return `${a.message} ${a.stack}`
        return typeof a === 'object' ? JSON.stringify(a) : String(a)
      } catch (e) {
        return String(a)
      }
    }).join(' ')

    if (shouldStreamLog(text) || label === 'ERROR') {
      isBroadcasting = true
      // Execute broadcast in next tick to avoid blocking the main thread or causing recursion
      setTimeout(() => {
        try {
          broadcastLog(`${label === 'ERROR' ? '❌ ' : ''}${text}`)
        } catch (e) {
          // silent failure for broadcasting
        } finally {
          isBroadcasting = false
        }
      }, 0)
    }
  } catch (err) {
    originalFn.apply(console, ["🐯 [LOG-INTERCEPTOR-CRITICAL]:", err])
  }
}

console.log = interceptor(originalLog, 'LOG')
console.error = interceptor(originalError, 'ERROR')

function shouldStreamLog(text: string): boolean {
  const includePatterns = [
    '[tiger', '[build', '[forge', '[nuclear', 'wave', 'phase', 'generating', 'written', 'forged', 'fail', 'error', 'timeout',
    // Phase 3 autonomy patterns
    '[shell]', '[phase3]', '[healed]', '[live]', '[autonomy]', 'pnpm install', 'pnpm dev', 'tiger healing', 'localhost'
  ]
  return includePatterns.some(p => text.toLowerCase().includes(p))
}

// Middleware
app.use("*", logger())
app.use("*", cors({
  origin: (origin, c) => {
    // Return specific origin or fallback to a default dev origin (never '*')
    if (!origin) return "http://localhost:3001"
    if (origin.includes("localhost") || origin.includes("127.0.0.1")) return origin
    return "http://localhost:3001"
  },
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept', 'X-Project-Path'],
  credentials: true,
}))

// Global OPTIONS handler for Preflight
app.options("*", (c) => c.body(null, 204))

// Health Check
app.get("/api/health", (c) => {
  return c.json({
    status: "ok",
    service: "forge-backend-consolidated-v2",
    version: "1.2.0",
    timestamp: new Date().toISOString()
  })
})

// Consolidated API Mounting
const api = new Hono()

// Mount sub-routes both at root (for legacy/convenience) and under prefix
api.route("/projects", projectRoutes)
api.route("/skills", skillRoutes)
api.route("/sops", sopRoutes)
api.route("/sops-execution", sopExecutionRoutes)
api.route("/docs", docsRoutes)
api.route("/forge", forgeRoutes)
api.route("/chat", chatRoutes)
api.route("/cognitive", cognitiveRoutes)
api.route("/autonomy", autonomyRoutes)

// Routes system (scan, read-file, etc) must be at root for RetroView compatibility
api.route("/", systemRoutes)
api.route("/system", systemRoutes)

// Legacy glue (maps /api/generate etc directly)
api.route("/", legacyRoutes)

// Mount the unified API under /api and /api/v1 for compatibility
app.route("/api", api)
app.route("/api/v1", api)

// Simplified SSE handler (Direct in main app) - MOVED AFTER /api MOUNTING TO AVOID CONFLICTS
app.get("/api/build/events", async (c) => {
  return streamSSE(c, async (stream) => {
    // Force headers sending immediately
    await stream.writeSSE({ data: JSON.stringify({ text: '[SSE] Connection established', timestamp: new Date().toLocaleTimeString() }) })

    sseClients.add(stream)
    stream.onAbort(() => { sseClients.delete(stream) })

    // Heartbeat to keep connection alive
    while (true) {
      await stream.sleep(15000)
      try {
        await stream.writeSSE({ data: 'heartbeat' })
      } catch (e) {
        sseClients.delete(stream)
        break
      }
    }
  })
})

// Error Handling
app.notFound((c) => {
  console.log(`⚠️  [404] ${c.req.method} ${c.req.path}`)
  return c.json({ error: "Route non trouvée", path: c.req.path }, 404)
})

app.onError((err, c) => {
  console.error("🐯 [FORGE-ERROR-DETAIL]:", err)
  const message = err instanceof Error ? err.message : String(err)
  const stack = err instanceof Error ? err.stack : null

  // Persistence for deep diagnostic
  try {
    const logEntry = `[${new Date().toISOString()}] ${c.req.method} ${c.req.path} ERROR: ${message}\nSTACK: ${stack}\n\n`
    fs.appendFileSync(path.join(process.cwd(), 'debug_error.log'), logEntry)
  } catch (e) { /* silent fail */ }

  return c.json({ error: "Erreur interne", message, stack }, 500)
})

const port = Number(process.env.PORT) || 18791 // Default changed from 3001 to 18791 to avoid Forge UI conflicts
const startupMsg = `🚀 [FORGE-BACKEND] Unified Hono Server on http://0.0.0.0:${port}\n📂 [FORGE-BACKEND] CWD: ${process.cwd()}\n`
console.log(startupMsg)
try {
  fs.appendFileSync(path.join(process.cwd(), 'debug_error.log'), `\n--- STARTUP ${new Date().toISOString()} ---\n${startupMsg}\n`)
} catch (e) { }

serve({ fetch: app.fetch, port, hostname: '0.0.0.0' })

export default app
