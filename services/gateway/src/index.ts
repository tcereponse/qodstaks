import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import * as dotenv from 'dotenv';
import path from 'path';
import { ProjectManager } from './services/project-manager';
import { SkillsManager } from './services/skills-manager';
import { NuclearService } from './services/nuclear-service';
import { WhatsAppService } from './services/whatsapp-service';
import { WebService } from './services/web-service';
import { generateAIResponse, generateSpeech, transcribeAudio } from './services/ai-service';
import {
    WebSocketEvent,
    ChatMessagePayload,
    Project,
    Skill,
    LogEntry
} from '@qod/shared';
import { authMiddleware } from './middleware/auth';
import { AuthService } from './services/auth-service';
import pako from 'pako';
import { outboundFilter } from './safety/outbound-filter';
import { inboundFilter } from './safety/inbound-filter';
import { enforceChatGuards, setRateLimitHeaders } from './guards/enforce';
import { extractBearerToken, requestKeyFromBearerToken } from './guards/request-key';
import { canExecuteAction, parseAndValidateUrl, sanitizeClosePattern, type ActionContext } from './actions/action-policy';
import { actionAuditLog } from './audit/action-audit';
import { recordActionDecision, recordSkillExecution, recordSocketCommand } from './audit/recorders';

// --- V5 : Adaptive Compression & Encoding ---
function encode(data: any): any {
    const str = JSON.stringify(data);
    if (str.length > 1024) {
        console.log(`📦 [Gateway] V5: Compressing response (${str.length} bytes)`);
        return { _c: true, data: pako.deflate(str) };
    }
    return data;
}

function decode(data: any): any {
    if (data && data._c) {
        console.log(`📦 [Gateway] V5: Decompressing request`);
        const raw = pako.inflate(data.data, { to: 'string' }) as string;
        try {
            return JSON.parse(raw);
        } catch (e) {
            const escapeInvalidBackslashesInStrings = (text: string): string => {
                let inString = false;
                let result = '';

                const isQuoteEscaped = (s: string, index: number) => {
                    let backslashes = 0;
                    for (let i = index - 1; i >= 0 && s[i] === '\\'; i--) backslashes++;
                    return backslashes % 2 === 1;
                };

                const isHex = (c: string) => /[0-9a-fA-F]/.test(c);
                const isValidEscapeChar = (c: string) => c === '"' || c === '\\' || c === '/' || c === 'b' || c === 'f' || c === 'n' || c === 'r' || c === 't';

                for (let i = 0; i < text.length; i++) {
                    const ch = text[i];

                    if (ch === '"' && !isQuoteEscaped(text, i)) {
                        inString = !inString;
                        result += ch;
                        continue;
                    }

                    if (inString && ch === '\\') {
                        const next = text[i + 1];
                        if (next === undefined) {
                            result += '\\\\';
                            continue;
                        }

                        if (isValidEscapeChar(next)) {
                            result += ch + next;
                            i++;
                            continue;
                        }

                        if (next === 'u') {
                            const h1 = text[i + 2];
                            const h2 = text[i + 3];
                            const h3 = text[i + 4];
                            const h4 = text[i + 5];
                            const isValidUnicodeEscape =
                                h1 !== undefined && h2 !== undefined && h3 !== undefined && h4 !== undefined &&
                                isHex(h1) && isHex(h2) && isHex(h3) && isHex(h4);

                            if (isValidUnicodeEscape) {
                                result += ch + next + h1 + h2 + h3 + h4;
                                i += 5;
                                continue;
                            }

                            result += '\\\\';
                            continue;
                        }

                        result += '\\\\';
                        continue;
                    }

                    result += ch;
                }

                return result;
            };

            const fixed = escapeInvalidBackslashesInStrings(raw);
            return JSON.parse(fixed);
        }
    }
    return data;
}

dotenv.config();

