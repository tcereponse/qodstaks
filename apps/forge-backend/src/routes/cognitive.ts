import { Hono } from "hono"
// @ts-ignore
const CognitiveService = require("../cognitiveService")

export const cognitiveRoutes = new Hono()

cognitiveRoutes.get("/insights", async (c) => {
    const projectPath = c.req.query("projectPath")
    if (!projectPath) return c.json({ error: "projectPath requis" }, 400)

    const results = await CognitiveService.runHeartbeat(projectPath)
    return c.json(results)
})

cognitiveRoutes.post("/update-memory", async (c) => {
    const { projectPath, entry } = await c.req.json()
    if (!projectPath || !entry) return c.json({ error: "Paramètres manquants" }, 400)

    const result = await CognitiveService.updateMemory(projectPath, entry)
    return c.json(result)
})
