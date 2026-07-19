import { Hono } from "hono"
import { supabase } from "../lib/supabase"

export const projectRoutes = new Hono()

projectRoutes.get("/", async (c) => {
  const search = c.req.query("search")
  const type = c.req.query("type")
  const status = c.req.query("status") || "active"
  const limit = Number(c.req.query("limit") || 50)
  const offset = Number(c.req.query("offset") || 0)

  let query = supabase.from("projects").select("*", { count: "exact" })

  if (search) query = query.ilike("name", `%${search}%`)
  if (type) query = query.eq("type", type)
  if (status) query = query.eq("status", status)

  const { data, error, count } = await query.range(offset, offset + limit - 1).order("created_at", { ascending: false })

  if (error) return c.json({ error: error.message }, 500)
  return c.json({ data, count })
})

projectRoutes.get("/:id", async (c) => {
  const { data, error } = await supabase.from("projects").select("*").eq("id", c.req.param("id")).single()
  if (error) return c.json({ error: "Projet non trouve" }, 404)
  return c.json({ data })
})

projectRoutes.post("/", async (c) => {
  const body = await c.req.json()
  const { data, error } = await supabase.from("projects").insert(body).select().single()
  if (error) return c.json({ error: error.message }, 400)
  return c.json({ data, message: "Projet cree" }, 201)
})

projectRoutes.put("/:id", async (c) => {
  const body = await c.req.json()
  const { data, error } = await supabase.from("projects").update({ ...body, updated_at: new Date().toISOString() }).eq("id", c.req.param("id")).select().single()
  if (error) return c.json({ error: error.message }, 400)
  return c.json({ data })
})

projectRoutes.delete("/:id", async (c) => {
  const { error } = await supabase.from("projects").delete().eq("id", c.req.param("id"))
  if (error) return c.json({ error: error.message }, 400)
  return c.json({ message: "Projet supprime" })
})