// Fail fast if auth is misconfigured (no insecure defaults).
AuthService.assertConfigured();

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// 🛡️ Middleware Socket.io pour vérifier le token JWT (avec bypass local pour le Dashboard)
io.use((socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.headers?.authorization?.split(' ')[1];

    // Bypass de sécurité pour le Dashboard local en développement
    const remoteAddress = socket.handshake.address;
    const isLocal = remoteAddress === '127.0.0.1' || remoteAddress === '::1' || remoteAddress === '::ffff:127.0.0.1';

    console.log(`[SOCKET] Tentative de connexion de ${remoteAddress} (Token: ${token ? 'Présent' : 'Absent'}, Local: ${isLocal})`);

    if (!token) {
        if (isLocal) {
            console.log(`[AUTH] Bypass local autorisé pour ${remoteAddress}`);
            (socket as any).user = { role: 'admin', local: true };
            return next();
        }
        console.warn(`[AUTH] Connexion rejetée: Manque de token pour adresse distante ${remoteAddress}`);
        return next(new Error('Authentication error: Missing token'));
    }

    const decoded = AuthService.verifyToken(token);
    if (!decoded) {
        return next(new Error('Authentication error: Invalid token'));
    }

    (socket as any).user = decoded;
    next();
});

const projectManager = new ProjectManager();
const skillsManager = new SkillsManager();
const nuclearService = new NuclearService();
const whatsappService = new WhatsAppService();
const webService = new WebService();

// Initialisation au démarrage
whatsappService.setSyncHandlers(io, (msg) => addToHistory(msg));
whatsappService.initialize();

app.use(cors());
app.use(helmet());
app.use(express.json());

// 🗄️ Historique et Métriques V5
const messageHistory: any[] = [];
const MAX_HISTORY = 50;
let lastAiLatency: number = 0;

function addToHistory(msg: any) {
    messageHistory.push({ ...msg, id: msg.id || Date.now() + Math.random() });
    if (messageHistory.length > MAX_HISTORY) messageHistory.shift();
}

app.get('/api/chat/history', authMiddleware, (req, res) => {
    res.json(messageHistory);
});

app.get('/api/skills', authMiddleware, async (req, res) => {
    const skills = await skillsManager.listSkillsDetailed();
    res.json({ skills });
});

app.get('/api/audit/actions', authMiddleware, async (req, res) => {
    const role = String((req as any).user?.role || '');
    if (role.toLowerCase() !== 'admin') {
        return res.status(403).json({ success: false, error: 'Forbidden' });
    }

    const limit = Number((req.query as any)?.limit ?? 200);
    const logs = actionAuditLog.list(Number.isFinite(limit) ? limit : 200);
    res.json({ success: true, logs, serverTime: new Date().toISOString() });
});

app.post('/api/skills/execute', authMiddleware, async (req, res) => {
    const role = String((req as any).user?.role || '');
    const token = extractBearerToken(req.headers.authorization);
    const requesterKey = requestKeyFromBearerToken(token, `ip:${req.ip || 'unknown'}`);
    const ctx: ActionContext = { channel: 'http', role, requesterKey };
    if (role.toLowerCase() !== 'admin') {
        recordSkillExecution({ ctx, skillName: String((req.body ?? {}).name ?? ''), allowed: false, reason: 'Forbidden' });
        return res.status(403).json({ success: false, error: 'Forbidden' });
    }
    const { name, args } = req.body ?? {};
    const result = await skillsManager.executeSkill(String(name ?? ''), Array.isArray(args) ? args : []);
    if (!result.success) {
        recordSkillExecution({ ctx, skillName: String(name ?? ''), allowed: false, reason: String(result.error || 'Skill failed') });
        return res.status(400).json({ success: false, error: result.error });
    }
    recordSkillExecution({ ctx, skillName: String(name ?? ''), allowed: true });
    res.json(result);
});

// Route de login simple pour obtenir un token (à sécuriser d'avantage en prod)
app.post('/api/login', (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.NUCLEAR_ADMIN_PASSWORD;
    if (!adminPassword) {
        return res.status(503).json({ success: false, error: 'NUCLEAR_ADMIN_PASSWORD is not configured' });
    }

    if (password === adminPassword) {
        const token = AuthService.generateToken({ role: 'admin' });
        res.json({ success: true, token });
    } else {
        res.status(401).json({ success: false, error: 'Invalid password' });
    }
});

// Route de synchronisation sortante (pour le CLI)
app.post('/api/chat/history/push', authMiddleware, (req, res) => {
    const { role, text, timestamp, source } = req.body;
    addToHistory({ role, text, timestamp, source });
    // On rediffuse via socket pour les interfaces web/mobile
    io.emit('chat:response', { role, text, timestamp, source });
    res.json({ success: true });
});

