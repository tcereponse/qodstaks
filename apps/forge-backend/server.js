
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
const multer = require('multer');
const fs = require('fs');
const AdmZip = require('adm-zip');
const { generateProjectZip, generateProjectBuild, solveTigerChat, refactorFileWithTiger, generateFileWithTiger, generateDeltaMission } = require('./src/aiService');
const { rawSearch, clearCache: clearResearchCache } = require('./src/researchGate');
const { runAutonomyPipeline } = require('./src/autonomy/tigerOrchestrator');
const { archiveAfterPipeline } = require('./src/autonomy/sopArchiver');
const InspirationAuditor = require('./src/inspirationAuditor');
const ConsistencyService = require('./src/consistencyService');
const ComposerService = require('./src/composerService');
const MerkleService = require('./src/merkleService');
const ASTService = require('./src/astService');
const WorktreeService = require('./src/worktreeService');
const UIDoctorService = require('./src/uiDoctorService');
const CognitiveService = require('./src/cognitiveService');
const multiLlmRouter = require('./src/multiLlmRouter');
const TigerBrainService = require('./src/TigerBrainService');
const SupabaseService = require('./src/supabaseService');

// 🐯 Mini Dors — Tiger AI Capabilities (Phase 1)
const webService = require('./src/services/webService');
const skillInterceptor = require('./src/services/skillInterceptor');
const { CACHES, getCacheStats } = require('./src/services/smartCache');
const { transcribeAudio, generateSpeech, AudioService } = require('./src/services/audioService');
const messageHistory = require('./src/services/messageHistory');
const pakoCompressor = require('./src/services/pakoCompressor');
const apiKeyManager = require('./src/services/apiKeyManager');
const { requireAuth, optionalAuth, loginHandler, createToken, AUTH_DISABLED } = require('./src/services/jwtAuth');

require('dotenv').config();

// ── Global Latency Tracker ──
let _lastAiLatency = 0;
let _totalRequests = 0;
let _totalErrors = 0;
const _serverStartTime = Date.now();


const app = express();
const PORT = process.env.PORT || 3000;

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..');
const DEFAULT_ALLOWED_BASE_DIRS = [
    'E:\\'
].map(dir => path.resolve(dir));

const ALLOWED_BASE_DIRS = (process.env.FORGE_ALLOWED_BASE_DIRS || '')
    .split(';')
    .map(p => p.trim())
    .filter(Boolean)
    .map(p => path.resolve(p));

if (ALLOWED_BASE_DIRS.length === 0) {
    ALLOWED_BASE_DIRS.push(...DEFAULT_ALLOWED_BASE_DIRS);
}

// CRITICAL: Protection du dossier source e:\Qodstaks (ASSOUPLI À LA DEMANDE DE L'UTILISATEUR)
const FORBIDDEN_ROOTS = [
    // path.resolve(WORKSPACE_ROOT) // e:\Qodstaks (Désactivé)
];

