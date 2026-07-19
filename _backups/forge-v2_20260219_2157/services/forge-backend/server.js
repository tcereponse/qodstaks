
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const AdmZip = require('adm-zip');
const { generateProjectZip, generateProjectBuild, solveTigerChat, refactorFileWithTiger, generateFileWithTiger } = require('./src/aiService');
const { rawSearch, clearCache: clearResearchCache } = require('./src/researchGate');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_ALLOWED_BASE_DIRS = [
    WORKSPACE_ROOT,
    path.join(__dirname, 'projects'),
    path.join(WORKSPACE_ROOT, 'staks-build'),
    path.join(WORKSPACE_ROOT, 'projects')
].map(dir => path.resolve(dir));

const ALLOWED_BASE_DIRS = (process.env.FORGE_ALLOWED_BASE_DIRS || '')
    .split(';')
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => path.resolve(p));

if (ALLOWED_BASE_DIRS.length === 0) {
    ALLOWED_BASE_DIRS.push(...DEFAULT_ALLOWED_BASE_DIRS);
}

const isPathWithin = (basePath, candidatePath) => {
    const relative = path.relative(basePath, candidatePath);
    return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
};

function assertAllowedBaseDir(inputPath) {
    if (!inputPath || typeof inputPath !== 'string') {
        const err = new Error('Invalid root path');
        err.statusCode = 400;
        throw err;
    }

    const normalized = path.resolve(inputPath);
    const isAllowed = ALLOWED_BASE_DIRS.some(base => isPathWithin(base, normalized));
    if (!isAllowed) {
        const err = new Error('Path outside allowed directories');
        err.statusCode = 403;
        throw err;
    }
    return normalized;
}

function assertSafeRelativePath(inputPath, label = 'path') {
    if (!inputPath || typeof inputPath !== 'string') {
        const err = new Error(`Invalid ${label}`);
        err.statusCode = 400;
        throw err;
    }

    if (path.isAbsolute(inputPath)) {
        const err = new Error(`${label} must be relative`);
        err.statusCode = 400;
        throw err;
    }

    const normalized = path.normalize(inputPath).replace(/\\/g, '/');
    if (
        normalized === '..' ||
        normalized.startsWith('../') ||
        normalized.includes('/../') ||
        normalized.includes('..\\')
    ) {
        const err = new Error(`${label} contains forbidden traversal`);
        err.statusCode = 400;
        throw err;
    }

    return normalized;
}

function resolveSafeTarget(rootPathInput, relativePathInput, label = 'path') {
    const safeRoot = assertAllowedBaseDir(rootPathInput);
    assertSafeRelativePath(relativePathInput, label);
    const target = path.resolve(safeRoot, relativePathInput);
    if (!isPathWithin(safeRoot, target)) {
        const err = new Error(`${label} escapes root directory`);
        err.statusCode = 400;
        throw err;
    }
    return { safeRoot, target };
}

function extractDocsList(rawDocs) {
    const docs = String(rawDocs || '')
        .split(/\r?\n|,/) 
        .map(s => s.trim())
        .filter(Boolean);

    if (docs.length === 1) {
        const token = docs[0].toLowerCase();
        if (['none', 'aucune', 'n/a', 'na'].includes(token)) return [];
    }

    for (const doc of docs) {
        if (!/^https?:\/\//i.test(doc)) {
            const err = new Error('Each documentation entry must be an http(s) URL or "none"');
            err.statusCode = 400;
            throw err;
        }
    }

    return docs;
}

function buildStage1ScopedPrompt({ projectName, objective, docs, directives }) {
    const docsSection = docs.length > 0 ? docs.map(d => `- ${d}`).join('\n') : '- none';
    return [
        directives,
        '',
        '--- STAGE 1 SCOPING (VALIDATED) ---',
        `Project Name: ${projectName}`,
        `Business & Technical Objective: ${objective}`,
        'External Documentation:',
        docsSection
    ].join('\n');
}

