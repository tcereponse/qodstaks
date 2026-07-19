import { Hono, Context } from 'hono'
import { promises as fs } from 'fs'
import * as path from 'path'
import { spawn } from 'child_process'

const systemRoutes = new Hono()

const getFileTree = async (dir: string, base: string = dir): Promise<any> => {
    try {
        const stats = await fs.stat(dir)
        const node: any = {
            name: path.basename(dir),
            path: path.relative(base, dir),
            type: stats.isDirectory() ? 'directory' : 'file',
            size: stats.size
        }

        if (stats.isDirectory()) {
            // Optimisation : ignorer les dossiers lourds ou non pertinents
            const excludes = ['node_modules', '.git', 'dist', '.next']
            const files = await fs.readdir(dir)

            const childrenPromises = files
                .filter(file => !excludes.includes(file))
                .map(file => getFileTree(path.join(dir, file), base))

            node.children = (await Promise.all(childrenPromises)).filter(Boolean)
        }
        return node
    } catch (e) {
        console.warn(`[SCAN] Erreur sur ${dir}:`, e)
        return null
    }
}

// GET /api/v1/system/folder-dialog
systemRoutes.get('/folder-dialog', async (c: Context) => {
    const startPath = (c.req.query('startPath') || 'e:\\Qodstaks').replace(/"/g, '')

    return new Promise<Response>((resolve) => {
        const ps = `
      Add-Type -AssemblyName System.Windows.Forms | Out-Null
      $d = New-Object System.Windows.Forms.FolderBrowserDialog
      $d.Description = 'Selectionner le dossier du projet a analyser'
      $d.RootFolder = [System.Environment+SpecialFolder]::MyComputer
      $d.SelectedPath = '${startPath.replace(/'/g, "''")}'
      $d.ShowNewFolderButton = $false
      $r = $d.ShowDialog()
      if ($r -eq [System.Windows.Forms.DialogResult]::OK) {
          Write-Output $d.SelectedPath
      } else {
          Write-Output ''
      }`

        const proc = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps])
        let stdout = ''

        proc.stdout.on('data', (d) => { stdout += d.toString() })
        proc.on('close', () => {
            const chosen = stdout.trim()
            resolve(c.json({ path: chosen || null, cancelled: !chosen }))
        })
        proc.on('error', (e) => {
            resolve(c.json({ error: e.message }, 500))
        })
    })
})

