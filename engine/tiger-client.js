import { WebSocket } from 'ws';
import crypto from 'crypto';
import chalk from 'chalk';

export class TigerClient {
    constructor(url, token) {
        this.url = url.endsWith('/') ? url : url + '/';
        this.token = token;
        this.ws = null;
        this.authenticated = false;
        this.onMessage = null;
        this.onMessageComplete = null;
        this.onError = null;
        this.onAuth = null;
        this.onModels = null;
        this.onSession = null;
        this.requestTimeout = 300000; // 5 minutes pour les opérations longues
        this.responseQueue = []; // Queue for waiting response resolvers
        this.onLog = null;
        this.currentResponseBuffer = '';
        this.pendingRequests = new Map();
        this.activeTimeouts = new Map();
        this.sessionKey = 'main';
    }

    setSessionKey(key) {
        this.sessionKey = key;
    }

    async connect() {
        return new Promise((resolve, reject) => {
            this.onAuth = () => {
                console.log('✅ Authentifié avec succès au Gateway.');
                resolve();
            };
            this.onError = (err) => {
                console.error('❌ Erreur de connexion au Gateway:', err.message);
                reject(err);
            };

            this.ws = new WebSocket(this.url, { headers: { Origin: 'http://localhost' } });

            this.ws.on('open', () => {
                if (this.onLog) this.onLog('[WS] Connecté au serveur, envoi du handshake...');
                this.sendConnect();
            });

            this.ws.on('message', (data) => {
                const raw = data.toString();
                try {
                    this.handleMessage(JSON.parse(raw));
                } catch (e) {
                    if (this.onLog) this.onLog(`[WS-JSON-ERR] ${e.message} for ${raw}`);
                }
            });

            this.ws.on('error', (err) => {
                if (this.onError) this.onError(err);
            });

            this.ws.on('close', () => {
                this.authenticated = false;
                if (this.onLog) this.onLog('[WS] Déconnecté.');
            });

            // Timeout de connexion
            setTimeout(() => {
                if (!this.authenticated) {
                    reject(new Error('Timeout de connexion au Gateway (10s)'));
                }
            }, 10000);
        });
    }

    sendConnect() {
        this.sendRequest('connect', {
            minProtocol: 3, maxProtocol: 3,
            client: {
                id: 'webchat-ui',
                displayName: 'Web Chat',
                version: '1.0.0',
                platform: 'web',
                mode: 'webchat'
            },
            auth: { token: this.token },
            role: 'operator',
            scopes: ['operator.read', 'operator.write', 'operator.admin'],
            locale: 'fr-FR',
            userAgent: 'AntigravityTiger/1.6.43 (Windows)'
        });
    }

    sendRequest(method, params = {}, id = null) {
        const requestId = id || crypto.randomUUID();
        const payload = { type: 'req', id: requestId, method, params };
        if (this.onLog) this.onLog(`[REQ] ${method} (${requestId})`);
        const promise = new Promise((resolve, reject) => {
            this.pendingRequests.set(requestId, { resolve, reject, method });
        });
        if (this.ws && this.ws.readyState === 1) this.ws.send(JSON.stringify(payload));
        return { id: requestId, promise };
    }

    handleMessage(msg) {
        if (this.onLog && msg.type === 'res') {
            this.onLog(`[RES] ${msg.method || 'unknown'} (${msg.id}) OK: ${msg.ok} ${JSON.stringify(msg.payload || msg.result || {})}`);
        }
        if (this.onLog && msg.type === 'event') {
            this.onLog(`[EVT] ${msg.event}: ${JSON.stringify(msg.payload || {})}`);
        }

        // Handle Requests (JSON-RPC) Match expostack TUI behavior with delay
        if (msg.event === 'connect.challenge') {
            if (this.onLog) this.onLog('[Gateway] V3 Challenge - IGNORING to avoid "first request" error...');
            return;
        }

        if (msg.type === 'res' && msg.id && this.pendingRequests.has(msg.id)) {
            const req = this.pendingRequests.get(msg.id);
            this.pendingRequests.delete(msg.id);
            if (msg.ok) {
                const result = msg.payload || msg.result || msg;
                if (req.method === 'connect') {
                    this.authenticated = true;
                    if (this.onAuth) { this.onAuth(); this.onAuth = null; }
                }
                if (req.method === 'models.list') {
                    const list = result.models || result.allModels || result.data?.models || result || [];
                    if (this.onModels) this.onModels(Array.isArray(list) ? list.map(m => ({ ...m, id: m.id || m.name })) : []);
                }
                req.resolve(result);
            } else {
                const errMsg = msg.error?.message || `Error ${req.method}`;
                if (this.onLog) this.onLog(`[RES] ${req.method} ERROR: ${errMsg}`);
                const err = new Error(errMsg);
                req.reject(err);
                if (this.onError) this.onError(err);
                return;
            }
        }


        // Discovery (Simplified)
        if (msg.ok && (msg.method === 'models.list' || msg.payload?.models || msg.result?.models || msg.payload?.allModels)) {
            const list = msg.payload?.allModels || msg.payload?.models || msg.result?.models || msg.payload?.data?.models || [];
            if (Array.isArray(list) && list.length > 0) {
                if (this.onModels) this.onModels(list.map(m => ({ ...m, id: m.id || m.name })));
            }
        }

        // Messages (Traitement unifié - CORRIGÉ pour éviter les doublons)
        const chatEvents = ['chat', 'agent', 'chat.message', 'agent.message', 'chat.delta', 'agent.delta', 'assistant.delta', 'assistant.message'];
        if (chatEvents.includes(msg.event) || chatEvents.includes(msg.type)) {
            // Vérifier d'abord si c'est un message utilisateur (à ignorer dans le rendu)
            if (msg.role === 'user') return;

            const data = msg.payload?.data || msg.payload || {};
            let text = data.content || data.delta || data.text || msg.content || msg.message || msg.text || (typeof data === 'string' ? data : null);

            // Capture model/agent info
            this.lastModel = data.model || msg.model || data.agent_name || msg.agent_name || this.lastModel;

            // Support content arrays (V3/V4)
            if (Array.isArray(text)) {
                text = text.map(part => part.text || part.content || '').join('');
            } else if (text && typeof text === 'object' && text.content) {
                text = text.content;
                if (Array.isArray(text)) text = text.map(p => p.text || '').join('');
            }

            if (text && typeof text === 'string') {
                this.currentResponseBuffer += text;
                if (this.onMessage) this.onMessage(text, this.lastModel);

                // Activity refresh
                for (const [id, timer] of this.activeTimeouts.entries()) {
                    clearTimeout(timer);
                    this.activeTimeouts.set(id, setTimeout(() => {
                        const resolver = this.responseQueue.find(r => r._id === id);
                        if (resolver) {
                            this.responseQueue = this.responseQueue.filter(r => r._id !== id);
                            resolver._reject(new Error(`Timeout activité (${this.requestTimeout / 1000}s)`));
                        }
                    }, this.requestTimeout));
                }
            }
        }

        if (msg.event === 'chat.complete' || msg.event === 'agent.complete' || msg.payload?.state === 'final' || msg.event === 'assistant.complete') {
            if (this.onMessageComplete) this.onMessageComplete(this.currentResponseBuffer);
            const resolver = this.responseQueue.shift();
            if (resolver) {
                if (resolver._id) {
                    const timer = this.activeTimeouts.get(resolver._id);
                    if (timer) clearTimeout(timer);
                    this.activeTimeouts.delete(resolver._id);
                }
                resolver(this.currentResponseBuffer);
            }
            this.currentResponseBuffer = '';
        }

        if (msg.method === 'sessions.get' && msg.ok && msg.payload?.model) {
            if (this.onSession) this.onSession(msg.payload.model);
        }
    }