function buildAutomaticObjective(projectName, directives, targetEngine) {
    const cleanName = String(projectName || '').trim() || 'project';
    const cleanEngine = String(targetEngine || '').trim() || 'auto-stack';
    const summary = String(directives || '').trim().replace(/\s+/g, ' ').slice(0, 240);
    if (!summary) {
        return `Deliver a production-ready implementation for ${cleanName} on stack ${cleanEngine}, covering architecture, core features, and operational quality.`;
    }
    return `Deliver a production-ready implementation for ${cleanName} on stack ${cleanEngine}. Primary directive: ${summary}`;
}

const NUCLEUS_REQUIRED_ARTIFACTS = [
    'specs/BLUEPRINT.md',
    'specs/IMPLEMENTATION_PLAN.md',
    'blueprint.md',
    'implementation_plan.md',
    'nuclear_manifest.json',
    '.tiger/LLMDOC/01_CONTEXT.md',
    '.tiger/LLMDOC/02_ARCHITECTURE.md',
    '.tiger/LLMDOC/03_IMPLEMENTATION.md',
    '.tiger/LLMDOC/04_SKILLS_ROUTING.md'
];

function getMissingNucleusArtifacts(projectRoot) {
    const missing = [];
    for (const relPath of NUCLEUS_REQUIRED_ARTIFACTS) {
        const absPath = path.join(projectRoot, relPath);
        if (!fs.existsSync(absPath)) {
            missing.push(relPath);
            continue;
        }
        try {
            const stat = fs.statSync(absPath);
            if (stat.isFile() && /\.(md|json)$/i.test(relPath)) {
                const content = fs.readFileSync(absPath, 'utf8').trim();
                if (!content) missing.push(relPath);
            }
        } catch (e) {
            missing.push(relPath);
        }
    }
    return missing;
}

// --- SSE LOG STREAMING SYSTEM ---
const sseClients = new Set();
const broadcastLog = (text) => {
    const data = JSON.stringify({ text, timestamp: new Date().toLocaleTimeString() });
    sseClients.forEach(client => client.res.write(`data: ${data}\n\n`));
};

const shouldStreamLog = (text) => {
    const value = String(text || '');
    if (!value.trim()) return false;

    const includePatterns = [
        '[TIGER',
        '[BUILD',
        '[FORGE',
        '[NUCLEAR',
        '[SKILLS',
        '[SCAFFOLD',
        '[MISSION',
        '[DEBUG',
        'Phase',
        'FORGED',
        'Recovery',
        'Scan',
        'Generating',
        'generated',
        'Project forged',
        'INITIATING PROJECT',
        '⚠️',
        '✅',
        '❌',
        '🔥',
        '💎'
    ];

    return includePatterns.some(pattern => value.toLowerCase().includes(pattern.toLowerCase()));
};

// Intercept console.log to stream build logs
const originalConsoleLog = console.log;
console.log = (...args) => {
    originalConsoleLog.apply(console, args);
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    if (shouldStreamLog(text)) {
        broadcastLog(text);
    }
};

const originalConsoleInfo = console.info;
console.info = (...args) => {
    originalConsoleInfo.apply(console, args);
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    if (shouldStreamLog(text)) {
        broadcastLog(text);
    }
};

const originalConsoleWarn = console.warn;
console.warn = (...args) => {
    originalConsoleWarn.apply(console, args);
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    if (shouldStreamLog(text)) {
        broadcastLog(text);
    }
};

const originalConsoleError = console.error;
console.error = (...args) => {
    originalConsoleError.apply(console, args);
    const text = args.map(a => typeof a === 'object' ? JSON.stringify(a) : String(a)).join(' ');
    if (shouldStreamLog(text)) {
        broadcastLog(text);
    }
};

app.use(cors());
app.use(bodyParser.json());

app.post('/api/chat', async (req, res) => {
    try {
        const { message, projectPath, projectContext } = req.body;
        if (!message) return res.status(400).json({ error: 'Message required' });
        const reply = await solveTigerChat(message, projectPath || '', projectContext || {});
        res.json({ reply });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Configuration de multer pour l'upload de fichiers
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, 'uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + '-' + file.originalname);
    }
});