const ALLOWED_EXCEPTIONS = [
    // NOTE: keep build outputs accessible even though they live under WORKSPACE_ROOT.
    path.join(WORKSPACE_ROOT, 'staks-build')
].map(p => path.resolve(p));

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

    // 1. Vérifier si c'est une exception autorisée (même si dans une zone interdite)
    const isException = ALLOWED_EXCEPTIONS.some(exc => isPathWithin(exc, normalized));

    // 2. Vérifier l'interdiction formelle (Denylist)
    const isForbidden = FORBIDDEN_ROOTS.some(forbidden => isPathWithin(forbidden, normalized));

    if (isForbidden && !isException) {
        console.warn(`[SECURITY] Accès au dossier protégé par l'utilisateur: ${normalized}`);
        // Désactivation du blocage strict pour permettre l'accès total à E:/
        // const err = new Error(`Accès refusé. Le dossier \`${normalized}\` fait partie du coeur système protégé.`);
        // err.statusCode = 403;
        // throw err;
    }

    // 3. Vérifier la Whitelist (doit être dans E:\ par défaut maintenant)
    const isAllowed = ALLOWED_BASE_DIRS.some((baseDir) => isPathWithin(baseDir, normalized));
    if (!isAllowed) {
        const err = new Error(
            `Root path is not allowed. Configure FORGE_ALLOWED_BASE_DIRS (semicolon-separated) or use a subpath of: ${ALLOWED_BASE_DIRS.join(
                ' | '
            )}`
        );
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

// Projects must live under E:\ but outside the protected WORKSPACE_ROOT (e.g. outside E:\Qodstaks)
const DEFAULT_FORGE_PROJECTS_ROOT = path.join('E:\\', 'Qodstaks', 'services', 'forge-backend', 'projects');
const FORGE_PROJECTS_ROOT = (() => {
    const configured = (process.env.FORGE_PROJECTS_ROOT || '').trim();
    const candidate = configured || DEFAULT_FORGE_PROJECTS_ROOT;
    const resolved = path.resolve(candidate);
    // Reuse the same allow/deny rules as any other file-system access.
    return assertAllowedBaseDir(resolved);
})();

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
        '--- FULL PROJECT SCOPE ---',
        `Project Name: ${projectName}`,
        `Business & Technical Objective: ${objective}`,
        'External Documentation:',
        docsSection,
        '',
        'IMPORTANT: Generate the COMPLETE product as described above. Do NOT limit to a foundation or MVP only. Cover ALL features explicitly mentioned: UI, backend, integrations, auth, payments, notifications, SDK/widget, audio, etc.'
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
    sseClients.forEach(client => {
        try {
            client.res.write(`data: ${data}\n\n`);
        } catch (e) {
            console.error(`[SSE] Failed to send to client ${client.id}:`, e.message);
            sseClients.delete(client);
        }
    });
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
        '[Wave',
        'Phase',
        'FORGED',
        'Recovery',
        'Scan',
        'Generating',
        'generated',
        'Project forged',
        'INITIATING PROJECT',
        'Documentation complete',
        'Injecting Physical',
        'Alpha-Skills',
        'Adding Scaffold',
        'Canonical structure',
        'Artifacts complete',
        'files created',
        'files written',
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

// --- Gateway proxy (Admin audit/settings) ---
// forge-ui proxies /api -> forge-backend; we forward sensitive admin calls to the Tiger Gateway.
const GATEWAY_URL = process.env.GATEWAY_URL || 'http://localhost:18789';

app.post('/api/login', async (req, res) => {
    try {
        const resp = await fetch(`${GATEWAY_URL}/api/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ password: (req.body || {}).password })
        });

        const contentType = resp.headers.get('content-type') || 'application/json';
        const text = await resp.text();
        res.status(resp.status).type(contentType).send(text);
    } catch (error) {
        res.status(502).json({ success: false, error: 'Gateway unreachable' });
    }
});

app.get('/api/audit/actions', async (req, res) => {
    try {
        const limit = req.query && req.query.limit ? String(req.query.limit) : '200';
        const url = `${GATEWAY_URL}/api/audit/actions?limit=${encodeURIComponent(limit)}`;

        const resp = await fetch(url, {
            method: 'GET',
            headers: {
                authorization: req.headers.authorization || ''
            }
        });

        const contentType = resp.headers.get('content-type') || 'application/json';
        const text = await resp.text();
        res.status(resp.status).type(contentType).send(text);
    } catch (error) {
        res.status(502).json({ success: false, error: 'Gateway unreachable' });
    }
});

// ── 🐯 Tiger Chat — Enhanced with SkillInterceptor + Tiger Actions + History ──
app.post('/api/chat', async (req, res) => {
    try {
        const { message, projectPath, projectContext } = req.body;
        if (!message) return res.status(400).json({ error: 'Message required' });

        _totalRequests++;
        console.log(`[TIGER CHAT] 🐯 Message reçu: "${String(message).slice(0, 80)}..."`);

        // ── Enregistrer le message utilisateur dans l'historique ──
        messageHistory.push({
            role: 'user',
            content: message,
            source: projectContext?.source || 'web',
            projectPath: projectPath || null
        });

        // ── Mini Dor #2: SkillInterceptor — Bypass cognitif pré-IA ──
        const skillResult = await skillInterceptor.intercept(message);
        if (skillResult) {
            console.log(`[TIGER CHAT] 🧠 Skill intercepté: ${skillResult.skill} → ${skillResult.action}`);
            // Enregistrer la réponse skill dans l'historique
            messageHistory.push({
                role: 'assistant',
                content: skillResult.content,
                source: 'skill-interceptor',
                projectPath: projectPath || null,
                meta: { skill: skillResult.skill, action: skillResult.action }
            });
            return res.json({
                reply: skillResult.content,
                skillUsed: skillResult.skill,
                action: skillResult.action,
                source: 'skill-interceptor'
            });
        }

        // ── IA normale via solveTigerChat ──
        const startTime = Date.now();
        const reply = await solveTigerChat(message, projectPath || '', projectContext || {});
        const latency = Date.now() - startTime;
        _lastAiLatency = latency;

        // ── Mini Dor #1: Tiger Actions — Exécution des actions dans la réponse IA ──
        const executedActions = await skillInterceptor.handleTigerActions(reply);
        if (executedActions.length > 0) {
            console.log(`[TIGER CHAT] ⚡ ${executedActions.length} Tiger action(s) exécutée(s):`, executedActions.map(a => a.type).join(', '));
        }

        // Enregistrer la réponse IA dans l'historique
        messageHistory.push({
            role: 'assistant',
            content: reply,
            source: 'ai',
            projectPath: projectPath || null,
            meta: { latency, actions: executedActions.length > 0 ? executedActions : undefined }
        });

        // Background Recording (non-blocking)
        SupabaseService.recordMission({
            instruction: message,
            status: 'chat',
            projectPath: projectPath || 'unknown',
            result: typeof reply === 'string' ? reply : JSON.stringify(reply)
        }).catch(err => console.error('🐯 [DB] Chat record failed:', err.message));

        res.json({
            reply,
            latency,
            actions: executedActions.length > 0 ? executedActions : undefined,
            source: 'ai'
        });
    } catch (error) {
        _totalErrors++;
        res.status(500).json({ error: error.message });
    }
});

// ── Mini Dor #4: STT — Transcription Audio ────────────────────────────────
app.post('/api/audio/transcribe', async (req, res) => {
    try {
        const { audio, mimeType } = req.body;
        if (!audio) return res.status(400).json({ error: 'Missing audio data' });

        const audioBuffer = Buffer.from(String(audio), 'base64');
        const validation = AudioService.validateAudio(audioBuffer);
        if (!validation.valid) {
            return res.status(400).json({ error: validation.error });
        }

        const transcription = await transcribeAudio(audioBuffer, mimeType || 'audio/mp4');

        if (!transcription) {
            return res.status(422).json({ error: 'Transcription failed — empty or invalid audio' });
        }

        let aiReply = null, audioResponse = null;
        if (req.body.respondWithAI) {
            aiReply = await solveTigerChat(transcription, '', {});
            const speechBuf = await generateSpeech(aiReply);
            if (speechBuf) audioResponse = speechBuf.toString('base64');
        }

        res.json({ success: true, transcription, aiReply, audioBase64: audioResponse });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ── Mini Dor #5: Cache Stats ──────────────────────────────────────────────
app.get('/api/cache/stats', (req, res) => {
    res.json({ success: true, caches: getCacheStats(), timestamp: new Date().toISOString() });
});

app.post('/api/cache/clear', (req, res) => {
    const { name } = req.body || {};
    if (name && CACHES[name]) { CACHES[name].clear(); return res.json({ success: true, cleared: name }); }
    Object.values(CACHES).forEach(c => c.clear());
    clearResearchCache();
    res.json({ success: true, cleared: 'all' });
});

// ── Mini Dor #6: Message History ─────────────────────────────────────────
app.get('/api/history', (req, res) => {
    const n = parseInt(req.query.n || '50', 10);
    const source = req.query.source || null;
    const role = req.query.role || null;
    const projectPath = req.query.projectPath || null;
    const filter = {};
    if (source) filter.source = source;
    if (role) filter.role = role;
    if (projectPath) filter.projectPath = projectPath;
    res.json({ messages: messageHistory.get(n, filter), stats: messageHistory.stats() });
});

app.post('/api/history/clear', (req, res) => {
    messageHistory.clear();
    res.json({ success: true });
});

// ── Mini Dor #7: API Key Manager ───────────────────────────────────────────
app.get('/api/keys', async (req, res) => {
    try {
        const keys = await apiKeyManager.listKeys();
        res.json({ success: true, providers: keys });
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.post('/api/keys/:provider', async (req, res) => {
    try {
        const { provider } = req.params;
        const { apiKey } = req.body || {};
        if (!apiKey) return res.status(400).json({ error: 'apiKey requis' });
        const validation = apiKeyManager.validateKeyFormat(provider, apiKey);
        if (!validation.valid) return res.status(400).json({ error: validation.error });
        const result = await apiKeyManager.setKey(provider, apiKey);
        res.json(result);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

app.delete('/api/keys/:provider', async (req, res) => {
    try {
        const result = await apiKeyManager.deleteKey(req.params.provider);
        res.json(result);
    } catch (err) { res.status(500).json({ error: err.message }); }
});

// ── Mini Dor #7.5: Auth JWT ──────────────────────────────────────────────────
app.post('/api/auth/login', loginHandler);
app.get('/api/auth/status', (req, res) => {
    res.json({ authEnabled: !AUTH_DISABLED, mode: AUTH_DISABLED ? 'dev-bypass' : 'jwt' });
});

// ── WhatsApp Proxy (vers Gateway :18789) ────────────────────────────────────
const GATEWAY_BASE = process.env.GATEWAY_URL || 'http://localhost:18789';

app.get('/api/whatsapp/status', async (req, res) => {
    try {
        const resp = await fetch(`${GATEWAY_BASE}/api/whatsapp/status`, { signal: AbortSignal.timeout(3000) });
        const data = await resp.json();
        res.json(data);
    } catch {
        res.json({ connected: false, error: 'Gateway WhatsApp non joignable' });
    }
});

app.post('/api/whatsapp/send', async (req, res) => {
    try {
        const { to, message } = req.body || {};
        if (!to || !message) return res.status(400).json({ error: 'to + message requis' });
        const resp = await fetch(`${GATEWAY_BASE}/api/whatsapp/send`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ to, message })
        });
        const data = await resp.json();
        res.json(data);
    } catch (err) {
        res.status(502).json({ error: 'Gateway WhatsApp non joignable', detail: err.message });
    }
});

// ── Mini Dor #1: Web Actions directes via API ─────────────────────────────
app.post('/api/actions/open-url', async (req, res) => {
    const { url } = req.body || {};
    if (!url) return res.status(400).json({ error: 'url required' });
    const result = await webService.openUrl(url);
    res.json(result);
});

app.post('/api/actions/open-app', async (req, res) => {
    const { app: appName } = req.body || {};
    if (!appName) return res.status(400).json({ error: 'app required' });
    const result = await webService.launchApp(appName);
    res.json(result);
});

app.post('/api/actions/search-yt', async (req, res) => {
    const { query } = req.body || {};
    if (!query) return res.status(400).json({ error: 'query required' });
    const result = await webService.searchYouTube(query);
    res.json(result);
});

app.post('/api/actions/open-ide', async (req, res) => {
    const { path: projectPath, ide } = req.body || {};
    if (!projectPath) return res.status(400).json({ error: 'path required' });
    const result = await webService.openInIde(projectPath, ide || 'cursor');
    res.json(result);
});

app.post('/api/actions/close-browser', async (req, res) => {
    const { pattern } = req.body || {};
    const result = await webService.closeBrowser(pattern || null);
    res.json(result);
});

// ── Status enrichi avec Latency Tracker ──────────────────────────────────────
app.get('/api/status', (req, res) => {
    res.json({
        status: 'ok',
        version: '2.0.0-tiger',
        uptime: Math.round((Date.now() - _serverStartTime) / 1000),
        latency: { lastAi: _lastAiLatency },
        requests: { total: _totalRequests, errors: _totalErrors },
        cache: getCacheStats(),
        history: messageHistory.stats(),
        pako: pakoCompressor.getStats(),
        auth: { disabled: AUTH_DISABLED },
        capabilities: [
            'webService', 'skillInterceptor', 'smartCache', 'audioSTT',
            'audioTTS', 'messageHistory', 'pakoCompression', 'apiKeyManager',
            'jwtAuth', 'whatsappProxy', 'tigerActions'
        ],
        timestamp: new Date().toISOString()
    });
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
        const { prompt, instruction, projectName, targetEngine, isComplex, scoping, requiredFeatures, projectPath, projectContext } = req.body;

        // Cas 1: Delta-Mission (Instruction sur un projet existant)
        if (instruction && projectPath) {
            console.log(`[FORGE] Routing instruction to TigerBrainService: "${instruction}"`);
            const result = await TigerBrainService.processMessage({
                message: instruction,
                projectPath,
                context: projectContext || {}
            });
            return res.json(result);
        }

        if (!prompt && !instruction) {
            return res.status(400).json({ error: 'Prompt or instruction is required' });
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

        const features = Array.isArray(requiredFeatures) ? requiredFeatures : [];
        const inspirationPath = req.body.inspirationPath || null;
        const inspirationFilters = req.body.inspirationFilters || ['design', 'features', 'services', 'others'];

        let inspirationContext = "";
        if (inspirationPath) {
            try {
                const auditor = new InspirationAuditor(assertAllowedBaseDir(inspirationPath), inspirationFilters);
                inspirationContext = await auditor.audit();
                console.log(`[FORGE] Inspiration context extracted from: ${inspirationPath} with filters: ${inspirationFilters.join(',')}`);
            } catch (e) {
                console.warn(`[FORGE] Failed to audit inspiration project: ${e.message}`);
            }
        }

        console.log(`[FORGE] Received prompt: "${prompt}" (Project: ${projectName}, Engine: ${targetEngine}, Complex: ${isComplex}, Features: ${features.join(',') || 'none'}, Inspiration: ${inspirationPath || 'none'}, Filters: ${inspirationFilters.join(',')})`);

        // Les headers JSON et X-Project-Path sont maintenant gérés dans aiService
        await generateProjectZip(scopedPrompt, res, [], {
            projectName,
            targetEngine,
            isComplex,
            requiredFeatures: features,
            inspirationContext
        });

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

// --- UI/UX CANVAS AUTO-WIRING ---
app.post('/api/canvas-assist', async (req, res) => {
    try {
        const { nodes } = req.body;
        if (!nodes || !Array.isArray(nodes)) {
            return res.status(400).json({ error: 'nodes array is required' });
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

        const aiResponse = await multiLlmRouter.query(prompt);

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
        res.json({ patches: Array.isArray(patches) ? patches : [] });

    } catch (error) {
        console.error('[CANVAS-ASSIST] Route error:', error);
        res.status(500).json({ error: error.message });
    }
});

// --- RETRO-FIT ENDPOINTS ---

// ── On-Demand Autonomy Pipeline ──────────────────────────────────────────────
// GET /api/autonomy/run?projectPath=<nucleus_project_root>
// Streams SSE events: {type:'autonomy', phase, status, ...} and {type:'log', message}
app.get('/api/autonomy/run', async (req, res) => {
    const projectPath = String(req.query.projectPath || '').trim();
    if (!projectPath) {
        return res.status(400).json({ error: 'projectPath is required' });
    }

    let safeProjectPath;
    try {
        safeProjectPath = assertAllowedBaseDir(projectPath);
    } catch (e) {
        return res.status(403).json({ error: e.message });
    }

    // SSE headers
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no');
    res.flushHeaders();

    const sendSSE = (data) => {
        try { res.write(`data: ${JSON.stringify(data)}\n\n`); } catch (e) { /* closed */ }
    };

    sendSSE({ type: 'log', message: '[AUTONOMY] Démarrage pipeline on-demand...' });

    const staksBuildRoot = path.join(WORKSPACE_ROOT, 'staks-build');

    const isSamePath = (a, b) => path.resolve(String(a || '')).toLowerCase() === path.resolve(String(b || '')).toLowerCase();
    const isInsidePath = (candidate, base) => {
        const rel = path.relative(path.resolve(base), path.resolve(candidate));
        return !!rel && !rel.startsWith('..') && !path.isAbsolute(rel);
    };

    // Detect specsPath
    let specsPath = path.join(safeProjectPath, 'specs');

    // Detect buildPath via direct staks-build selection, manifest, or scan
    let buildPath = null;

    // If caller selected a direct project folder inside staks-build, use it immediately.
    if (isInsidePath(safeProjectPath, staksBuildRoot) && fs.existsSync(path.join(safeProjectPath, 'package.json'))) {
        buildPath = safeProjectPath;
        sendSSE({ type: 'log', message: `[AUTONOMY] Mode direct: dossier build sélectionné (${buildPath})` });
    }

    // If caller selected staks-build root, auto-pick the most recent child build folder.
    if (!buildPath && isSamePath(safeProjectPath, staksBuildRoot) && fs.existsSync(staksBuildRoot)) {
        const candidates = fs.readdirSync(staksBuildRoot, { withFileTypes: true })
            .filter((entry) => entry.isDirectory())
            .map((entry) => path.join(staksBuildRoot, entry.name))
            .filter((dir) => fs.existsSync(path.join(dir, 'package.json')));

        candidates.sort((a, b) => {
            const aMtime = fs.statSync(a).mtimeMs;
            const bMtime = fs.statSync(b).mtimeMs;
            return bMtime - aMtime;
        });

        if (candidates.length > 0) {
            buildPath = candidates[0];
            sendSSE({ type: 'log', message: `[AUTONOMY] Mode direct: projet build auto-sélectionné (${path.basename(buildPath)})` });
        }
    }

    try {
        const manifestPath = path.join(safeProjectPath, 'nuclear_manifest.json');
        if (fs.existsSync(manifestPath)) {
            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, ''));
            if (manifest.meta?.buildOutput) {
                buildPath = String(manifest.meta.buildOutput).replace(/\//g, path.sep);
            }
        }
    } catch (e) { /* ignore */ }

    // Fallback: scan staks-build for folder matching project name
    if (!buildPath || !fs.existsSync(buildPath)) {
        if (fs.existsSync(staksBuildRoot)) {
            const projectDirName = path.basename(safeProjectPath).toLowerCase().replace(/[^a-z0-9]/g, '_');
            const entries = fs.readdirSync(staksBuildRoot);
            const match = entries.find(e => {
                const lower = e.toLowerCase();
                return lower.startsWith(projectDirName) || lower.includes(projectDirName.slice(0, 6));
            });
            if (match) buildPath = path.join(staksBuildRoot, match);
        }
    }

    if (!buildPath) {
        sendSSE({ type: 'log', message: `[AUTONOMY] ❌ Impossible de localiser le dossier staks-build pour ce projet. Vérifiez que le build a bien été lancé.` });
        sendSSE({ type: 'autonomy', phase: 'complete', status: 'error', error: 'buildPath not found' });
        return res.end();
    }

    if (!fs.existsSync(buildPath)) {
        sendSSE({ type: 'log', message: `[AUTONOMY] ❌ Build path introuvable: ${buildPath}` });
        sendSSE({ type: 'autonomy', phase: 'complete', status: 'error', error: 'buildPath not found' });
        return res.end();
    }

    sendSSE({ type: 'log', message: `[AUTONOMY] Build path: ${buildPath}` });

    if (!fs.existsSync(specsPath)) {
        specsPath = safeProjectPath;
        sendSSE({ type: 'log', message: `[AUTONOMY] Specs path fallback: ${specsPath}` });
    }

    const projectName = path.basename(buildPath || safeProjectPath);

    // SSE stream adapter
    const autonomyStream = {
        write: (chunk) => {
            try {
                const raw = String(chunk).replace(/^data:\s*/, '').replace(/\n\n$/, '');
                res.write(`data: ${raw}\n\n`);
            } catch (e) { /* closed */ }
        }
    };

    req.on('close', () => {
        console.log('[AUTONOMY] SSE client disconnected');
    });

    try {
        await runAutonomyPipeline(projectName, specsPath, buildPath, autonomyStream);
    } catch (e) {
        sendSSE({ type: 'log', message: `[AUTONOMY] ❌ Erreur pipeline: ${e.message}` });
    }

    res.end();
});

// ── Manual SOP Archive ───────────────────────────────────────────────────────
// POST /api/autonomy/archive
// Body: { projectPath, readyToLaunch?, launchCommand?, additionalCommands? }
app.post('/api/autonomy/archive', async (req, res) => {
    const projectPath = String(req.body?.projectPath || '').trim();
    if (!projectPath) {
        return res.status(400).json({ error: 'projectPath is required' });
    }

    let safeProjectPath;
    try {
        safeProjectPath = assertAllowedBaseDir(projectPath);
    } catch (e) {
        return res.status(403).json({ error: e.message });
    }

    const staksBuildRoot = path.join(WORKSPACE_ROOT, 'staks-build');
    const isSamePath = (a, b) => path.resolve(String(a || '')).toLowerCase() === path.resolve(String(b || '')).toLowerCase();
    const isInsidePath = (candidate, base) => {
        const rel = path.relative(path.resolve(base), path.resolve(candidate));
        return !!rel && !rel.startsWith('..') && !path.isAbsolute(rel);
    };

    let specsPath = path.join(safeProjectPath, 'specs');
    let buildPath = null;

    if (isInsidePath(safeProjectPath, staksBuildRoot) && fs.existsSync(path.join(safeProjectPath, 'package.json'))) {
        buildPath = safeProjectPath;
    }

    if (!buildPath && isSamePath(safeProjectPath, staksBuildRoot) && fs.existsSync(staksBuildRoot)) {
        const candidates = fs.readdirSync(staksBuildRoot, { withFileTypes: true })
            .filter((entry) => entry.isDirectory())
            .map((entry) => path.join(staksBuildRoot, entry.name))
            .filter((dir) => fs.existsSync(path.join(dir, 'package.json')))
            .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs);

        if (candidates.length > 0) buildPath = candidates[0];
    }

    try {
        const manifestPath = path.join(safeProjectPath, 'nuclear_manifest.json');
        if (!buildPath && fs.existsSync(manifestPath)) {
            const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, ''));
            if (manifest.meta?.buildOutput) {
                buildPath = String(manifest.meta.buildOutput).replace(/\//g, path.sep);
            }
        }
    } catch (e) {
        console.warn('[AUTONOMY][SOP] Manual archive: manifest parse failed:', e.message);
    }

    if (!buildPath || !fs.existsSync(buildPath)) {
        return res.status(404).json({ error: 'buildPath not found for archive' });
    }

    if (!fs.existsSync(specsPath)) {
        specsPath = safeProjectPath;
    }

    const readyToLaunch = req.body?.readyToLaunch === true;
    const launchCommand = String(req.body?.launchCommand || 'npm run dev');
    const additionalCommands = req.body?.additionalCommands ? String(req.body.additionalCommands) : null;
    const reportPathCandidate = path.join(specsPath, 'AUTONOMY_REPORT.md');

    const archiveCtx = {
        name: path.basename(buildPath),
        specsPath,
        buildPath,
        readyToLaunch,
        launchCommand,
        additionalCommands,
        reportPath: fs.existsSync(reportPathCandidate) ? reportPathCandidate : null,
        archiveTrigger: 'manual',
        phases: {
            audit: { status: 'skip', result: {} },
            gap: { status: 'skip', result: {} },
            dep: { status: 'skip', result: {} },
            env: { status: 'skip', result: {} },
            validate: { status: 'skip', result: { tsErrors: 0, missingEnvVars: [] } },
            complete: { status: 'done', result: { manual: true } }
        }
    };

    try {
        const archive = await archiveAfterPipeline(archiveCtx);
        return res.json({ success: true, ...archive });
    } catch (e) {
        return res.status(500).json({ error: e.message || 'Manual archive failed' });
    }
});

// ── Native Folder-Picker Dialog ────────────────────────────────────────────
// GET /api/folder-dialog?startPath=<optional_initial_path>
// Spawns a PowerShell WinForms FolderBrowserDialog and returns the chosen path.
app.get('/api/folder-dialog', async (req, res) => {
    const startPath = (req.query.startPath || WORKSPACE_ROOT).replace(/"/g, '');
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
}`;
    const { spawn } = require('child_process');
    const proc = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', ps]);
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', (d) => { stdout += d.toString(); });
    proc.stderr.on('data', (d) => { stderr += d.toString(); });
    proc.on('close', () => {
        const chosen = stdout.trim();
        if (chosen) {
            res.json({ path: chosen });
        } else {
            res.json({ path: null, cancelled: true });
        }
    });
    proc.on('error', (e) => {
        res.status(500).json({ error: e.message });
    });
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
        const projectPath = path.join(FORGE_PROJECTS_ROOT, projectName.trim());
        await fsp.mkdir(projectPath, { recursive: true });
        res.json({ success: true, path: projectPath });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

/**
 * Récupère la liste des stacks du Nucleus (Héritage OpenCliw)
 */
app.get('/api/stacks', (req, res) => {
    try {
        const stacksPath = path.join(__dirname, '..', '..', 'nucleus', 'stacks.json');
        if (fs.existsSync(stacksPath)) {
            const stacks = JSON.parse(fs.readFileSync(stacksPath, 'utf8'));
            return res.json({ success: true, stacks });
        }
        res.json({ success: true, stacks: [] });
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

        // Résolution du chemin sécurisé
        let target;
        if (rootPath) {
            ({ target } = resolveSafeTarget(rootPath, filePath, 'filePath'));
        } else {
            // Fallback si pas de rootPath (doit être validé par assertAllowedBaseDir)
            target = path.resolve(filePath);
            assertAllowedBaseDir(target);
        }

        const currentContent = fs.existsSync(target) ? await fs.promises.readFile(target, 'utf8') : '';

        if (currentContent.length > 200000) {
            return res.status(400).json({ error: 'Fichier trop volumineux pour refactor automatique (>200KB)' });
        }

        const nextContent = await refactorFileWithTiger({
            instruction,
            filePath: path.basename(target),
            currentContent,
            projectContext: projectContext || {}
        });

        // Utilisation du ComposerService pour une écriture transactionnelle (Atomicité)
        const result = await ComposerService.applyChanges([
            { path: target, newContent: nextContent, originalContent: currentContent }
        ]);

        if (!result.success) {
            return res.status(500).json({ error: "Échec de l'écriture atomique", details: result.errors });
        }

        res.json({
            success: true,
            filePath: target,
            content: nextContent,
            reply: `✅ Fichier refactorisé avec succès par Tiger (Atomic Write)`
        });
    } catch (err) {
        console.error("[REFACTOR] Error:", err.message);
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
            hint: 'Add BRAVE_API_KEY to apps/forge-backend/.env (get key at https://api.search.brave.com/app/keys)'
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

// Route d'audit d'inspiration
app.post('/api/audit-inspiration', async (req, res) => {
    try {
        const { inspirationPath } = req.body;
        if (!inspirationPath) return res.status(400).json({ error: 'inspirationPath is required' });

        const auditor = new InspirationAuditor(assertAllowedBaseDir(inspirationPath));
        const context = await auditor.audit();
        res.json({ context });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Liste les projets disponibles pour l'inspiration
app.get('/api/list-projects', async (req, res) => {
    try {
        const projectsDir = FORGE_PROJECTS_ROOT;
        const staksBuildDir = path.join(WORKSPACE_ROOT, 'staks-build');

        const list = [];
        const seenPaths = new Set();

        const scan = async (baseDir, type) => {
            if (!fs.existsSync(baseDir)) return;
            const entries = await fsp.readdir(baseDir, { withFileTypes: true });
            for (const entry of entries) {
                if (entry.isDirectory()) {
                    const fullPath = path.resolve(baseDir, entry.name);
                    if (seenPaths.has(fullPath)) continue;

                    const manifestPath = path.join(fullPath, 'nuclear_manifest.json');
                    const pkgPath = path.join(fullPath, 'package.json');

                    // On ne liste que les dossiers qui ressemblent à des projets
                    if (fs.existsSync(manifestPath) || fs.existsSync(pkgPath) || entry.name.includes('__')) {
                        let stack = 'unknown';
                        if (fs.existsSync(manifestPath)) {
                            try {
                                const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
                                stack = manifest.targetEngine || manifest.stack || 'unknown';
                            } catch (e) { }
                        }

                        list.push({
                            id: entry.name,
                            name: entry.name,
                            path: fullPath,
                            stack,
                            type
                        });
                        seenPaths.add(fullPath);
                    }
                }
            }
        };

        await scan(projectsDir, 'project');
        await scan(staksBuildDir, 'build');

        res.json({ projects: list });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── Stack Recommendation Engine ─────────────────────────────────────────────
// POST /api/recommend-stacks
// Body: { featureIds: string[] }
// Returns: ranked list of stacks with scores and matched features
app.post('/api/recommend-stacks', (req, res) => {
    try {
        const { featureIds } = req.body;
        if (!Array.isArray(featureIds) || featureIds.length === 0) {
            return res.json({ stacks: [] });
        }

        const matrixPath = path.join(__dirname, '..', '..', 'nucleus', 'feature_matrix.json');
        if (!fs.existsSync(matrixPath)) {
            return res.status(500).json({ error: 'feature_matrix.json not found' });
        }

        const matrix = JSON.parse(fs.readFileSync(matrixPath, 'utf-8'));
        const scoreMap = matrix.scoreMap || { ideal: 3, good: 2, ok: 1, hard: -1, not_natural: -2 };
        const allStacks = matrix.stacks;

        // Filter features to only those requested
        const relevantFeatures = matrix.features.filter(f => featureIds.includes(f.id));

        // Compute score per stack
        const stackScores = {};
        const stackMatches = {};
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
            .map(sid => ({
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
            .sort((a, b) => b.score - a.score);

        res.json({ stacks: ranked, totalFeatures: relevantFeatures.length });
    } catch (e) {
        console.error('[RECOMMEND] Error:', e.message);
        res.status(500).json({ error: e.message });
    }
});

// ─────────────────────────────────────────────────────────────────────────────
// TIGER CHAT API — Handler pour le chat Retrofit & RepotFi
// Appelé par tigerUnifiedService.ts (TigerUnifiedPanel)
// ─────────────────────────────────────────────────────────────────────────────
app.post('/api/chat', async (req, res) => {
    try {
        const { message, projectPath, projectContext } = req.body;
        if (!message || typeof message !== 'string') {
            return res.status(400).json({ error: 'Missing message field' });
        }

        const result = await TigerBrainService.processMessage({
            message,
            projectPath: projectPath || '',
            context: projectContext || {}
        });

        res.json(result);
    } catch (err) {
        console.error('[TIGER CHAT] Error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── Merkle Scan API (ADN OpenCliw) ──────────────────────────────────────────
app.post('/api/ast-analyze', async (req, res) => {
    try {
        const { filePath, rootPath, content } = req.body;
        let fileContent = content;

        if (!fileContent && filePath) {
            const { target } = resolveSafeTarget(rootPath || WORKSPACE_ROOT, filePath, 'filePath');
            if (fs.existsSync(target)) {
                fileContent = fs.readFileSync(target, 'utf8');
            }
        }

        if (!fileContent) {
            return res.status(400).json({ error: "Contenu ou chemin de fichier manquant" });
        }

        const analysis = ASTService.analyzeFile(fileContent);
        res.json(analysis);
    } catch (err) {
        console.error("[AST] Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/merkle-scan', async (req, res) => {
    try {
        const { rootPath } = req.body;
        if (!rootPath) return res.status(400).json({ error: 'rootPath requis' });

        const safeRoot = assertAllowedBaseDir(rootPath);
        const tree = await MerkleService.generateTree(safeRoot);

        res.json({ tree });
    } catch (err) {
        console.error("[MERKLE] Error:", err.message);
        res.status(500).json({ error: err.message });
    }
});

// ─── Worktree API (Sandboxing) ───────────────────────────────────────────────
app.post('/api/worktree/create', async (req, res) => {
    try {
        const { sessionId, baseBranch } = req.body;
        if (!sessionId) return res.status(400).json({ error: "sessionId requis" });

        const path = await WorktreeService.createWorktree(sessionId, baseBranch || 'main');
        res.json({ success: true, path });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/worktree/remove', async (req, res) => {
    try {
        const { sessionId } = req.body;
        if (!sessionId) return res.status(400).json({ error: "sessionId requis" });

        await WorktreeService.removeWorktree(sessionId);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/worktree/list', async (req, res) => {
    try {
        const worktrees = await WorktreeService.listWorktrees();
        res.json({ worktrees });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- UI DOCTOR ROUTES ---
app.post('/api/ui-doctor/audit', async (req, res) => {
    try {
        const { projectPath } = req.body;
        if (!projectPath) return res.status(400).json({ error: "projectPath requis" });
        const result = await UIDoctorService.auditUI(projectPath);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/ui-doctor/premium-refit', async (req, res) => {
    try {
        const { projectPath } = req.body;
        if (!projectPath) return res.status(400).json({ error: "projectPath requis" });
        const result = await UIDoctorService.applyPremiumRefit(projectPath);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// --- COGNITIVE ROUTES ---
app.post('/api/cognitive/memory-update', async (req, res) => {
    try {
        const { projectPath, entry } = req.body;
        if (!projectPath || !entry) return res.status(400).json({ error: "projectPath et entry requis" });
        const result = await CognitiveService.updateMemory(projectPath, entry);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/api/cognitive/insights', async (req, res) => {
    try {
        const { projectPath } = req.query;
        if (!projectPath) return res.status(400).json({ error: "projectPath requis" });
        const result = await CognitiveService.runHeartbeat(projectPath);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// (End of cognitive routes)

// ─── Nucleus Stacks API (ADN OpenCliw) ────────────────────────────────────────
app.get('/api/stacks', (req, res) => {
    try {
        const stacksPath = path.resolve(__dirname, '..', '..', 'e:/opencliw/nucleus/stacks.json');

        if (fs.existsSync(stacksPath)) {
            const data = fs.readFileSync(stacksPath, 'utf8');
            return res.json(JSON.parse(data));
        }

        // Fallback local si OpenCliw n'est pas accessible
        const localStacksPath = path.join(__dirname, 'nucleus', 'stacks.json');
        if (fs.existsSync(localStacksPath)) {
            const data = fs.readFileSync(localStacksPath, 'utf8');
            return res.json(JSON.parse(data));
        }

        res.status(404).json({ error: "Stacks definitions not found" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/api/repair-project', async (req, res) => {
    try {
        const { instruction, projectPath, projectContext } = req.body;
        if (!projectPath) {
            return res.status(400).json({ error: 'Missing projectPath' });
        }

        assertAllowedBaseDir(projectPath);

        const { repairProjectWithTiger } = require('./src/aiService');
        const result = await repairProjectWithTiger({
            instruction: instruction || '',
            projectPath,
            projectContext: projectContext || {}
        });

        // Add Proactive Consistency Audit (Heritage QoD)
        try {
            const auditIssues = await ConsistencyService.validateProject(projectPath);
            if (auditIssues.length > 0) {
                const auditReply = `\n\n🔍 **Audit de cohérence proactif** :\n- ${auditIssues.map(i => `${i.file}:${i.line} - ${i.message}`).join('\n- ')}`;
                result.reply = (result.reply || '') + auditReply;
                if (!result.diagnostics) result.diagnostics = [];
                result.diagnostics.push(...auditIssues.map(i => `[CONSISTENCY] ${i.message} in ${i.file}`));
            }
        } catch (auditErr) {
            console.error('[TIGER AUDIT] Error during proactive audit:', auditErr.message);
        }

        res.json(result);
    } catch (err) {
        console.error('[TIGER REPAIR] Error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

/**
 * Route pour l'audit manuel du projet (UI Doctor)
 */
app.post('/api/audit-project', async (req, res) => {
    try {
        const { projectPath } = req.body;
        if (!projectPath) {
            return res.status(400).json({ error: 'Missing projectPath' });
        }
        assertAllowedBaseDir(projectPath);
        const issues = await ConsistencyService.validateProject(projectPath);
        res.json({ success: true, issues });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


if (require.main === module) {

    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
    });
}

module.exports = { app };
