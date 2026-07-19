import { z } from "zod"

export const ProjectSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional().default(""),
  type: z.enum(["web", "mobile", "api", "cli", "library"]),
  stack: z.array(z.string()).optional().default([]),
  status: z.enum(["active", "archived", "draft"]).optional().default("active"),
})

export const SkillSchema = z.object({
  name: z.string().min(1).max(200),
  category: z.string().min(1),
  description: z.string().optional().default(""),
  level: z.enum(["beginner", "intermediate", "advanced", "expert"]).optional().default("beginner"),
  tags: z.array(z.string()).optional().default([]),
  config: z.record(z.any()).optional().default({}),
})

export const SOPSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().optional().default(""),
  version: z.string().optional().default("1.0.0"),
  tags: z.array(z.string()).optional().default([]),
})

export const TaskSchema = z.object({
  title: z.string().min(1).max(300),
  description: z.string().optional().default(""),
  priority: z.enum(["low", "medium", "high", "critical"]).optional().default("medium"),
  assignedTo: z.string().uuid().optional(),
})

export type ProjectInput = z.infer<typeof ProjectSchema>
export type SkillInput = z.infer<typeof SkillSchema>
export type SOPInput = z.infer<typeof SOPSchema>
export type TaskInput = z.infer<typeof TaskSchema>