const fileFilter = (req, file, cb) => {
    // Autoriser les fichiers .md, .txt, .png et .zip
    if (file.originalname.toLowerCase().match(/\.(md|txt|png|zip)$/)) {
        cb(null, true);
    } else {
        cb(new Error('Seuls les fichiers .md, .txt, .png et .zip sont autorisés'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 10 * 1024 * 1024 // Limite de 10 Mo pour les fichiers .zip
    }
});
// Servir le client React
app.use(express.static(path.join(__dirname, 'client/dist')));
app.use(express.static(path.join(__dirname, 'public')));

app.get('/api/stacks', (req, res) => {
    try {
        const stacksPath = path.join(WORKSPACE_ROOT, 'nucleus', 'stacks.json');
        if (!fs.existsSync(stacksPath)) {
            return res.status(500).json({ error: 'stacks.json not found' });
        }
        const stacks = JSON.parse(fs.readFileSync(stacksPath, 'utf8'));
        res.json({ stacks });
    } catch (error) {
        res.status(500).json({ error: 'Failed to load stacks' });
    }
});

// Route pour l'upload de fichiers .zip et génération basée sur le contenu
app.post('/api/upload-project', upload.single('projectZip'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'Aucun fichier uploadé' });
        }

        // Vérifier que le fichier est bien un .zip
        if (!req.file.originalname.toLowerCase().endsWith('.zip')) {
            return res.status(400).json({ error: 'Seuls les fichiers .zip sont autorisés' });
        }

        // Extraire le contenu du fichier .zip
        const zip = new AdmZip(req.file.path);
        const extractedDir = path.join(__dirname, 'temp_extract', Date.now().toString());

        // Créer le répertoire d'extraction
        if (!fs.existsSync(extractedDir)) {
            fs.mkdirSync(extractedDir, { recursive: true });
        }

        zip.extractAllTo(extractedDir, true);

        // Lire et analyser les fichiers pertinents (.md, .txt)
        const relevantFilesContent = [];

        const walkSync = (dir) => {
            const files = fs.readdirSync(dir);

            files.forEach(file => {
                const filePath = path.join(dir, file);
                const stat = fs.statSync(filePath);

                if (stat.isDirectory()) {
                    walkSync(filePath); // Parcourir récursivement les sous-dossiers
                } else if (file.toLowerCase().match(/\.(md|txt)$/)) {
                    // Lire le contenu des fichiers .md et .txt
                    const content = fs.readFileSync(filePath, 'utf8');
                    relevantFilesContent.push({
                        fileName: file,
                        content: content,
                        filePath: filePath
                    });
                }
            });
        };

        walkSync(extractedDir);

        // Supprimer le fichier .zip uploadé après extraction
        fs.unlinkSync(req.file.path);

        // Retourner les informations extraites
        res.json({
            message: 'Projet .zip uploadé et analysé avec succès',
            extractedFiles: relevantFilesContent,
            extractedDir: extractedDir
        });
    } catch (error) {
        console.error('Erreur d\'upload du projet .zip:', error);
        res.status(500).json({ error: 'Échec de l\'upload et de l\'analyse du projet .zip' });
    }
});

