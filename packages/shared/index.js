const { z } = require('zod');

/**
 * 🐯 QODSTAKS SHARED SCHEMAS
 * Centralisation des validations pour tout le monorepo.
 */

const MissionSchema = z.object({
    id: z.string().optional(),
    instruction: z.string().min(1),
    status: z.enum(['pending', 'running', 'success', 'error', 'chat', 'delta-mission']),
    projectPath: z.string(),
    timestamp: z.date().optional(),
    result: z.any().optional(),
    metadata: z.record(z.any()).optional()
});

const ProjectContextSchema = z.object({
    model: z.string().default('DeepSeek-V3'),
    workMode: z.enum(['dev', 'archi', 'plan']).default('dev'),
    openFiles: z.array(z.string()).optional()
});

const TigerClient = require('./TigerClient').default;

module.exports = {
    MissionSchema,
    ProjectContextSchema,
    TigerClient
};
