const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api/v1"
const TIGER_URL = process.env.NEXT_PUBLIC_TIGER_URL || "/tiger"

async function fetchAPI(path: string, options: RequestInit = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  })
  return res.json()
}

async function fetchTiger(path: string, options: RequestInit = {}) {
  const res = await fetch(`${TIGER_URL}${path}`, {
    headers: { "Content-Type": "application/json", ...options.headers },
    ...options,
  })
  return res.json()
}

export const api = {
  projects: {
    list: (params?: string) => fetchAPI(`/projects${params ? `?${params}` : ""}`),
    get: (id: string) => fetchAPI(`/projects/${id}`),
    create: (data: any) => fetchAPI("/projects", { method: "POST", body: JSON.stringify(data) }),
    update: (id: string, data: any) => fetchAPI(`/projects/${id}`, { method: "PUT", body: JSON.stringify(data) }),
    delete: (id: string) => fetchAPI(`/projects/${id}`, { method: "DELETE" }),
  },
  skills: {
    list: () => fetchAPI("/skills"),
    create: (data: any) => fetchAPI("/skills", { method: "POST", body: JSON.stringify(data) }),
  },
  sops: {
    list: () => fetchAPI("/sops"),
    get: (id: string) => fetchAPI(`/sops/${id}`),
    create: (data: any) => fetchAPI("/sops", { method: "POST", body: JSON.stringify(data) }),
    execute: (id: string, vars?: any) => fetchAPI(`/sops/${id}/execute`, { method: "POST", body: JSON.stringify({ variables: vars }) }),
  },
  agents: {
    list: () => fetchTiger("/agents"),
    register: (data: any) => fetchTiger("/agents/register", { method: "POST", body: JSON.stringify(data) }),
  },
  tasks: {
    list: () => fetchTiger("/tasks"),
    create: (data: any) => fetchTiger("/tasks", { method: "POST", body: JSON.stringify(data) }),
  },
  health: {
    forge: () => fetchAPI("/health"),
    tiger: () => fetchTiger("/health"),
  },
}
