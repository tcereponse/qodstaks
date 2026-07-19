export interface Project {
  id: string
  name: string
  description: string
  type: "web" | "mobile" | "api" | "cli" | "library"
  stack: string[]
  status: "active" | "archived" | "draft"
  created_at: string
  updated_at: string
}

export interface Skill {
  id: string
  name: string
  category: string
  description: string
  level: "beginner" | "intermediate" | "advanced" | "expert"
  tags: string[]
  config: Record<string, any>
  created_at: string
}

export interface SOP {
  id: string
  name: string
  description: string
  version: string
  steps: SOPStep[]
  tags: string[]
  created_at: string
  updated_at: string
}

export interface SOPStep {
  id: string
  order: number
  name: string
  action: string
  type: string
  description: string
  automated: boolean
  config: Record<string, any>
  dependencies: string[]
  retryPolicy?: { maxRetries: number; delay: number; backoff: "fixed" | "exponential" }
  timeout?: number
  condition?: string
  rollback?: string
}

export interface Agent {
  id: string
  name: string
  type: "orchestrator" | "coder" | "reviewer" | "tester" | "deployer"
  status: "idle" | "busy" | "offline" | "error"
  capabilities: string[]
  currentTask?: string
  lastHeartbeat: string
  metadata: Record<string, any>
}

export interface Task {
  id: string
  title: string
  description: string
  status: "pending" | "assigned" | "running" | "completed" | "failed" | "cancelled"
  priority: "low" | "medium" | "high" | "critical"
  assignedTo?: string
  result?: any
  error?: string
  created_at: string
  completed_at?: string
}

export interface ApiResponse<T> {
  data: T
  count?: number
  error?: string
  message?: string
}
