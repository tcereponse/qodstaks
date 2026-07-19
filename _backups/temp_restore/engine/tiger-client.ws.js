import { WebSocket } from 'ws';
import crypto from 'crypto';
import chalk from 'chalk';

export class TigerClient {
    constructor(url, token) {
        this.url = url;
        this.token = token;
        this.ws = null;
        this.authenticated = false;
        this.onMessage = null;
        this.onMessageComplete = null;
        this.onError = null;
        this.onAuth = null;
        this.onModels = null;
        this.onSession = null;
        this.requestTimeout = 30000;
        this.responseQueue = []; // Queue for waiting response resolvers
        this.onLog = null;
        this.currentResponseBuffer = '';
        this.pendingRequests = new Map();
    }

    connect() {
        this.ws = new WebSocket(this.url, { headers: { Origin: 'http://localhost' } });
        this.ws.on('open', () => this.sendConnect());
        this.ws.on('message', (data) => {
            try {
                this.handleMessage(JSON.parse(data.toString()));
            } catch (e) { }
        });
        this.ws.on('error', (err) => this.onError && this.onError(err));
        this.ws.on('close', () => { this.authenticated = false; });
    }

    sendConnect() {
        this.sendRequest('connect', {
            minProtocol: 3, maxProtocol: 3,
            client: {
                id: 'openclaw-control-ui',
                displayName: 'OpenClaw CLI',
                version: '2.6.4',
                platform: 'cli',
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

        // Handle Agent Response (V3)
        if (msg.event === 'agent.message') {
            const content = msg.payload?.content || JSON.stringify(msg.payload);
            if (this.onLog) this.onLog(`[Gateway] Agent Message: ${content.substring(0, 50)}...`);

            // Resolve pending response promise if any
            const resolver = this.responseQueue.shift();
            if (resolver) resolver(content);
            return;
        }

        // Handle Requests (JSON-RPC) Match expostack TUI behavior with delay
        if (msg.event === 'connect.challenge') {
            if (this.onLog) this.onLog('[Gateway] V3 Challenge - IGNORING Resend Connect Request to test...');
            // setTimeout(() => this.sendConnect(), 500);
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
                const err = new Error(msg.error?.message || `Error ${req.method}`);
                req.reject(err);
                if (this.onError) this.onError(err);
                return;
            }
        }

        if (msg.ok && (msg.payload?.type === 'hello-ok' || msg.result?.type === 'hello-ok')) {
            this.authenticated = true;
            if (this.onAuth) { this.onAuth(); this.onAuth = null; }
        }

        // Discovery (Simplified)
        if (msg.ok && (msg.method === 'models.list' || msg.payload?.models || msg.result?.models || msg.payload?.allModels)) {
            const list = msg.payload?.allModels || msg.payload?.models || msg.result?.models || msg.payload?.data?.models || [];
            if (Array.isArray(list) && list.length > 0) {
                if (this.onModels) this.onModels(list.map(m => ({ ...m, id: m.id || m.name })));
            }
        }

        // Messages (Refined)
        const chatEvents = ['chat', 'agent', 'chat.message', 'agent.message', 'chat.delta', 'agent.delta', 'assistant.delta', 'assistant.message'];
        if (chatEvents.includes(msg.event)) {
            const data = msg.payload?.data || msg.payload || {};
            const text = data.content || data.delta || data.text || msg.content || msg.message || msg.text || (typeof data === 'string' ? data : null);
            if (text && typeof text === 'string') {
                this.currentResponseBuffer += text;
                if (this.onMessage) this.onMessage(text);
            }
        }

        if (msg.event === 'chat.complete' || msg.event === 'agent.complete') {
            if (this.onMessageComplete) this.onMessageComplete(this.currentResponseBuffer);
            this.currentResponseBuffer = '';
        }

        if (msg.method === 'sessions.get' && msg.ok && msg.payload?.model) {
            if (this.onSession) this.onSession(msg.payload.model);
        }
    }

    async send(message) {
        if (!this.ws || this.ws.readyState !== 1) throw new Error('Not connected');

        return new Promise((resolve, reject) => {
            // Add resolver to queue
            this.responseQueue.push(resolve);

            // Set timeout
            setTimeout(() => {
                const idx = this.responseQueue.indexOf(resolve);
                if (idx > -1) {
                    this.responseQueue.splice(idx, 1);
                    reject(new Error('Pas de réponse (Timeout 30s)'));
                }
            }, 30000);

            // Send message (Trial 1: Event)
            this.ws.send(JSON.stringify({
                type: 'chat.message',
                payload: { content: message, role: 'user' },
                ts: Date.now()
            }));

            // Send message (Trial 2: RPC)
            this.ws.send(JSON.stringify({
                type: 'req',
                id: 'req-chat-' + Date.now(),
                method: 'chat.send',
                params: { content: message, role: 'user' }
            }));
        });
    }

    listModels() { return this.sendRequest('models.list', {}, 'req-models-' + crypto.randomUUID()); }
    getSession() { return this.sendRequest('sessions.get', { key: 'main' }); }
    setSessionParam(params) { return this.sendRequest('sessions.patch', { key: 'main', ...params }); }
    close() { if (this.ws) this.ws.close(); }
}
