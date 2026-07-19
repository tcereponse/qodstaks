import { Hono } from "hono"

export const docsRoutes = new Hono()

docsRoutes.get("/openapi.json", (c) => {
  return c.json({
    openapi: "3.0.3",
    info: { title: "Qodstaks Forge API", version: "0.1.0", description: "API principale Qodstaks" },
    servers: [
      { url: "http://localhost:3001/api/v1", description: "Dev" }
    ],
    paths: {
      "/health": { get: { summary: "Health check", responses: { 200: { description: "OK" } } } },
      "/projects": { get: { summary: "List projects" }, post: { summary: "Create project" } },
      "/skills": { get: { summary: "List skills" }, post: { summary: "Create skill" } },
      "/sops": { get: { summary: "List SOPs" }, post: { summary: "Create SOP" } },
      "/sops/{id}/execute": { post: { summary: "Execute SOP" } }
    }
  })
})

docsRoutes.get("/", (c) => {
  return c.html(`<!DOCTYPE html><html><head><title>Qodstaks API Docs</title>
<link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css">
</head><body><div id="swagger-ui"></div>
<script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
<script>SwaggerUIBundle({ url: '/api/v1/docs/openapi.json', dom_id: '#swagger-ui' })</script>
</body></html>`)
})