    async send(message) {
        if (!this.ws || this.ws.readyState !== 1 || !this.authenticated) {
            throw new Error('Non connecté ou non authentifié au Gateway');
        }

        // Handle SkillsManager / Special objects
        if (typeof message === 'object' && message !== null) {
            // Support for direct skill execution (via chat message to Gateway)
            // Note: Le Gateway OpenClaw route les skills via le chat, pas via RPC
            if (message.type === 'skill' || message.skill && !message.message) {
                const skillName = message.skill || message.name;
                const params = message.params || message;

                // Format as a chat message that triggers skill routing
                const chatMessage = typeof params === 'string'
                    ? params
                    : JSON.stringify(params);

                return this._sendChat(`/skill ${skillName} ${chatMessage}`);
            }

            // Support for Gateway commands (like 'skills list')
            if (message.type === 'command') {
                const { promise } = this.sendRequest(message.command, message.params || {});
                return promise;
            }

            if (message.type === 'chat') {
                // Treat as chat (returns string buffer)
                return this._sendChat(message.message || message.content || '');
            }

            // Generic fallback - try to send as chat content or JSON string
            const text = message.message || message.content || JSON.stringify(message);
            return this._sendChat(text);
        }

        // Standard string chat message
        return this._sendChat(message);
    }

    /**
     * Internal chat sending logic with streaming completion tracking
     */
    async _sendChat(text) {
        const requestId = 'req-chat-' + Date.now();
        const params = {
            sessionKey: this.sessionKey,
            message: text,
            idempotencyKey: crypto.randomUUID()
        };

        const payload = {
            type: 'req',
            id: requestId,
            method: 'chat.send',
            params: params
        };

        if (this.onLog) this.onLog(`[WS-SEND-CHAT] ${requestId}`);

        return new Promise((resolve, reject) => {
            const internalId = crypto.randomUUID();
            const wrapper = (data) => resolve(data);
            wrapper._reject = reject;
            wrapper._id = internalId;
            wrapper._reqId = requestId;

            this.responseQueue.push(wrapper);

            this.pendingRequests.set(requestId, {
                resolve: () => { /* Success handled by stream complete */ },
                reject: (err) => {
                    const idx = this.responseQueue.indexOf(wrapper);
                    if (idx > -1) this.responseQueue.splice(idx, 1);
                    reject(err);
                },
                method: 'chat.send'
            });

            const timer = setTimeout(() => {
                const idx = this.responseQueue.indexOf(wrapper);
                if (idx > -1) {
                    this.responseQueue.splice(idx, 1);
                    this.activeTimeouts.delete(internalId);
                    this.pendingRequests.delete(requestId);
                    reject(new Error(`Pas de réponse IA (Timeout ${this.requestTimeout / 1000}s)`));
                }
            }, this.requestTimeout);

            this.activeTimeouts.set(internalId, timer);
            this.ws.send(JSON.stringify(payload));
        });
    }

    async clearHistory(newInstructions = null) {
        this.sessionKey = 'session-' + crypto.randomBytes(4).toString('hex');
        this.currentResponseBuffer = '';
        if (this.onLog) this.onLog(`[WS] Session reset. New key: ${this.sessionKey}`);

        if (newInstructions) {
            const msg = newInstructions.startsWith('/system') ? newInstructions : '/system ' + newInstructions;
            await this.send(msg);
        }
    }

    listModels() { return this.sendRequest('models.list', {}, 'req-models-' + crypto.randomUUID()); }
    getSession() { return this.sendRequest('sessions.get', { key: 'main' }); }
    setSessionParam(params) { return this.sendRequest('sessions.patch', { key: 'main', ...params }); }
    close() { if (this.ws) this.ws.close(); }
}
