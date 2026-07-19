import { Hono } from 'hono'
import fs from 'fs'
import path from 'path'
// @ts-ignore
import webService from '../services/webService'
// @ts-ignore
import * as aiService from '../aiService'
// @ts-ignore
import { transcribeAudio, generateSpeech } from '../services/audioService'
// @ts-ignore
import { CACHES, getCacheStats } from '../services/smartCache'

const legacyRoutes = new Hono()

const GATEWAY_BASE = process.env.GATEWAY_URL || 'http://localhost:18789'

// --- Debug & Health ---
legacyRoutes.get('/debug-env', (c) => {
    const pathsToCheck = [
        'e:/Qodstaks/packages/nucleus/stacks.json',
        path.join(process.cwd(), 'packages', 'nucleus', 'stacks.json'),
        path.join(process.cwd(), '..', '..', 'packages', 'nucleus', 'stacks.json')
    ];
    const fileStatus = pathsToCheck.reduce((acc, p) => {
        acc[p] = fs.existsSync(path.resolve(p));
        return acc;
    }, {} as Record<string, boolean>);

    return c.json({
        cwd: process.cwd(),
        env: {
            PORT: process.env.PORT,
            GATEWAY_URL: process.env.GATEWAY_URL,
            NODE_ENV: process.env.NODE_ENV
        },
        fileStatus,
        timestamp: new Date().toISOString()
    });
});

// --- WhatsApp ---
legacyRoutes.get('/whatsapp/status', async (c) => {
    try {
        const resp = await fetch(`${GATEWAY_BASE}/api/whatsapp/status`, {
            // @ts-ignore
            signal: AbortSignal.timeout(3000)
        })
        const data = await resp.json()
        return c.json(data)
    } catch (err) {
        return c.json({ connected: false, error: 'Gateway WhatsApp non joignable' })
    }
})

