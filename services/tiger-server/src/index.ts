import { serve } from "@hono/node-server"
import { Hono } from "hono"
import { logger } from "hono/logger"
import { cors } from "hono/cors"

const app = new Hono().basePath("/tiger")

app.use("*", logger())
app.use("*", cors())

// Agent registry
const agents = new Map<string, any>()
const tasks = new Map<string, any>()

app.get("/health", (c) => c.json({ status: "ok", service: "tiger-server", agents: agents.size, tasks: tasks.size, timestamp: new Date().toISOString() }))

// Agents
app.get("/agents", (c) => c.json({ data: Array.from(agents.values()), count: agents.size }))

app.post("/agents/register", async (c) => {
  const body = await c.req.json()
  const agent = { ...body, id: body.id || crypto.randomUUID(), status: "idle", lastHeartbeat: new Date().toISOString(), registeredAt: new Date().toISOString() }
  agents.set(agent.id, agent)
  return c.json({ data: agent, message: "Agent enregistre" }, 201)
})

app.post("/agents/:id/heartbeat", (c) => {
  const agent = agents.get(c.req.param("id"))
  if (!agent) return c.json({ error: "Agent non trouve" }, 404)
  agent.lastHeartbeat = new Date().toISOString()
  agent.status = "idle"
  return c.json({ data: agent })
})

app.delete("/agents/:id", (c) => {
  agents.delete(c.req.param("id"))
  return c.json({ message: "Agent supprime" })
})

// Tasks
app.get("/tasks", (c) => c.json({ data: Array.from(tasks.values()), count: tasks.size }))

app.post("/tasks", async (c) => {
  const body = await c.req.json()
  const task = { ...body, id: crypto.randomUUID(), status: "pending", created_at: new Date().toISOString() }
  tasks.set(task.id, task)

  // Auto-assign
  if (body.assignedTo) {
    const agent = agents.get(body.assignedTo)
    if (agent && agent.status === "idle") {
      agent.status = "busy"
      agent.currentTask = task.id
      task.status = "assigned"
    }
  }

  return c.json({ data: task }, 201)
})

app.put("/tasks/:id/complete", async (c) => {
  const task = tasks.get(c.req.param("id"))
  if (!task) return c.json({ error: "Task non trouvee" }, 404)
  const body = await c.req.json().catch(() => ({}))
  task.status = "completed"
  task.result = body.result
  task.completed_at = new Date().toISOString()

  // Free agent
  for (const agent of agents.values()) {
    if (agent.currentTask === task.id) {
      agent.status = "idle"
      agent.currentTask = null
    }
  }

  return c.json({ data: task })
})

app.notFound((c) => c.json({ error: "Route non trouvee" }, 404))

const port = Number(process.env.PORT) || 3002
console.log(`🐯 Tiger Server sur http://localhost:${port}/tiger`)
serve({ fetch: app.fetch, port })