// Route pour la génération de projet avec fichiers additionnels
app.post('/api/generate-with-files', upload.fields([
    { name: 'files', maxCount: 10 }, // Pour les fichiers individuels
    { name: 'projectZip', maxCount: 1 } // Pour un fichier zip
]), async (req, res) => {
    try {
        const { prompt } = req.body;
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        let additionalFilesContent = [];

        // Traiter les fichiers individuels uploadés (s'ils existent)
        if (req.files && req.files.files) {
            for (const file of req.files.files) {
                if (file.originalname.toLowerCase().match(/\.(md|txt)$/)) {
                    const content = fs.readFileSync(file.path, 'utf8');
                    additionalFilesContent.push({
                        fileName: file.originalname,
                        content: content
                    });

                    // Supprimer le fichier temporaire
                    fs.unlinkSync(file.path);
                } else if (file.originalname.toLowerCase().match(/\.(png)$/)) {
                    // Pour les images, on peut sauvegarder le chemin pour référence future
                    additionalFilesContent.push({
                        fileName: file.originalname,
                        filePath: file.path,
                        type: 'image'
                    });
                }
            }
        }

        // Traiter le fichier zip s'il a été uploadé
        if (req.files && req.files.projectZip && req.files.projectZip.length > 0) {
            const zipFile = req.files.projectZip[0];
            if (zipFile.originalname.toLowerCase().endsWith('.zip')) {
                const zip = new AdmZip(zipFile.path);
                const extractedDir = path.join(__dirname, 'temp_extract', Date.now().toString());

                if (!fs.existsSync(extractedDir)) {
                    fs.mkdirSync(extractedDir, { recursive: true });
                }

                zip.extractAllTo(extractedDir, true);

                const walkSync = (dir) => {
                    const files = fs.readdirSync(dir);

                    files.forEach(file => {
                        const filePath = path.join(dir, file);
                        const stat = fs.statSync(filePath);

                        if (stat.isDirectory()) {
                            walkSync(filePath);
                        } else if (file.toLowerCase().match(/\.(md|txt)$/)) {
                            const content = fs.readFileSync(filePath, 'utf8');
                            additionalFilesContent.push({
                                fileName: file,
                                content: content,
                                filePath: filePath
                            });
                        } else if (file.toLowerCase().match(/\.(png)$/)) {
                            additionalFilesContent.push({
                                fileName: file,
                                filePath: filePath,
                                type: 'image'
                            });
                        }
                    });
                };

                walkSync(extractedDir);

                // Supprimer le fichier zip après extraction
                fs.unlinkSync(zipFile.path);
            }
        }

        console.log(`Received prompt: ${prompt}`);
        console.log(`Additional files content count: ${additionalFilesContent.length}`);

        // Set headers for ZIP download
        res.setHeader('Content-Type', 'application/zip');
        res.setHeader('Content-Disposition', `attachment; filename="project-scaffold.zip"`);

        // Generate and stream the ZIP with additional files content
        await generateProjectZip(prompt, res, additionalFilesContent);

    } catch (error) {
        console.error('Generation error:', error);
        // If headers haven't been sent, send error JSON
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to generate project.' });
        } else {
            // If streaming started, we can't send JSON, just end response
            res.end();
        }
    }
});

// Route principale de génération (mode Dossier Direct - sans ZIP)
app.post('/api/generate', async (req, res) => {
    try {
        const { prompt, projectName, targetEngine, isComplex, scoping } = req.body;
        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        if (!projectName || typeof projectName !== 'string' || !projectName.trim()) {
            return res.status(400).json({ error: 'projectName is required' });
        }

        if (!targetEngine || typeof targetEngine !== 'string' || !targetEngine.trim()) {
            return res.status(400).json({ error: 'targetEngine is required' });
        }

        const objectiveFromUser = scoping && typeof scoping === 'object' ? String(scoping.objective || '').trim() : '';
        const docsRawFromUser = scoping && typeof scoping === 'object' ? String(scoping.docs || '').trim() : '';
        const objective = objectiveFromUser || buildAutomaticObjective(projectName, prompt, targetEngine);
        const docsRaw = docsRawFromUser || 'none';
        const docs = extractDocsList(docsRaw);
        const scopedPrompt = buildStage1ScopedPrompt({
            projectName: projectName.trim(),
            objective,
            docs,
            directives: prompt
        });

        console.log(`[FORGE] Received prompt: "${prompt}" (Project: ${projectName}, Engine: ${targetEngine}, Complex: ${isComplex})`);

        // Les headers JSON et X-Project-Path sont maintenant gérés dans aiService
        await generateProjectZip(scopedPrompt, res, [], { projectName, targetEngine, isComplex });

    } catch (error) {
        console.error('[FORGE] Generation error:', error);
        if (!res.headersSent) {
            res.status(500).json({ error: 'Failed to generate project: ' + error.message });
        }
    }
});