legacyRoutes.post('/whatsapp/send', async (c) => {
    try {
        const { to, message } = await c.req.json()
        if (!to || !message) return c.json({ error: 'to + message requis' }, 400)

        const resp = await fetch(`${GATEWAY_BASE}/api/whatsapp/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ to, message })
        })
        const data = await resp.json()
        return c.json(data)
    } catch (err: any) {
        return c.json({ error: 'Gateway WhatsApp non joignable', detail: err.message }, 502)
    }
})

// --- Audio ---
legacyRoutes.post('/audio/transcribe', async (c) => {
    try {
        const { audio, mimeType } = await c.req.json()
        if (!audio) return c.json({ error: 'audio data required' }, 400)

        const buffer = Buffer.from(audio, 'base64')
        const transcription = await transcribeAudio(buffer, mimeType || 'audio/webm')
        return c.json({ transcription })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

legacyRoutes.post('/audio/generate-speech', async (c) => {
    try {
        const { text, voice } = await c.req.json()
        const buffer = await generateSpeech(text, voice)
        if (!buffer) return c.json({ error: 'TTS failed' }, 500)

        return c.body(buffer, 200, {
            'Content-Type': 'audio/mpeg',
            'Content-Length': buffer.length.toString()
        })
    } catch (err: any) {
        return c.json({ error: err.message }, 500)
    }
})

// --- Computer Actions ---
legacyRoutes.post('/actions/open-url', async (c) => {
    const { url } = await c.req.json()
    if (!url) return c.json({ error: 'url required' }, 400)
    const result = await webService.openUrl(url)
    return c.json(result)
})

legacyRoutes.post('/actions/open-app', async (c) => {
    const { app: appName } = await c.req.json()
    if (!appName) return c.json({ error: 'app required' }, 400)
    const result = await webService.launchApp(appName)
    return c.json(result)
})

legacyRoutes.post('/actions/search-yt', async (c) => {
    const { query } = await c.req.json()
    if (!query) return c.json({ error: 'query required' }, 400)
    const result = await webService.searchYouTube(query)
    return c.json(result)
})

// --- Cache ---
legacyRoutes.get('/cache/stats', (c) => {
    return c.json({ caches: getCacheStats() })
})

legacyRoutes.post('/cache/clear', (c) => {
    for (const cache of Object.values(CACHES)) {
        // @ts-ignore
        cache.clear()
    }
    return c.json({ success: true, message: 'All caches cleared' })
})

// @ts-ignore
const InspirationAuditor = require('../inspirationAuditor')

// --- AI Operations ---
legacyRoutes.post('/generate', async (c) => {
    try {
        const body = await c.req.json()
        const {
            instruction,
            prompt,
            projectPath,
            projectName,
            targetEngine,
            isComplex,
            requiredFeatures,
            inspirationPath,
            inspirationFilters
        } = body

        // Cas 1: Delta-Mission (Instruction sur un projet existant via RetroView)
        console.log(`[LEGACY] Received body keys: ${Object.keys(body).join(', ')}`)
        if (instruction && projectPath) {
            console.log(`[LEGACY] Routing instruction to DeltaMission: "${instruction}" for path: ${projectPath}`)
            // @ts-ignore
            const result = await aiService.generateDeltaMission({
                instruction,
                projectPath,
                projectContext: body.projectContext
            })
            return c.json(result)
        }

        // Cas 2: Création de Projet (Nuclear Protocol via ForgeView)
        const safePrompt = prompt || instruction
        if (!safePrompt) {
            console.warn(`[LEGACY] Rejecting: prompt/instruction vide (received prompt: "${prompt}", instruction: "${instruction}")`)
            return c.json({ error: 'Instruction vide' }, 400)
        }

        if (!projectName) return c.json({ error: 'projectName requis' }, 400)

        // Audit d'inspiration si présent
        let inspirationContext = ""
        if (inspirationPath) {
            try {
                // @ts-ignore
                const auditor = new InspirationAuditor(inspirationPath, inspirationFilters || ['design', 'features', 'services', 'others'])
                inspirationContext = await auditor.audit()
                console.log(`[LEGACY] Inspiration audit complete for: ${inspirationPath}`)
            } catch (e: any) {
                console.warn(`[LEGACY] Inspiration audit failed: ${e.message}`)
            }
        }

        // Mock response object pour capturer la réponse de aiService.generateProjectZip
        // car cette fonction legacy attend un objet 'res' de type Express.
        let resultData: any = null
        const mockRes = {
            json: (data: any) => { resultData = data },
            status: (code: number) => mockRes,
            setHeader: () => { },
            send: () => { },
            end: () => { },
        }

        console.log(`[LEGACY] Starting Forge Project: ${projectName} (${targetEngine})`)

        // @ts-ignore
        await aiService.generateProjectZip(safePrompt, mockRes, [], {
            projectName,
            targetEngine: targetEngine || 'vanilla-web',
            isComplex: !!isComplex,
            requiredFeatures: requiredFeatures || [],
            inspirationContext
        })

        if (resultData) {
            return c.json(resultData)
        } else {
            return c.json({ error: 'Échec de la génération (no data)' }, 500)
        }

    } catch (err: any) {
        console.error('🐯 [FORGE-ERROR-LEGACY]:', err.message)
        return c.json({ error: err.message }, 500)
    }
})

legacyRoutes.post('/generate-file', async (c) => {
    const { instruction, filePath, projectContext } = await c.req.json()
    // @ts-ignore
    const content = await aiService.generateFileWithTiger({ instruction, filePath, projectContext })
    return c.json({ content })
})

legacyRoutes.post('/refactor-file', async (c) => {
    const { instruction, filePath, fileContent, projectContext } = await c.req.json()
    // @ts-ignore
    const result = await aiService.refactorFileWithTiger({ instruction, filePath, currentContent: fileContent, projectContext })
    return c.json(result)
})

legacyRoutes.post('/repair-project', async (c) => {
    const { instruction, projectPath, projectContext } = await c.req.json()
    // @ts-ignore
    const result = await aiService.repairProjectWithTiger({ instruction, projectPath, projectContext })
    return c.json(result)
})

legacyRoutes.post('/audit-project', async (c) => {
    const { projectPath } = await c.req.json()
    // Mock for now until uiDoctor is fully ported if needed
    // @ts-ignore
    return c.json({ success: true, issues: [] })
})

legacyRoutes.post('/build', async (c) => {
    try {
        const body = await c.req.json()
        const { projectPath, projectName, prompt, targetEngine, selectedModules } = body
        if (!projectPath) return c.json({ error: 'projectPath requis' }, 400)

        console.log(`[LEGACY] Starting Build for: ${projectName} at ${projectPath}`)
        console.log(`[LEGACY] Build Params: engine=${targetEngine}, modules=${selectedModules?.join(',') || 'all'}`)

        let resultData: any = null
        const mockRes = {
            json: (data: any) => { resultData = data },
            status: (code: number) => mockRes,
            setHeader: () => { },
            send: () => { },
            end: () => { },
        }

        // @ts-ignore
        await aiService.generateProjectBuild(projectPath, projectName || 'project', prompt || '', mockRes, targetEngine || 'stack', selectedModules)

        if (resultData) {
            return c.json(resultData)
        } else {
            return c.json({ success: true })
        }
    } catch (err: any) {
        console.error('🐯 [BUILD-ERROR-LEGACY]:', err.message)
        return c.json({ error: err.message }, 500)
    }
})

// --- Nucleus Stacks ---
legacyRoutes.get('/stacks', (c) => {
    try {
        const possiblePaths = [
            'e:/Qodstaks/packages/nucleus/stacks.json',
            path.join(process.cwd(), 'packages', 'nucleus', 'stacks.json'),
            path.join(process.cwd(), '..', '..', 'packages', 'nucleus', 'stacks.json'),
            path.resolve(__dirname, '..', '..', '..', 'packages', 'nucleus', 'stacks.json')
        ];

        let foundPath = "";
        for (const p of possiblePaths) {
            if (fs.existsSync(p)) {
                foundPath = p;
                break;
            }
        }

        if (!foundPath) {
            const errorMsg = `🐯 [STACKS] stacks.json introuvable. Tentatives: ${JSON.stringify(possiblePaths)}`;
            console.error(errorMsg);
            throw new Error(errorMsg);
        }

        const data = fs.readFileSync(foundPath, 'utf8');
        console.log(`🐯 [STACKS] Chargement de: ${foundPath} (${data.length} bytes)`);
        try {
            const parsed = JSON.parse(data);
            const stacks = Array.isArray(parsed) ? parsed : (parsed.stacks || []);
            console.log(`🐯 [STACKS] JSON parse successful (${stacks.length} stacks)`);
            return c.json({ success: true, stacks });
        } catch (parseErr: any) {
            console.error('🐯 [STACKS] Erreur parsing JSON:', parseErr.message);
            return c.json({ error: 'Fichier stacks.json corrompu', stacks: [] }, 500);
        }
    } catch (err: any) {
        console.error('🐯 [STACKS-ERROR]:', err.message);
        return c.json({ error: err.message, stacks: [] }, 500);
    }
})

legacyRoutes.post('/recommend-stacks', async (c) => {
    try {
        const { featureIds } = await c.req.json();
        if (!Array.isArray(featureIds) || featureIds.length === 0) {
            return c.json({ stacks: [] });
        }

        const matrixPaths = [
            process.env.NUCLEUS_MATRIX_PATH || 'e:/Qodstaks/packages/nucleus/feature_matrix.json',
            path.join(process.cwd(), 'packages', 'nucleus', 'feature_matrix.json'),
            path.join(process.cwd(), '..', '..', 'packages', 'nucleus', 'feature_matrix.json'),
            path.resolve(__dirname, '..', '..', '..', 'packages', 'nucleus', 'feature_matrix.json')
        ];

        let finalMatrixPath = '';
        for (const p of matrixPaths) {
            if (fs.existsSync(p)) {
                finalMatrixPath = p;
                break;
            }
        }

        if (!finalMatrixPath) {
            const errorMsg = `🐯 [RECOMMEND] feature_matrix.json introuvable. Tentatives: ${JSON.stringify(matrixPaths)}`;
            console.error(errorMsg);
            throw new Error(errorMsg);
        }

        const matrixData = fs.readFileSync(finalMatrixPath, 'utf-8');
        console.log(`🐯 [RECOMMEND] Chargement de la matrice: ${finalMatrixPath} (${matrixData.length} bytes)`);

        // BOM Protection and parsing
        const cleanedData = matrixData.replace(/^\uFEFF/, '');
        const matrix = JSON.parse(cleanedData);

        console.log(`🐯 [RECOMMEND] JSON parse successful. Matrix has ${matrix.stacks?.length || 0} stacks and ${matrix.features?.length || 0} features.`);

        const scoreMap = matrix.scoreMap || { ideal: 3, good: 2, ok: 1, hard: -1, not_natural: -2 };
        const allStacks = matrix.stacks;

        // Filter features to only those requested
        const relevantFeatures = matrix.features.filter((f: any) => featureIds.includes(f.id));

        // Compute score per stack
        const stackScores: Record<string, number> = {};
        const stackMatches: Record<string, any> = {};
        for (const sid of allStacks) {
            stackScores[sid] = 0;
            stackMatches[sid] = { ideal: [], good: [], hard: [], not_natural: [] };
        }

        for (const feature of relevantFeatures) {
            for (const sid of allStacks) {
                const rating = feature.stacks[sid] || 'ok';
                stackScores[sid] += (scoreMap[rating] || 0);
                if (rating === 'ideal') stackMatches[sid].ideal.push(feature.id);
                else if (rating === 'good') stackMatches[sid].good.push(feature.id);
                else if (rating === 'hard') stackMatches[sid].hard.push(feature.id);
                else if (rating === 'not_natural') stackMatches[sid].not_natural.push(feature.id);
            }
        }

        // Sort stacks by score descending
        const maxPossible = relevantFeatures.length * scoreMap.ideal;
        const ranked = allStacks
            .map((sid: string) => ({
                id: sid,
                score: stackScores[sid],
                maxScore: maxPossible,
                matchPct: maxPossible > 0 ? Math.round((stackScores[sid] / maxPossible) * 100) : 0,
                idealCount: stackMatches[sid].ideal.length,
                goodCount: stackMatches[sid].good.length,
                hardCount: stackMatches[sid].hard.length,
                notNaturalCount: stackMatches[sid].not_natural.length,
                idealFeatures: stackMatches[sid].ideal,
                hardFeatures: stackMatches[sid].hard,
            }))
            .sort((a: any, b: any) => b.score - a.score);

        return c.json({ stacks: ranked, totalFeatures: relevantFeatures.length });
    } catch (err: any) {
        console.error('🐯 [RECOMMEND-ERROR]:', err.message);
        return c.json({ error: err.message }, 500);
    }
})

legacyRoutes.post('/canvas-assist', async (c) => {
    try {
        const { nodes } = await c.req.json();
        if (!nodes || !Array.isArray(nodes)) {
            return c.json({ error: 'nodes array is required' }, 400);
        }

        console.log(`[CANVAS-ASSIST] Analyzing ${nodes.length} nodes for auto-wiring...`);

        const prompt = `
Tu es l'assistant "Canvas Auto Wiring".
Voici l'état actuel des composants UI de mon projet (seulement ceux sans interactions) :
${JSON.stringify(nodes, null, 2)}

Analyse sémantiquement les composants (type, name, content, props).
Si un nœud représente une action évidente en l'observant (ex: bouton Login -> naviguer vers /login, icône Panier -> toggleState cart, Contact -> navigate /contact, Signup -> navigate /register), déduis-en les interactions manquantes.
IMPORTANT: Renvoie UNIQUEMENT un tableau JSON valide (pas de markdown, pas de texte d'explication).
Format strict: [{ "id": "id_du_composant", "interactions": [{ "trigger": "onClick", "binding": "navigate", "target": "/login" }] }]
Si aucun composant n'a besoin d'action, renvoie simplement [].
        `.trim();

        // @ts-ignore
        const aiResponse = await aiService.generateText(prompt);

        let patches = [];
        try {
            const cleaned = aiResponse.replace(/```(json)?/gi, '').replace(/```/g, '').trim();
            const firstBracket = cleaned.indexOf('[');
            const lastBracket = cleaned.lastIndexOf(']');
            if (firstBracket !== -1 && lastBracket !== -1) {
                patches = JSON.parse(cleaned.substring(firstBracket, lastBracket + 1));
            } else {
                patches = JSON.parse(cleaned);
            }
        } catch (err) {
            console.warn(`[CANVAS-ASSIST] Failed to parse LLM response: ${aiResponse}`);
            patches = [];
        }

        console.log(`[CANVAS-ASSIST] Returning ${Array.isArray(patches) ? patches.length : 0} interaction patches.`);
        return c.json({ patches: Array.isArray(patches) ? patches : [] });

    } catch (error: any) {
        console.error('[CANVAS-ASSIST] Route error:', error);
        return c.json({ error: error.message }, 500);
    }
})


// ─── Phase 4 : PATCH UI/UX ──────────────────────────────────────────────────
// Permet de mettre à jour UNIQUEMENT le design dans un projet LIVE (staks-build)
// sans avoir à relancer toute la Forge.
legacyRoutes.post('/patch-canvas-spec', async (c) => {
    try {
        const { projectPath, canvasSpec } = await c.req.json();
        if (!projectPath || !canvasSpec) {
            return c.json({ error: 'projectPath + canvasSpec requis' }, 400);
        }

        // Sécurité : Uniquement sur le disque E
        const resolvedPath = path.resolve(projectPath);
        if (!resolvedPath.startsWith('E:') && !resolvedPath.startsWith('e:')) {
            return c.json({ error: 'Accès refusé : Le chemin doit être sur le disque E:' }, 403);
        }

        const specContent = JSON.stringify(canvasSpec, null, 2);

        // 1. Mettre à jour la spec source (Forge Backend Project)
        const specsDir = path.join(resolvedPath, 'specs');
        if (!fs.existsSync(specsDir)) fs.mkdirSync(specsDir, { recursive: true });
        const sourceSpecPath = path.join(specsDir, 'CANVAS_SPEC.json');
        fs.writeFileSync(sourceSpecPath, specContent, 'utf8');

        // 2. Proclamer vers le dossier LIVE (staks-build)
        const projectName = path.basename(resolvedPath);
        const liveProjectPath = path.join('E:\\Qodstaks\\staks-build', projectName);

        let patchCount = 0;
        if (fs.existsSync(liveProjectPath)) {
            const appsDir = path.join(liveProjectPath, 'apps');
            if (fs.existsSync(appsDir)) {
                const apps = fs.readdirSync(appsDir);
                for (const app of apps) {
                    const appPath = path.join(appsDir, app);
                    if (!fs.statSync(appPath).isDirectory()) continue;

                    const publicDir = path.join(appPath, 'public');
                    if (!fs.existsSync(publicDir)) {
                        fs.mkdirSync(publicDir, { recursive: true });
                    }

                    const targetSpecPath = path.join(publicDir, 'canvas-spec.json');
                    fs.writeFileSync(targetSpecPath, specContent, 'utf8');
                    patchCount++;
                }
            }
        }

        console.log(`🎨 [PATCH UI/UX] Spec updated for ${projectName}. Propagated to ${patchCount} app(s).`);
        return c.json({
            success: true,
            message: `Patch UI/UX réussi. Design mis à jour dans ${patchCount} live app(s).`,
            patchCount
        });
    } catch (error: any) {
        console.error('[PATCH UI/UX] Route error:', error);
        return c.json({ error: error.message }, 500);
    }
})

export { legacyRoutes }