const PORT = process.env.PORT || 18789;

// Détection dynamique des chemins pour permettre le déplacement du projet sans casse
const rootPath = path.resolve(__dirname, '../../../');
const projects = [
    { id: '1', name: 'OpenCliw Mobile', status: 'active', path: path.join(rootPath, 'apps/mobile') },
    { id: '2', name: 'QOD Gateway', status: 'active', path: path.join(rootPath, 'services/gateway') }
];

app.get('/api/ping', (req, res) => {
    res.json({ pong: true, timestamp: new Date() });
});

app.get('/api/status', (req, res) => {
    res.json({ status: 'online', model: 'DeepSeek-V3', latency: lastAiLatency });
});

app.get('/api/projects', authMiddleware, async (req, res) => {
    const list = await projectManager.listProjects();
    res.json(list);
});

app.post('/api/nuclear/create', authMiddleware, async (req, res) => {
    const { prompt } = req.body;
    try {
        const result = await nuclearService.createProject(prompt);
        res.json(result);
    } catch (err: any) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// Intercepteur Cognitif pour les Skills (Senior Lead)
async function skillInterceptor(message: string): Promise<any | null> {
    const lowerMessage = message.toLowerCase();

    // Détection d'intention de CRÉATION (plus précise)
    const creationTriggers = ['créer', 'creer', 'create', 'nouveau project', 'nouveau projet', 'new project', 'scaffold', 'nuclear project', 'générer un projet', 'generer un projet'];
    const isCreationIntent = creationTriggers.some(trigger => lowerMessage.includes(trigger));

    if (isCreationIntent) {
        console.log(`[Cognition] 🧠 Intention de création détectée: ${message}`);
        try {
            // V5.1 : Utilisation du NuclearService (Intelligence Engine)
            const result = await nuclearService.createProject(message);
            return {
                success: true,
                content: result.message
            };
        } catch (err: any) {
            console.error('[Cognition] ❌ Erreur Nuclear Engine:', err.message);
        }
    }
    return null;
}

// 🆕 Route pour la synchronisation CLI -> Web/Mobile
app.post('/api/chat', authMiddleware, async (req, res) => {
    const { message, model } = req.body;
    console.log(`[HTTP] Chat Sync Request: ${message}`);

    const inbound = inboundFilter(String(message ?? ''));
    if (inbound.findings.length > 0) {
        console.warn('[Safety] Inbound prompt-injection patterns detected:', inbound.findings);
    }
    const safeMessage = inbound.text;

    const token = extractBearerToken(req.headers.authorization);
    const requesterKey = requestKeyFromBearerToken(token, `ip:${req.ip || 'unknown'}`);
    const guard = enforceChatGuards({ key: requesterKey, inputText: safeMessage, channel: 'http' });
    if (!guard.ok) {
        setRateLimitHeaders(res, guard.retryAfterMs, guard.resetAtIso);
        console.warn(`[Guards] HTTP deny (${requesterKey}): ${guard.error}`);
        return res.status(guard.httpStatus).json({ success: false, error: guard.error, resetAt: guard.resetAtIso });
    }

    // 1. Diffuser le message utilisateur à TOUS les clients (Socket.IO)
    const userMsg = {
        id: Date.now().toString(),
        role: 'user' as const,
        text: safeMessage,
        source: 'web' as const,
        timestamp: new Date()
    };
    addToHistory(userMsg);
    io.emit('chat:response', userMsg);

    try {
        // --- 🧠 Cognitive Bypass : Vérification des Skills avant l'IA ---
        const skillResult = await skillInterceptor(safeMessage);

        let aiText: string;
        if (skillResult) {
            console.log(`[Cognition] ✅ Skill SeniorLead a pris la main.`);
            aiText = skillResult.content;
        } else {
            aiText = await generateAIResponse(safeMessage, model || 'auto');
        }

        // --- Exécution des actions Tiger (durcie: admin-only + flags env) ---
        const role = String((req as any).user?.role || '');
        handleTigerActionsWithContext(aiText, { channel: 'http', role, requesterKey });

        const filtered = outboundFilter(aiText);
        if (filtered.findings.length > 0) {
            console.warn('[Safety] Outbound leak redaction applied:', filtered.findings);
        }
        const aiTextForUser = filtered.text;

        // 2. Diffuser la réponse IA à TOUS les clients
        const aiMsg = {
            id: (Date.now() + 1).toString(),
            role: 'assistant' as const,
            text: aiTextForUser,
            source: 'web' as const,
            timestamp: new Date()
        };
        addToHistory(aiMsg);
        io.emit('chat:response' as WebSocketEvent, aiMsg);

        res.json({ success: true, response: aiTextForUser });
    } catch (err: any) {
        res.status(500).json({ success: false, error: err.message });
    }
});

// 🎤 Endpoint pour transcrire l'audio envoyé par le Mobile
app.post('/api/audio/transcribe', authMiddleware, async (req, res) => {
    try {
        const { audio, mimeType } = req.body; // audio est en base64
        if (!audio) return res.status(400).json({ error: 'Missing audio data' });

        const token = extractBearerToken(req.headers.authorization);
        const requesterKey = requestKeyFromBearerToken(token, `ip:${req.ip || 'unknown'}`);
        const guard = enforceChatGuards({ key: requesterKey, inputText: String(audio).slice(0, 4096), channel: 'audio' });
        if (!guard.ok) {
            setRateLimitHeaders(res, guard.retryAfterMs, guard.resetAtIso);
            console.warn(`[Guards] Audio deny (${requesterKey}): ${guard.error}`);
            return res.status(guard.httpStatus).json({ success: false, error: guard.error, resetAt: guard.resetAtIso });
        }

        const audioBuffer = Buffer.from(audio, 'base64');
        const transcription = await transcribeAudio(audioBuffer, mimeType);

        res.json({ success: true, transcription });
    } catch (err: any) {
        res.status(500).json({ success: false, error: err.message });
    }
});

/**
 * Extrait et exécute les commandes [ACTION] du texte de l'IA
 */
function handleTigerActions(aiText: string) {
    // By default, actions are blocked unless explicitly allowed via context.
    // This legacy signature is kept for compatibility but blocks everything.
    return handleTigerActionsWithContext(aiText, { channel: 'http', role: undefined, requesterKey: 'unknown' });
}

function handleTigerActionsWithContext(aiText: string, ctx: ActionContext) {
    // 1. Détection [OPEN_URL:...]
    const urlMatch = aiText.match(/\[OPEN_URL:(.+?)\]/);
    if (urlMatch) {
        const decision = canExecuteAction('open_url', ctx);
        const url = urlMatch[1].trim();
        const safeUrl = parseAndValidateUrl(url);
        recordActionDecision({
            ctx,
            kind: 'open_url',
            allowed: decision.allowed && !!safeUrl,
            reason: decision.allowed ? (safeUrl ? undefined : 'Invalid URL') : decision.reason,
            payload: safeUrl ? { url: safeUrl } : { url: url.slice(0, 256) }
        });
        if (decision.allowed && safeUrl) {
            webService.openUrl(safeUrl);
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'INFO', message: `🚀 Action: Ouverture URL [${safeUrl}]` });
        } else {
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'WARN', message: `⛔ Action bloquée: OPEN_URL (${decision.reason || 'invalid URL'})` });
        }
    }

    // 2. Détection [CLOSE_URL:motif]
    const closeMatch = aiText.match(/\[CLOSE_URL:(.+?)\]/);
    if (closeMatch) {
        const decision = canExecuteAction('close_url', ctx);
        const pattern = sanitizeClosePattern(closeMatch[1].trim());
        recordActionDecision({
            ctx,
            kind: 'close_url',
            allowed: decision.allowed,
            reason: decision.allowed ? undefined : decision.reason,
            payload: { pattern }
        });
        if (decision.allowed) {
            webService.closeBrowser(pattern);
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'INFO', message: `🔒 Action: Fermeture [${pattern}]` });
        } else {
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'WARN', message: `⛔ Action bloquée: CLOSE_URL (${decision.reason || 'policy'})` });
        }
    } else if (aiText.includes('[CLOSE_URL]')) {
        const decision = canExecuteAction('close_url', ctx);
        recordActionDecision({
            ctx,
            kind: 'close_url',
            allowed: decision.allowed,
            reason: decision.allowed ? undefined : decision.reason,
            payload: { pattern: null }
        });
        if (decision.allowed) {
            webService.closeBrowser();
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'INFO', message: `🔒 Action: Fermeture navigateurs globale` });
        } else {
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'WARN', message: `⛔ Action bloquée: CLOSE_URL (${decision.reason || 'policy'})` });
        }
    }

    // 3. Détection [YOUTUBE_SEARCH:...]
    const ytMatch = aiText.match(/\[YOUTUBE_SEARCH:(.+?)\]/);
    if (ytMatch) {
        const decision = canExecuteAction('youtube_search', ctx);
        const query = ytMatch[1].trim();
        recordActionDecision({
            ctx,
            kind: 'youtube_search',
            allowed: decision.allowed,
            reason: decision.allowed ? undefined : decision.reason,
            payload: { query: query.slice(0, 256) }
        });
        if (decision.allowed) {
            webService.searchYouTube(query);
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'INFO', message: `📺 Action: YouTube Search [${query}]` });
        } else {
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'WARN', message: `⛔ Action bloquée: YOUTUBE_SEARCH (${decision.reason || 'policy'})` });
        }
    }

    // 4. Détection [OPEN_IDE:path:ide]
    const ideMatch = aiText.match(/\[OPEN_IDE:(.+?):(.+?)\]/);
    if (ideMatch) {
        const decision = canExecuteAction('open_ide', ctx);
        const pathStr = ideMatch[1].trim();
        const ide = ideMatch[2].trim();
        recordActionDecision({
            ctx,
            kind: 'open_ide',
            allowed: decision.allowed,
            reason: decision.allowed ? undefined : decision.reason,
            payload: { ide, path: path.basename(pathStr) }
        });
        if (decision.allowed) {
            projectManager.openInIde(pathStr, ide as any);
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'INFO', message: `💻 Action: Ouverture IDE [${ide}] pour [${path.basename(pathStr)}]` });
        } else {
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'WARN', message: `⛔ Action bloquée: OPEN_IDE (${decision.reason || 'policy'})` });
        }
    }

    // 5. Détection [OPEN_APP:nom]
    const appMatch = aiText.match(/\[OPEN_APP:(.+?)\]/);
    if (appMatch) {
        const decision = canExecuteAction('open_app', ctx);
        const appName = appMatch[1].trim();
        recordActionDecision({
            ctx,
            kind: 'open_app',
            allowed: decision.allowed,
            reason: decision.allowed ? undefined : decision.reason,
            payload: { app: appName.slice(0, 128) }
        });
        if (decision.allowed) {
            webService.launchApp(appName);
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'INFO', message: `⚡ Action: Lancement App [${appName}]` });
        } else {
            io.emit('logs' as WebSocketEvent, { timestamp: new Date(), level: 'WARN', message: `⛔ Action bloquée: OPEN_APP (${decision.reason || 'policy'})` });
        }
    }

    // 6. Détection [WRITE_FILE:path]...[/WRITE_FILE] (Multi-line & Multi-file support)
    const writeRegex = /\[WRITE_FILE:(.+?)\]([\s\S]*?)\[\/WRITE_FILE\]/g;
    let match;
    while ((match = writeRegex.exec(aiText)) !== null) {
        const decision = canExecuteAction('write_file', ctx);
        const filePath = match[1].trim();
        const content = match[2].trim();
        recordActionDecision({
            ctx,
            kind: 'write_file',
            allowed: decision.allowed,
            reason: decision.allowed ? undefined : decision.reason,
            payload: { path: filePath.slice(0, 256), bytes: content.length }
        });
        if (!decision.allowed) {
            io.emit('logs' as WebSocketEvent, {
                timestamp: new Date(),
                level: 'WARN',
                message: `⛔ Action bloquée: WRITE_FILE (${decision.reason || 'policy'})`
            });
            continue;
        }
        console.log(`[Action] 💾 Demande d'écriture: ${filePath}`);
        projectManager.writeFile(filePath, content).then(() => {
            recordActionDecision({
                ctx,
                kind: 'write_file',
                allowed: true,
                reason: 'write_success',
                payload: { path: filePath.slice(0, 256), bytes: content.length }
            });
            io.emit('logs' as WebSocketEvent, {
                timestamp: new Date(),
                level: 'SUCCESS',
                message: `✅ Fichier écrit : ${path.basename(filePath)}`
            });
        }).catch(err => {
            recordActionDecision({
                ctx,
                kind: 'write_file',
                allowed: false,
                reason: String(err?.message || 'write_failed'),
                payload: { path: filePath.slice(0, 256), bytes: content.length }
            });
            io.emit('logs' as WebSocketEvent, {
                timestamp: new Date(),
                level: 'ERROR',
                message: `❌ Erreur écriture ${path.basename(filePath)}: ${err.message}`
            });
        });
    }
}

