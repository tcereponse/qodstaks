import { Hono } from "hono"
import { supabase } from "../lib/supabase"

export const sopExecutionRoutes = new Hono()

sopExecutionRoutes.post("/:id/execute", async (c) => {
  const sopId = c.req.param("id")
  const body = await c.req.json().catch(() => ({}))
  const variables = body.variables ?? {}
  const dryRun = body.dryRun ?? false

  const { data: sopData, error } = await supabase.from("sops").select("*, sop_steps(*)").eq("id", sopId).single()
  if (error || !sopData) return c.json({ error: "SOP non trouvee" }, 404)

  const { data: execution, error: execError } = await supabase
    .from("sop_executions")
    .insert({ sop_id: sopId, status: "running", variables, dry_run: dryRun, started_at: new Date().toISOString() })
    .select().single()

  if (execError) return c.json({ error: execError.message }, 500)

  // Simulate execution
  const stepResults = (sopData.sop_steps || []).map((step: any) => ({
    stepId: step.id, name: step.name, status: dryRun ? "dry-run" : "completed", duration: Math.floor(Math.random() * 1000)
  }))

  const totalDuration = stepResults.reduce((sum: number, s: any) => sum + s.duration, 0)

  await supabase.from("sop_executions").update({
    status: "completed", completed_at: new Date().toISOString(), total_duration: totalDuration,
    result: { steps: stepResults, variables }
  }).eq("id", execution.id)

  return c.json({ executionId: execution.id, sopId, status: "completed", totalDuration, dryRun, steps: stepResults })
})

sopExecutionRoutes.get("/:id/executions", async (c) => {
  const { data, error } = await supabase.from("sop_executions")
    .select("*").eq("sop_id", c.req.param("id")).order("started_at", { ascending: false }).limit(20)
  if (error) return c.json({ error: error.message }, 500)
  return c.json({ data, count: data.length })
})
