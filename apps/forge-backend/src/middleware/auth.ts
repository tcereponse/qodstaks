import type { Context, Next } from "hono"

export interface AuthUser {
  id: string
  email: string
  role: string
  metadata: Record<string, any>
}

export async function authMiddleware(c: Context, next: Next) {
  if (process.env.SKIP_AUTH === "true") {
    c.set("user", { id: "dev-user-001", email: "dev@qodstaks.local", role: "admin", metadata: {} } as AuthUser)
    return next()
  }

  const authHeader = c.req.header("Authorization")
  if (!authHeader) {
    return c.json({ error: "Non authentifie", message: "Header Authorization manquant" }, 401)
  }

  // En production, valider le JWT Supabase ici
  c.set("user", { id: "user-001", email: "user@qodstaks.dev", role: "authenticated", metadata: {} } as AuthUser)
  return next()
}