io.on('connection', (socket) => {
    console.log('Client connected:', socket.id);

    socket.emit('logs' as WebSocketEvent, encode({
        timestamp: new Date().toISOString(),
        level: 'INFO',
        message: 'Tiger Gateway V5 Link Established (Compressed)'
    }));

    socket.on('command' as WebSocketEvent, async (data) => {
        console.log('Received command:', data);

        if (data.cmd === '/list') {
            const list = await projectManager.listProjects();
            socket.emit('chat:response' as WebSocketEvent, { text: `Found ${list.length} projects in repository.` });
        }

        if (data.cmd === 'open_ide') {
            const role = String((socket as any).user?.role || '');
            const socketToken =
                (socket.handshake.auth as any)?.token ||
                String(socket.handshake.headers?.authorization || '').split(' ')[1];
            const requesterKey = requestKeyFromBearerToken(String(socketToken || ''), `socket:${socket.id}`);
            const ctx: ActionContext = { channel: 'socket', role, requesterKey };
            if (role.toLowerCase() !== 'admin') {
                recordSocketCommand({ ctx, command: 'open_ide', allowed: false, reason: 'admin required', payload: { ide: data.ide, path: String(data.path || '').slice(0, 128) } });
                socket.emit('logs' as WebSocketEvent, {
                    timestamp: new Date().toISOString(),
                    level: 'WARN',
                    message: `⛔ Action bloquée: open_ide (admin required)`
                });
                return;
            }
            recordSocketCommand({ ctx, command: 'open_ide', allowed: true, payload: { ide: data.ide, path: String(data.path || '').slice(0, 128) } });
            console.log(`Opening ${data.ide} for ${data.path}`);
            await projectManager.openInIde(data.path, data.ide);
            socket.emit('logs' as WebSocketEvent, {
                timestamp: new Date().toISOString(),
                level: 'INFO',
                message: `Lancement de ${data.ide.toUpperCase()} pour : ${path.basename(data.path)}`
            });
        }
    });

    socket.on('chat:request' as WebSocketEvent, async (payload: any) => {
        const data = decode(payload) as ChatMessagePayload;
        const { message, model } = data;
        console.log(`[SOCKET] AI Request received [${model}]: ${message}`);

        const inbound = inboundFilter(String(message ?? ''));
        if (inbound.findings.length > 0) {
            console.warn('[Safety] Inbound prompt-injection patterns detected (Socket):', inbound.findings);
        }
        const safeMessage = inbound.text;

        const socketToken =
            (socket.handshake.auth as any)?.token ||
            String(socket.handshake.headers?.authorization || '').split(' ')[1];
        const requesterKey = requestKeyFromBearerToken(String(socketToken || ''), `socket:${socket.id}`);
        const guard = enforceChatGuards({ key: requesterKey, inputText: safeMessage, channel: 'socket' });
        if (!guard.ok) {
            console.warn(`[Guards] Socket deny (${requesterKey}): ${guard.error}`);
            const aiMsg = {
                id: Date.now() + Math.random(),
                role: 'assistant',
                text: `⛔ ${guard.error}${guard.resetAtIso ? ` (reset: ${guard.resetAtIso})` : ''}`,
                audio: null,
                latency: 0,
                timestamp: new Date()
            };
            addToHistory(aiMsg);
            io.emit('chat:response' as WebSocketEvent, encode(aiMsg));
            return;
        }

        // 🟢 Synchronisation : On renvoie d'abord le message à TOUS les clients pour affichage
        console.log(`🐯 [SYNC] Diffusion du message utilisateur vers tous les clients...`);
        const userMsg = {
            id: Date.now().toString(),
            role: 'user' as const,
            text: safeMessage,
            source: 'web' as const,
            timestamp: new Date()
        };
        addToHistory(userMsg);
        io.emit('chat:response' as WebSocketEvent, userMsg);

        try {
            console.log(`[AI] Checking Skills & Multi-LLM Routing...`);
            const startTime = Date.now();

            // --- 🧠 Cognitive Bypass ---
            const skillResult = await skillInterceptor(safeMessage);

            let aiText: string;
            if (skillResult) {
                console.log(`[Cognition] ✅ Skill SeniorLead active (Socket)`);
                aiText = skillResult.content;
            } else {
                aiText = await generateAIResponse(safeMessage, model || 'auto');
            }

            lastAiLatency = Date.now() - startTime;
            console.log(`[AI] Response ready in ${lastAiLatency}ms`);

            // --- Exécution des actions Tiger ---
            const role = String((socket as any).user?.role || '');
            handleTigerActionsWithContext(aiText, { channel: 'socket', role, requesterKey });

            const filtered = outboundFilter(aiText);
            if (filtered.findings.length > 0) {
                console.warn('[Safety] Outbound leak redaction applied (Socket):', filtered.findings);
            }
            const aiTextForUser = filtered.text;

            // 🗣️ Génération Audio pour le Mobile (TTS)
            let audioBase64 = null;
            try {
                const speechBuffer = await generateSpeech(aiTextForUser);
                if (speechBuffer) audioBase64 = speechBuffer.toString('base64');
            } catch (ttsErr) {
                console.error("TTS Error:", ttsErr);
            }

            // 🟢 Synchronisation : On envoie la réponse IA à TOUS
            const aiMsg = {
                id: (Date.now() + Math.random()).toString(),
                role: 'assistant' as const,
                text: aiTextForUser,
                source: 'web' as const,
                audio: audioBase64,
                latency: lastAiLatency,
                timestamp: new Date()
            };
            addToHistory(aiMsg);
            io.emit('chat:response' as WebSocketEvent, encode(aiMsg));
        } catch (err: any) {
            console.error(`[AI] Error in chat:request:`, err.message);
            io.emit('chat:response' as WebSocketEvent, {
                id: Date.now().toString(),
                role: 'assistant' as const,
                text: "Une erreur est survenue lors de la communication avec l'IA.",
                source: 'web' as const,
                timestamp: new Date()
            });
        }
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected');
    });
});

