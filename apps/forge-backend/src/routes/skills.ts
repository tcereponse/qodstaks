import { Hono } from "hono"
import { supabase } from "../lib/supabase"

export const skillRoutes = new Hono()

skillRoutes.get("/", async (c) => {
  const category = c.req.query("category")
  let query = supabase.from("skills").select("*", { count: "exact" })
  if (category) query = query.eq("category", category)
  const { data, error, count } = await query.order("name")
  if (error) return c.json({ error: error.message }, 500)
  return c.json({ data, count })
})

skillRoutes.get("/:id", async (c) => {
  const { data, error } = await supabase.from("skills").select("*").eq("id", c.req.param("id")).single()
  if (error) return c.json({ error: "Skill non trouve" }, 404)
  return c.json({ data })
})

skillRoutes.post("/", async (c) => {
  const body = await c.req.json()
  const { data, error } = await supabase.from("skills").insert(body).select().single()
  if (error) return c.json({ error: error.message }, 400)
  return c.json({ data }, 201)
})

skillRoutes.delete("/:id", async (c) => {
  const { error } = await supabase.from("skills").delete().eq("id", c.req.param("id"))
  if (error) return c.json({ error: error.message }, 400)
  return c.json({ message: "Skill supprime" })
})
