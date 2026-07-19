import { Hono, Context } from 'hono'
import { streamSSE } from 'hono/streaming'
import { AIOrchestrator } from '../services/ai-orchestrator'

const forgeRoutes = new Hono()

// Routes for forge operations

// POST /api/v1/forge/generate
forgeRoutes.post('/generate', async (c: Context) => {
    const body = await c.req.json()
    const { projectName, prompt, targetEngine, isComplex, requiredFeatures } = body

    if (!projectName || !prompt) {
        return c.json({ error: 'projectName and prompt are required' }, 400)
    }

    try {
        // Start non-blocking generation
        AIOrchestrator.forgeProject({
            prompt,
            projectName,
            targetEngine: targetEngine || 'stack',
            isComplex: !!isComplex,
            requiredFeatures: requiredFeatures || [],
            inspirationContext: body.inspirationContext || '',
        }).catch(err => console.error('🐯 [FORGE] Async failed:', err.message))

        return c.json({ success: true, message: 'Generation started' })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/forge/generate-atomic
forgeRoutes.post('/generate-atomic', async (c: Context) => {
    const body = await c.req.json()
    const { projectName, prompt, targetEngine, requiredFeatures } = body

    if (!projectName || !prompt) {
        return c.json({ error: 'projectName and prompt are required' }, 400)
    }

    try {
        // Atomic Direct-to-Build
        AIOrchestrator.forgeAtomicProject({
            prompt,
            projectName,
            targetEngine: targetEngine || 'stack',
            requiredFeatures: requiredFeatures || [],
            inspirationContext: body.inspirationContext || '',
            res: null // We don't pass 'res' directly here because we want to control the flow, 
            // but forgeAtomicFlow will handle the final response if needed.
            // Actually, let's pass a custom logic or handle the promise.
        })
            .then(result => console.log('🐯 [ATOMIC] Finished:', result?.projectPath))
            .catch(err => console.error('🐯 [ATOMIC] Failed:', err.message))

        return c.json({ success: true, message: 'Atomic generation & build started' })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/forge/build
forgeRoutes.post('/build', async (c: Context) => {
    const body = await c.req.json()
    const { projectPath, projectName, prompt, targetEngine } = body

    if (!projectPath) {
        return c.json({ error: 'projectPath is required' }, 400)
    }

    try {
        AIOrchestrator.buildProject({
            projectPath,
            projectName: projectName || 'project',
            prompt: prompt || '',
            targetEngine: targetEngine || 'stack'
        }).catch(err => console.error('🐯 [BUILD] Async failed:', err.message))

        return c.json({ success: true })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/forge/phase3
// Déclenche manuellement la Phase 3 (pnpm install + Tiger Healing + pnpm dev)
// sur un projet existant (staks-build ou autre chemin validé)
forgeRoutes.post('/phase3', async (c: Context) => {
    const body = await c.req.json()
    const { projectPath, projectName } = body

    if (!projectPath) {
        return c.json({ error: 'projectPath is required' }, 400)
    }

    // Sécurité: autoriser uniquement les chemins dans E:\
    const normalizedPath = projectPath.replace(/\//g, '\\')
    if (!normalizedPath.toUpperCase().startsWith('E:\\')) {
        return c.json({ error: 'Chemin non autorisé' }, 403)
    }

    try {
        console.log(`🚀 [PHASE3] Manual trigger for: ${projectPath}`)
        // Non-bloquant : on répond immédiatement et on lance en background
        AIOrchestrator.launchPhase3(projectPath)
            .then(() => console.log(`✅ [PHASE3] Completed for: ${projectPath}`))
            .catch((err: any) => console.error(`❌ [PHASE3] Failed for ${projectPath}:`, err.message))

        return c.json({
            success: true,
            message: `Phase 3 lancée sur ${projectName || projectPath}. Surveillez les logs du build stream.`
        })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

export { forgeRoutes }