const HOST = '0.0.0.0';

httpServer.listen(Number(PORT), HOST, () => {
    console.log(`QOD Gateway running on http://${HOST}:${PORT}`);
    console.log(`Accessible at http://192.168.1.148:${PORT}`);
});

// Correction du chemin pour accéder à feature_matrix.json
const stacksPath = path.resolve(__dirname, '../../../packages/nucleus/feature_matrix.json');

// Route pour récupérer la liste des stacks
app.get('/api/stacks', (req, res) => {
    try {
        const stacks = require(stacksPath).stacks;
        res.json({ stacks });
    } catch (err) {
        res.status(500).json({ error: 'Impossible de charger les stacks.' });
    }
});

// Route pour recommander des stacks (exemple simple)
app.post('/api/recommend-stacks', (req, res) => {
    try {
        const stacks = require(stacksPath).stacks;
        // Logique de recommandation à adapter
        res.json({ recommended: stacks.slice(0, 5) }); // exemple: top 5
    } catch (err) {
        res.status(500).json({ error: 'Impossible de recommander des stacks.' });
    }
});

// Route pour les événements de build (mock)
app.get('/api/build/events', (req, res) => {
    // Exemple: retourne une liste d'événements de build
    res.json({
        events: [
            { id: 1, status: 'started', timestamp: new Date(), message: 'Build démarré.' },
            { id: 2, status: 'progress', timestamp: new Date(), message: 'Compilation en cours...' },
            { id: 3, status: 'success', timestamp: new Date(), message: 'Build terminé avec succès.' }
        ]
    });
});
