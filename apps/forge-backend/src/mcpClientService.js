const { spawn } = require('child_process');
const path = require('path');

const WORKSPACE_ROOT = path.resolve(__dirname, '..', '..', '..');

function resolveWorkspacePathMaybe(arg) {
    if (typeof arg !== 'string') return arg;
    if (path.isAbsolute(arg)) return arg;
    if (arg.startsWith('-')) return arg;

    const looksLikePath =
        arg.includes('/') ||
        arg.includes('\\') ||
        arg.endsWith('.js') ||
        arg.endsWith('.mjs') ||
        arg.endsWith('.cjs');

    if (!looksLikePath) return arg;
    return path.resolve(WORKSPACE_ROOT, arg);
}

/**
 * TigerMCPClient
 * Client léger pour le protocole MCP (Model Context Protocol) utilisant JSON-RPC sur stdio.
 */
class TigerMCPClient {
    constructor(name, command, args = []) {
        this.name = name;
        this.command = command;
        this.args = Array.isArray(args) ? args.map(resolveWorkspacePathMaybe) : [];
        this.process = null;
        this.requestId = 1;
        this.pendingRequests = new Map();
        this.capabilities = {};
        this.tools = [];
    }

    /**
     * Se connecte au serveur MCP via spawn
     */
    async connect() {
        console.log(`[MCP][${this.name}] Connexion via: ${this.command} ${this.args.join(' ')}`);

        this.process = spawn(this.command, this.args, {
            cwd: WORKSPACE_ROOT,
            stdio: ['pipe', 'pipe', 'inherit'],
            shell: true // Important pour npx sur Windows
        });

        this.process.stdout.on('data', (data) => {
            const raw = data.toString();
            const messages = raw.split('\n').filter(l => l.trim());

            for (const msg of messages) {
                try {
                    const json = JSON.parse(msg);
                    if (json.id && this.pendingRequests.has(json.id)) {
                        const { resolve, reject } = this.pendingRequests.get(json.id);
                        if (json.error) {
                            reject(json.error);
                        } else {
                            resolve(json.result);
                        }
                        this.pendingRequests.delete(json.id);
                    }
                } catch (e) {
                    // Ignorer les messages non-JSON (logs, etc.)
                }
            }
        });

        this.process.on('error', (err) => {
            console.error(`[MCP][${this.name}] Erreur de processus:`, err.message);
        });

        // Initialisation standard MCP
        try {
            const initResult = await this.request('initialize', {
                protocolVersion: "2024-11-05",
                capabilities: {},
                clientInfo: { name: "TigerRetroFit-Host", version: "1.0.0" }
            });
            this.capabilities = initResult.capabilities;

            // Envoyer la notification 'initialized'
            this.notify('notifications/initialized', {});

            // Charger la liste des outils
            const toolsResult = await this.listTools();
            this.tools = toolsResult.tools || [];
            console.log(`[MCP][${this.name}] Connecté. ${this.tools.length} outils disponibles.`);
        } catch (error) {
            console.error(`[MCP][${this.name}] Échec de l'initialisation:`, error.message);
            throw error;
        }
    }

    /**
     * Envoie une requête JSON-RPC et attend la réponse
     */
    async request(method, params) {
        return new Promise((resolve, reject) => {
            if (!this.process || !this.process.stdin) {
                return reject(new Error("Client non connecté"));
            }
            const id = this.requestId++;
            this.pendingRequests.set(id, { resolve, reject });
            this.process.stdin.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + '\n');
        });
    }

    /**
     * Envoie une notification JSON-RPC (pas de réponse attendue)
     */
    notify(method, params) {
        if (!this.process || !this.process.stdin) return;
        this.process.stdin.write(JSON.stringify({ jsonrpc: "2.0", method, params }) + '\n');
    }

    /**
     * Liste les outils du serveur
     */
    async listTools() {
        return this.request('tools/list', {});
    }

    /**
     * Appelle un outil spécifique
     */
    async callTool(toolName, args) {
        console.log(`[MCP][${this.name}] Appel de l'outil: ${toolName}`, args);
        return this.request('tools/call', { name: toolName, arguments: args });
    }

    /**
     * Ferme la connexion
     */
    disconnect() {
        if (this.process) {
            this.process.kill();
            this.process = null;
        }
    }
}

/**
 * MCPManager
 * Gère plusieurs clients MCP basés sur la configuration.
 */
class MCPManager {
    constructor() {
        this.clients = new Map();
    }

    async initialize(config) {
        if (!config.mcpServers) return;

        for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
            try {
                const client = new TigerMCPClient(name, serverConfig.command, serverConfig.args);
                await client.connect();
                this.clients.set(name, client);
            } catch (err) {
                console.error(`[MCP][Manager] Impossible de charger le serveur ${name}:`, err.message);
            }
        }
    }

    getAllTools() {
        const allTools = [];
        for (const [serverName, client] of this.clients.entries()) {
            client.tools.forEach(tool => {
                allTools.push({
                    ...tool,
                    serverName // Utile pour savoir quel client appeler
                });
            });
        }
        return allTools;
    }

    async callTool(serverName, toolName, args) {
        const client = this.clients.get(serverName);
        if (!client) throw new Error(`Serveur MCP inconnu: ${serverName}`);
        return client.callTool(toolName, args);
    }
}

module.exports = { TigerMCPClient, mcpManager: new MCPManager() };
