import { Hono } from 'hono'
import { streamSSE } from 'hono/streaming'
import path from 'path'
import fs from 'fs'
// @ts-ignore
import { runAutonomyPipeline } from '../autonomy/tigerOrchestrator'
// @ts-ignore
import { archiveAfterPipeline } from '../autonomy/sopArchiver'

const autonomyRoutes = new Hono()

// Helper to validate paths (inspired by server.js)
const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..', '..')
const ALLOWED_BASE_DIRS = ['E:\\'].map(dir => path.resolve(dir))

function assertAllowedBaseDir(inputPath: string) {
    const normalized = path.resolve(inputPath)
    const isAllowed = ALLOWED_BASE_DIRS.some((baseDir) => {
        const relative = path.relative(baseDir, normalized)
        return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative))
    })
    if (!isAllowed) throw new Error(`Path not allowed: ${normalized}`)
    return normalized
}

/**
 * GET /api/autonomy/run?projectPath=...
 * Streams SSE events for the autonomy pipeline
 */
autonomyRoutes.get('/run', async (c) => {
    const projectPath = c.req.query('projectPath')
    if (!projectPath) return c.json({ error: 'projectPath is required' }, 400)

    let safeProjectPath: string
    try {
        safeProjectPath = assertAllowedBaseDir(projectPath)
    } catch (e: any) {
        return c.json({ error: e.message }, 403)
    }

    const staksBuildRoot = path.join(WORKSPACE_ROOT, 'staks-build')

    // Logic from server.js to find buildPath
    let buildPath: string | null = null
    const rel = path.relative(staksBuildRoot, safeProjectPath)
    const isInsideBuild = !!rel && !rel.startsWith('..') && !path.isAbsolute(rel)

    if (isInsideBuild && fs.existsSync(path.join(safeProjectPath, 'package.json'))) {
        buildPath = safeProjectPath
    }

    if (!buildPath && fs.existsSync(staksBuildRoot)) {
        const candidates = fs.readdirSync(staksBuildRoot, { withFileTypes: true })
            .filter(e => e.isDirectory())
            .map(e => path.join(staksBuildRoot, e.name))
            .filter(dir => fs.existsSync(path.join(dir, 'package.json')))
            .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)

        if (candidates.length > 0) buildPath = candidates[0]
    }

    if (!buildPath) {
        return c.json({ error: 'Could not locate build path' }, 404)
    }

    let specsPath = path.join(safeProjectPath, 'specs')
    if (!fs.existsSync(specsPath)) specsPath = safeProjectPath

    const projectName = path.basename(buildPath)

    return streamSSE(c, async (stream) => {
        const autonomyStream = {
            write: async (chunk: string) => {
                const raw = chunk.replace(/^data:\s*/, '').replace(/\n\n$/, '')
                await stream.writeSSE({ data: raw })
            }
        }

        try {
            await stream.writeSSE({ data: JSON.stringify({ type: 'log', message: '[AUTONOMY] Démarrage pipeline Hono...' }) })
            await runAutonomyPipeline(projectName, specsPath, buildPath, autonomyStream)
        } catch (e: any) {
            await stream.writeSSE({ data: JSON.stringify({ type: 'log', message: `[AUTONOMY] ❌ Erreur: ${e.message}` }) })
        }
    })
})

/**
 * POST /api/autonomy/archive
 */
autonomyRoutes.post('/archive', async (c) => {
    const body = await c.req.json()
    const projectPath = body.projectPath
    if (!projectPath) return c.json({ error: 'projectPath is required' }, 400)

    try {
        const safeProjectPath = assertAllowedBaseDir(projectPath)
        const staksBuildRoot = path.join(WORKSPACE_ROOT, 'staks-build')

        let buildPath: string | null = null
        const rel = path.relative(staksBuildRoot, safeProjectPath)
        if (!!rel && !rel.startsWith('..') && !path.isAbsolute(rel)) {
            buildPath = safeProjectPath
        }

        if (!buildPath) {
            const candidates = fs.readdirSync(staksBuildRoot, { withFileTypes: true })
                .filter(e => e.isDirectory())
                .map(e => path.join(staksBuildRoot, e.name))
                .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)
            if (candidates.length > 0) buildPath = candidates[0]
        }

        if (!buildPath) return c.json({ error: 'Build path not found' }, 404)

        const specsPath = fs.existsSync(path.join(safeProjectPath, 'specs'))
            ? path.join(safeProjectPath, 'specs')
            : safeProjectPath

        const archiveCtx = {
            name: path.basename(buildPath),
            specsPath,
            buildPath,
            readyToLaunch: body.readyToLaunch === true,
            launchCommand: body.launchCommand || 'npm run dev',
            additionalCommands: body.additionalCommands || null,
            archiveTrigger: 'manual',
            phases: {
                complete: { status: 'done', result: { manual: true } }
            }
        }

        const archive = await archiveAfterPipeline(archiveCtx)
        return c.json({ success: true, ...archive })
    } catch (e: any) {
        return c.json({ error: e.message }, 500)
    }
})

export { autonomyRoutes }