// POST /api/v1/system/scan
systemRoutes.post('/scan', async (c: Context) => {
    try {
        const body = await c.req.json()
        let { projectPath } = body

        if (!projectPath) return c.json({ error: 'projectPath is required' }, 400)

        // ─── SMART PATH RESOLUTION ──────────────────────────────────────────────
        // The user may provide a path with underscores (from the UI) but the real
        // folder was created with hyphens (e.g. 2026-03-01_jhu__react_vite).
        // Also, they may point to staks-build instead of forge-backend/projects.
        // We resolve the actual existing path by trying multiple formats.

        const FORGE_PROJECTS_ROOT = path.join('e:', 'Qodstaks', 'services', 'forge-backend', 'projects')
        const STAKS_BUILD_ROOT = path.join('e:', 'Qodstaks', 'staks-build')

        // Helper: normalize slug (replace _ separators in date with - and keep double __ for name)
        function normalizeSlug(inputPath: string): string {
            const basename = path.basename(inputPath)
            // Fix date part: 2026_03_01 → 2026-03-01 (first 3 underscore-separated numeric segments)
            const fixed = basename.replace(/^(\d{4})_(\d{2})_(\d{2})_/, '$1-$2-$3_')
            return fixed
        }

        // Candidate paths to try in order
        const candidates = [
            projectPath, // exact as given
            path.join(path.dirname(projectPath), normalizeSlug(projectPath)), // normalize date separators
            // Try inside forge-backend/projects with the basename
            path.join(FORGE_PROJECTS_ROOT, path.basename(projectPath)),
            path.join(FORGE_PROJECTS_ROOT, normalizeSlug(projectPath)),
            // Try inside staks-build with the basename
            path.join(STAKS_BUILD_ROOT, path.basename(projectPath)),
            path.join(STAKS_BUILD_ROOT, normalizeSlug(projectPath)),
        ]

        let resolvedPath: string | null = null
        for (const candidate of candidates) {
            try {
                await fs.access(candidate)
                resolvedPath = candidate
                break
            } catch { /* try next */ }
        }

        // If still not found, fuzzy-search forge-projects and staks-build by closest name match
        if (!resolvedPath) {
            const inputBasename = normalizeSlug(projectPath).toLowerCase()
            for (const root of [FORGE_PROJECTS_ROOT, STAKS_BUILD_ROOT]) {
                try {
                    const entries = await fs.readdir(root)
                    const match = entries.find(e => e.toLowerCase().includes(
                        // Match on the project name part (after date prefix)
                        inputBasename.replace(/^\d{4}-\d{2}-\d{2}_/, '').split('_')[0]
                    ))
                    if (match) {
                        resolvedPath = path.join(root, match)
                        console.log(`🐯 [SCAN] Fuzzy match found: ${resolvedPath}`)
                        break
                    }
                } catch { /* skip root if unreadable */ }
            }
        }

        if (!resolvedPath) {
            return c.json({ error: `Chemin introuvable : ${projectPath}` }, 404)
        }

        console.log(`🐯 [SCAN] Resolved path: ${resolvedPath}`)
        const rootNode = await getFileTree(resolvedPath)

        // Determine if this is a specs/docs path or a build path
        const isSpecsPath = resolvedPath.includes('forge-backend') || resolvedPath.includes('projects')
        const isInBuild = resolvedPath.includes('staks-build')

        // Derive the companion path (if in specs, find staks-build equivalent and vice versa)
        let specsRoot = isSpecsPath ? resolvedPath : null
        let buildRoot = isInBuild ? resolvedPath : null

        if (!specsRoot) {
            // Try to find matching specs folder by slug
            const slug = path.basename(resolvedPath)
            const specCandidate = path.join(FORGE_PROJECTS_ROOT, slug)
            try { await fs.access(specCandidate); specsRoot = specCandidate } catch { }
        }
        if (!buildRoot) {
            const slug = path.basename(resolvedPath)
            const buildCandidate = path.join(STAKS_BUILD_ROOT, slug)
            try { await fs.access(buildCandidate); buildRoot = buildCandidate } catch { }
        }

        // Extract phases from IMPLEMENTATION_PLAN.md
        let discoveredPhases: any[] = []
        try {
            let planPath = path.join(resolvedPath, 'specs', 'IMPLEMENTATION_PLAN.md')
            if (!(await fs.stat(planPath).catch(() => null))) {
                planPath = path.join(resolvedPath, 'IMPLEMENTATION_PLAN.md')
            }
            if (await fs.stat(planPath).catch(() => null)) {
                const planContent = (await fs.readFile(planPath, 'utf8'))
                // @ts-ignore
                discoveredPhases = aiService.extractPhases(planContent)
                console.log(`🐯 [SCAN] Discovered ${discoveredPhases.length} phases in ${planPath}`)
            }
        } catch (e: any) {
            console.warn(`⚠️ [SCAN] Error extracting phases: ${e.message}`)
        }

        return c.json({
            success: true,
            tree: rootNode ? [rootNode] : [],
            root: resolvedPath,
            specsRoot,
            buildRoot,
            phases: discoveredPhases
        })
    } catch (err: any) {
        console.error('🐯 [SCAN-ERROR]:', err.message)
        return c.json({ error: err.message }, 500)
    }
})


