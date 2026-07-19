import { Hono } from "hono"
import { supabase } from "../lib/supabase"

export const sopRoutes = new Hono()

sopRoutes.get("/", async (c) => {
  const { data, error, count } = await supabase.from("sops").select("*", { count: "exact" }).order("created_at", { ascending: false })
  if (error) return c.json({ error: error.message }, 500)
  return c.json({ data, count })
})

sopRoutes.get("/:id", async (c) => {
  const { data, error } = await supabase.from("sops").select("*, sop_steps(*)").eq("id", c.req.param("id")).single()
  if (error) return c.json({ error: "SOP non trouvee" }, 404)
  return c.json({ data })
})

sopRoutes.post("/", async (c) => {
  const body = await c.req.json()
  const { steps, ...sopData } = body
  const { data: sop, error } = await supabase.from("sops").insert(sopData).select().single()
  if (error) return c.json({ error: error.message }, 400)

  if (steps && steps.length > 0) {
    const stepsWithSopId = steps.map((s: any, i: number) => ({ ...s, sop_id: sop.id, step_order: i + 1 }))
    await supabase.from("sop_steps").insert(stepsWithSopId)
  }
  return c.json({ data: sop }, 201)
})

sopRoutes.delete("/:id", async (c) => {
  const { error } = await supabase.from("sops").delete().eq("id", c.req.param("id"))
  if (error) return c.json({ error: error.message }, 400)
  return c.json({ message: "SOP supprimee" })
})