// Route SSE pour le streaming des logs en temps réel
app.get('/api/build/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const client = { id: Date.now(), res };
    sseClients.add(client);
    broadcastLog('[STREAM] Connected to Nuclear Core');

    req.on('close', () => sseClients.delete(client));
});

// Route Tiger Build — Génération du code source réel à partir du Blueprint
app.post('/api/build', async (req, res) => {
    console.log(`[DEBUG] /api/build hit with body:`, JSON.stringify(req.body));
    try {
        const { projectPath, projectName, prompt, targetEngine } = req.body;
        if (!projectPath) {
            console.error('[TIGER BUILD] Error: projectPath is missing !');
            return res.status(400).json({ error: 'projectPath is required' });
        }

        const safeProjectPath = assertAllowedBaseDir(projectPath);
        const missingArtifacts = getMissingNucleusArtifacts(safeProjectPath);
        if (missingArtifacts.length > 0) {
            return res.status(400).json({
                error: 'Stage 1 incomplete: required Nucleus artifacts are missing',
                missingArtifacts
            });
        }

        console.log(`[TIGER BUILD] Build requested for: "${safeProjectPath}" (${projectName} | stack=${targetEngine || 'stack'})`);
        await generateProjectBuild(safeProjectPath, projectName || 'project', prompt || '', res, targetEngine || 'stack');

    } catch (error) {
        console.error('[TIGER BUILD] Route error:', error);
        if (!res.headersSent) {
            const status = error.statusCode || 500;
            res.status(status).json({ error: 'Build failed: ' + error.message });
        }
    }
});

// --- RETRO-FIT ENDPOINTS ---

const fsp = fs.promises; // Use the fs defined at top of file

// Recursive function to scan directory
async function getFileTree(dirPath, baseDir) {
    const files = await fsp.readdir(dirPath, { withFileTypes: true });
    const nodes = [];

    const ignoredDirs = ['node_modules', '.git', 'dist', 'build', '.next', '.expo', 'out', 'coverage', 'temp_extract', '$RECYCLE.BIN', 'System Volume Information'];
    for (const file of files) {
        if (ignoredDirs.includes(file.name)) continue;

        const fullPath = path.join(dirPath, file.name);
        const relativePath = path.relative(baseDir, fullPath);

        if (file.isDirectory()) {
            nodes.push({
                name: file.name,
                path: relativePath,
                type: 'directory',
                children: await getFileTree(fullPath, baseDir)
            });
        } else {
            nodes.push({
                name: file.name,
                path: relativePath,
                type: 'file'
            });
        }
    }
    return nodes;
}