// POST /api/v1/system/login
systemRoutes.post('/login', async (c: Context) => {
    try {
        const body = await c.req.json()
        const { password } = body
        const adminPassword = process.env.NUCLEAR_ADMIN_PASSWORD || 'tigeradmin'

        if (password === adminPassword) {
            return c.json({
                success: true,
                token: 'tiger-admin-session-' + Date.now(),
                user: { role: 'admin', name: 'Tiger Master' }
            })
        }
        return c.json({ success: false, error: 'Mot de passe incorrect' }, 401)
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// GET /api/v1/system/audit/actions
systemRoutes.get('/audit/actions', async (c: Context) => {
    try {
        // Mock audit log for now, or connect to actual service
        const actions = [
            { id: 1, action: 'LOGIN', user: 'Admin', timestamp: new Date().toISOString(), details: 'Connexion réussie' },
            { id: 2, action: 'SCAN', user: 'Admin', timestamp: new Date().toISOString(), details: 'Scan de E:\\Qodstaks' }
        ]
        return c.json(actions)
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/save-file (Legacy compatibility: index.ts proxies this)
systemRoutes.post('/save-file', async (c: Context) => {
    try {
        const { rootPath, filePath, content } = await c.req.json()
        if (!rootPath || !filePath) return c.json({ error: 'Paths are required' }, 400)

        const fullPath = path.isAbsolute(filePath) ? filePath : path.join(rootPath, filePath)
        await fs.mkdir(path.dirname(fullPath), { recursive: true })
        await fs.writeFile(fullPath, content, 'utf8')

        return c.json({ success: true, message: `File saved: ${filePath}` })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/read-file
systemRoutes.post('/read-file', async (c: Context) => {
    try {
        const { rootPath, filePath } = await c.req.json()
        if (!filePath) return c.json({ error: 'filePath is required' }, 400)

        const fullPath = path.isAbsolute(filePath) ? filePath : path.join(rootPath || '', filePath)
        if (!(await fs.stat(fullPath)).isFile()) throw new Error('Not a file')

        const content = await fs.readFile(fullPath, 'utf8')
        return c.json({ content })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/create-file
systemRoutes.post('/create-file', async (c: Context) => {
    try {
        const { rootPath, filePath, content } = await c.req.json()
        if (!filePath) return c.json({ error: 'filePath is required' }, 400)

        const fullPath = path.isAbsolute(filePath) ? filePath : path.join(rootPath || 'e:\\Qodstaks\\projects', filePath)
        await fs.mkdir(path.dirname(fullPath), { recursive: true })
        await fs.writeFile(fullPath, content || '', 'utf8')

        return c.json({ success: true, path: fullPath })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/create-folder
systemRoutes.post('/create-folder', async (c: Context) => {
    try {
        const { rootPath, folderPath } = await c.req.json()
        if (!folderPath) return c.json({ error: 'folderPath is required' }, 400)

        const fullPath = path.isAbsolute(folderPath) ? folderPath : path.join(rootPath || 'e:\\Qodstaks\\projects', folderPath)
        await fs.mkdir(fullPath, { recursive: true })

        return c.json({ success: true, path: fullPath })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/load-missions
systemRoutes.post('/load-missions', async (c: Context) => {
    // Tentative de récupération des missions via le fichier tasks.json du projet
    try {
        const { rootPath } = await c.req.json()
        if (!rootPath) return c.json({ missions: [] })

        const tasksPath = path.join(rootPath, 'specs', 'tasks.json')
        if (require('fs').existsSync(tasksPath)) {
            const data = require('fs').readFileSync(tasksPath, 'utf8')
            const tasks = JSON.parse(data)
            // Mapper les tâches en tant que "missions" pour le frontend
            const missions = tasks.map((t: any) => ({
                id: t.id,
                title: t.title,
                status: t.status === 'done' ? 'completed' : 'active',
                timestamp: new Date().toISOString()
            }))
            return c.json({ missions })
        }
    } catch (e) {
        console.warn('[MISSIONS] Fail:', e)
    }
    return c.json({ missions: [] })
})

// GET /api/v1/system/getFileTree
systemRoutes.get('/getFileTree', async (c: Context) => {
    try {
        const rootPath = c.req.query('rootPath')
        if (!rootPath) return c.json({ error: 'rootPath is required' }, 400)

        const tree = await getFileTree(rootPath)
        return c.json(tree)
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/delete-item
systemRoutes.post('/delete-item', async (c: Context) => {
    try {
        const { path: itemPath, rootPath } = await c.req.json()
        const fullPath = path.join(rootPath || '', itemPath)
        const stats = await fs.stat(fullPath)

        if (stats.isDirectory()) {
            await fs.rm(fullPath, { recursive: true })
        } else {
            await fs.unlink(fullPath)
        }
        return c.json({ success: true })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// POST /api/v1/system/rename-item
systemRoutes.post('/rename-item', async (c: Context) => {
    try {
        const { oldPath, newPath, rootPath } = await c.req.json()
        const fullOld = path.join(rootPath || '', oldPath)
        const fullNew = path.join(rootPath || '', newPath)

        await fs.rename(fullOld, fullNew)
        return c.json({ success: true })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// GET /api/v1/system/prompts
systemRoutes.get('/prompts', async (c: Context) => {
    try {
        const sopDir = 'E:\\Qodstaks\\SOPgenerateur\\sysP'
        const files = await fs.readdir(sopDir)
        const prompts = files
            .filter(f => f.endsWith('.md'))
            .map(f => ({
                id: f,
                name: f.replace('.md', ''),
                path: path.join(sopDir, f)
            }))
        return c.json({ prompts })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

export { systemRoutes }