app.post('/api/create-project', async (req, res) => {
    const { projectName } = req.body;
    try {
        if (!projectName) return res.status(400).json({ error: "Nom du projet manquant" });
        if (projectName.includes('..') || projectName.includes('/') || projectName.includes('\\')) {
            return res.status(400).json({ error: 'Nom de projet invalide' });
        }
        const projectPath = path.join(WORKSPACE_ROOT, 'projects', projectName.trim());
        await fsp.mkdir(projectPath, { recursive: true });
        res.json({ success: true, path: projectPath });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/scan', async (req, res) => {
    const { projectPath, silent } = req.body;
    const isSilent = silent === true || silent === 'true';
    if (!isSilent) console.log(`[SCAN] Tentative de scan : "${projectPath}"`);
    try {
        if (!projectPath) return res.status(400).json({ error: "Chemin manquant" });
        const absolutePath = path.isAbsolute(projectPath) ? projectPath : path.resolve(projectPath);
        assertAllowedBaseDir(absolutePath);
        if (!isSilent) console.log(`[SCAN] Chemin absolu résolu : "${absolutePath}"`);

        if (!fs.existsSync(absolutePath)) {
            console.error(`[SCAN] Erreur : Le dossier n'existe pas : "${absolutePath}"`);
            return res.status(404).json({ error: "Le dossier spécifié n'existe pas." });
        }

        const stat = fs.statSync(absolutePath);
        if (!stat.isDirectory()) {
            console.log(`[SCAN] Fichier seul détecté : "${absolutePath}"`);
            const fileName = path.basename(absolutePath);
            const parentDir = path.dirname(absolutePath);

            // Initialisation du dossier .tiger dans le dossier parent du fichier
            const tigerPath = path.join(parentDir, '.tiger');
            try { await fsp.mkdir(tigerPath, { recursive: true }); } catch (e) { }

            const tree = [{
                name: fileName,
                path: fileName,
                type: 'file'
            }];
            return res.json({ tree, root: parentDir });
        }

        // Initialisation du dossier .tiger si inexistant (Sauf pour les dossiers racines de la Forge)
        const isRootFolder = absolutePath.endsWith('projects') || absolutePath.endsWith('staks-build') || absolutePath.endsWith('forge-backend');
        const tigerPath = path.join(absolutePath, '.tiger');
        const skillsPath = path.join(tigerPath, 'skills');
        const missionsFile = path.join(tigerPath, 'missions.json');

        if (!isRootFolder) {
            try {
                await fsp.mkdir(tigerPath, { recursive: true });
                await fsp.mkdir(skillsPath, { recursive: true });
                if (!await fsp.access(missionsFile).then(() => true).catch(() => false)) {
                    await fsp.writeFile(missionsFile, JSON.stringify([], null, 2));
                }
            } catch (e) {
                console.warn("[SCAN] Alerte .tiger :", e.message);
            }
        }

        if (!isSilent) console.log(`[SCAN] Lancement du parcours récursif pour : "${absolutePath}"`);
        const tree = await getFileTree(absolutePath, absolutePath);
        if (!isSilent) console.log(`[SCAN] Scan terminé. Éléments trouvés : ${tree.length}`);
        res.json({ tree, root: absolutePath });
    } catch (err) {
        console.error("[SCAN] Erreur Critique :", err.message);
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/save-mission', async (req, res) => {
    const { rootPath, mission } = req.body;
    console.log(`[MISSION] Requête reçue pour rootPath: "${rootPath}"`);
    try {
        if (!rootPath) throw new Error("rootPath manquant dans la requête");
        const safeRoot = assertAllowedBaseDir(rootPath);
        if (!mission) throw new Error("Données de mission manquantes");

        const tigerPath = path.join(safeRoot, '.tiger');
        const missionsFile = path.join(tigerPath, 'missions.json');
        const skillsPath = path.join(tigerPath, 'skills');

        console.log(`[MISSION] Préparation des dossiers dans: "${tigerPath}"`);
        await fsp.mkdir(tigerPath, { recursive: true });
        await fsp.mkdir(skillsPath, { recursive: true });

        let missions = [];
        if (fs.existsSync(missionsFile)) {
            try {
                const rawContent = await fsp.readFile(missionsFile, 'utf8');
                missions = JSON.parse(rawContent);
                console.log(`[MISSION] ${missions.length} missions chargées depuis l'existant.`);
            } catch (e) {
                console.error("[MISSION] Erreur lecture missions.json:", e.message);
                missions = [];
            }
        } else {
            console.log("[MISSION] Nouveau fichier missions.json sera créé.");
        }

        missions.unshift(mission);
        await fsp.writeFile(missionsFile, JSON.stringify(missions, null, 2));
        console.log("[MISSION] Index mis à jour.");

        const skillName = `MISSION_${mission.id}.md`;
        const skillContent = `# Delta-Skill Mission: ${mission.title}\n\n**Date**: ${mission.timestamp}\n**Scope**: ${mission.scope?.join(', ') || 'N/A'}\n\n## Instructions\n${mission.instructions || 'Refactoring direct.'}`;
        await fsp.writeFile(path.join(skillsPath, skillName), skillContent);
        console.log(`[MISSION] Artifact créé : ${skillName}`);

        res.json({ success: true, skillFile: skillName });
    } catch (err) {
        console.error("[MISSION_ERROR] Failure:", err.stack);
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/load-missions', async (req, res) => {
    const { rootPath, silent } = req.body;
    const isSilent = silent === true || silent === 'true';
    if (!isSilent) console.log(`[LOAD_MISSIONS] Chargement pour: "${rootPath}"`);
    try {
        if (!rootPath) return res.json({ missions: [] });
        const safeRoot = assertAllowedBaseDir(rootPath);
        const missionsFile = path.join(safeRoot, '.tiger', 'missions.json');
        if (!fs.existsSync(missionsFile)) return res.json({ missions: [] });

        const content = await fsp.readFile(missionsFile, 'utf8');
        const missions = JSON.parse(content);
        if (!isSilent) console.log(`[LOAD_MISSIONS] ${missions.length} missions trouvées.`);
        res.json({ missions });
    } catch (err) {
        if (!isSilent) console.error("[LOAD_MISSIONS_ERROR]", err.message);
        if (err.statusCode) {
            return res.status(err.statusCode).json({ error: err.message });
        }
        res.json({ missions: [] });
    }
});

app.post('/api/read-file', async (req, res) => {
    const { filePath, rootPath } = req.body;
    try {
        const { target } = resolveSafeTarget(rootPath, filePath, 'filePath');
        const content = await fsp.readFile(target, 'utf8');
        res.json({ content });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.get('/api/browse-folder', (req, res) => {
    const { exec } = require('child_process');
    console.log("Sélecteur de dossier sollicité...");
    // Options: 0x01 (BIF_RETURNONLYFSDIRS) | 0x10 (BIF_EDITBOX) | 0x40 (BIF_NEWDIALOGSTYLE)
    const psCommand = `powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$app = New-Object -ComObject Shell.Application; $folder = $app.BrowseForFolder(0, 'EditQuest : Sélectionnez votre dossier de projet', 0x40, 0); if ($folder) { $folder.Self.Path } else { 'CANCEL' }"`;

    exec(psCommand, (error, stdout, stderr) => {
        if (error) {
            console.error("Erreur Sélecteur :", error.message);
            return res.status(500).json({ error: error.message });
        }
        const selectedPath = stdout.trim();
        console.log("Chemin sélectionné :", selectedPath);
        if (!selectedPath || selectedPath === 'CANCEL') return res.json({ cancelled: true });
        res.json({ path: selectedPath });
    });
});

app.post('/api/create-file', async (req, res) => {
    const { filePath, rootPath } = req.body;
    try {
        const { target } = resolveSafeTarget(rootPath, filePath, 'filePath');
        if (fs.existsSync(target)) {
            return res.status(400).json({ error: "Le fichier existe déjà." });
        }
        await fsp.mkdir(path.dirname(target), { recursive: true });
        await fsp.writeFile(target, '', 'utf8');
        res.json({ success: true });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/create-folder', async (req, res) => {
    const { folderPath, rootPath } = req.body;
    try {
        const { target } = resolveSafeTarget(rootPath, folderPath, 'folderPath');
        if (fs.existsSync(target)) {
            return res.status(400).json({ error: "Le dossier existe déjà." });
        }
        await fsp.mkdir(target, { recursive: true });
        res.json({ success: true });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/save-file', async (req, res) => {
    const { filePath, rootPath, content } = req.body;
    try {
        const { target } = resolveSafeTarget(rootPath, filePath, 'filePath');
        await fsp.writeFile(target, content, 'utf8');
        res.json({ success: true });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/refactor-file', async (req, res) => {
    const { rootPath, filePath, instruction, projectContext } = req.body;
    try {
        if (!instruction || !String(instruction).trim()) {
            return res.status(400).json({ error: 'Instruction manquante' });
        }
        const { target } = resolveSafeTarget(rootPath, filePath, 'filePath');
        const currentContent = await fsp.readFile(target, 'utf8');

        if (currentContent.length > 120000) {
            return res.status(400).json({ error: 'Fichier trop volumineux pour refactor automatique' });
        }

        const nextContent = await refactorFileWithTiger({
            instruction,
            filePath,
            currentContent,
            projectContext: projectContext || {}
        });

        await fsp.writeFile(target, nextContent, 'utf8');
        res.json({ success: true, filePath, content: nextContent });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/generate-file', async (req, res) => {
    const { rootPath, filePath, instruction, projectContext, overwrite } = req.body;
    try {
        if (!instruction || !String(instruction).trim()) {
            return res.status(400).json({ error: 'Instruction manquante' });
        }
        const { target } = resolveSafeTarget(rootPath, filePath, 'filePath');

        const exists = fs.existsSync(target);
        if (exists && overwrite !== true) {
            return res.status(400).json({ error: 'Le fichier existe déjà (overwrite requis)' });
        }

        const content = await generateFileWithTiger({
            instruction,
            filePath,
            projectContext: projectContext || {}
        });

        await fsp.mkdir(path.dirname(target), { recursive: true });
        await fsp.writeFile(target, content, 'utf8');
        res.json({ success: true, filePath, content });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/delete-item', async (req, res) => {
    const { path: itemPath, rootPath } = req.body;
    try {
        const { target } = resolveSafeTarget(rootPath, itemPath, 'path');
        const stats = await fsp.stat(target);
        if (stats.isDirectory()) {
            await fsp.rm(target, { recursive: true, force: true });
        } else {
            await fsp.unlink(target);
        }
        res.json({ success: true });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/rename-item', async (req, res) => {
    const { oldPath, newPath, rootPath } = req.body;
    try {
        const { safeRoot, target: fullOldPath } = resolveSafeTarget(rootPath, oldPath, 'oldPath');
        const { target: fullNewPath } = resolveSafeTarget(safeRoot, newPath, 'newPath');
        await fsp.mkdir(path.dirname(fullNewPath), { recursive: true });
        await fsp.rename(fullOldPath, fullNewPath);
        res.json({ success: true });
    } catch (err) {
        const status = err.statusCode || 500;
        res.status(status).json({ error: err.message });
    }
});

app.post('/api/snapshot', async (req, res) => {
    const { exec } = require('child_process');
    const snapshotScript = path.join(WORKSPACE_ROOT, 'nucleus', '_secure_forge_snapshot.ps1');
    if (!fs.existsSync(snapshotScript)) {
        return res.status(500).json({ error: 'Snapshot script not found in nucleus' });
    }
    exec(`powershell -ExecutionPolicy Bypass -File "${snapshotScript}"`, (error, stdout, stderr) => {
        if (error) {
            console.error(`exec error: ${error}`);
            return res.status(500).json({ error: error.message });
        }
        res.json({ success: true, output: stdout });
    });
});

// ── Research Gate ────────────────────────────────────────────────────────────
app.post('/api/research', async (req, res) => {
    const { query, count = 10 } = req.body || {};
    if (!query || typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({ error: 'query is required' });
    }
    if (!process.env.BRAVE_API_KEY) {
        return res.status(503).json({
            error: 'ResearchGate unavailable: BRAVE_API_KEY not configured',
            hint: 'Add BRAVE_API_KEY to services/forge-backend/.env (get key at https://api.search.brave.com/app/keys)'
        });
    }
    try {
        const result = await rawSearch(query.trim(), Math.min(Number(count) || 10, 20));
        res.json(result);
    } catch (e) {
        console.error('[/api/research]', e.message);
        res.status(500).json({ error: e.message });
    }
});

app.delete('/api/research/cache', (req, res) => {
    clearResearchCache();
    res.json({ success: true, message: 'Research cache cleared' });
});

if (require.main === module) {
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = { app };
