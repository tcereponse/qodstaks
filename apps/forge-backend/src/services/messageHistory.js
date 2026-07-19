'use strict';

/**
 * 🐯 MessageHistory — Ring Buffer Multi-Sessions
 * ================================================================
 * Mini Dor #6: Historique messages (ring buffer MAX_HISTORY=50)
 * Ported from QoD gateway/src/index.ts:messageHistory + addToHistory()
 *
 * Features:
 *   - Ring buffer avec ID unique par message
 *   - Partagé entre toutes les sessions (singleton)
 *   - Sources: 'web', 'whatsapp', 'voice', 'api'
 *   - Filtrable par projectPath, source, role
 *
 * Usage:
 *   const history = require('./messageHistory');
 *   history.push({ role: 'user', content: '...', source: 'web' });
 *   const last = history.get(20);
 */

const MAX_HISTORY = 50;
let _messageId = 0;

// ── Ring Buffer ──────────────────────────────────────────────────
const _messages = [];

/**
 * Ajoute un message à l'historique
 * @param {Object} msg
 * @param {string} msg.role         — 'user' | 'assistant' | 'system'
 * @param {string} msg.content      — Contenu du message
 * @param {string} [msg.source]     — 'web' | 'whatsapp' | 'voice' | 'api'
 * @param {string} [msg.projectPath] — Chemin du projet actif
 * @param {Object} [msg.meta]       — Métadonnées optionnelles (actions, latency, etc.)
 */
function push(msg) {
    if (!msg || !msg.content) return;

    const entry = {
        id: ++_messageId,
        role: msg.role || 'user',
        content: String(msg.content).slice(0, 8000), // Tronquer si trop long
        source: msg.source || 'web',
        projectPath: msg.projectPath || null,
        meta: msg.meta || null,
        timestamp: new Date().toISOString()
    };

    _messages.push(entry);

    // Ring buffer: supprimer les plus vieux si dépassement
    if (_messages.length > MAX_HISTORY) {
        _messages.shift();
    }

    return entry;
}

/**
 * Retourne les N derniers messages
 * @param {number} n — Nombre de messages à retourner (défaut: MAX_HISTORY)
 * @param {Object} filter — Filtre optionnel { source, role, projectPath }
 * @returns {Array}
 */
function get(n = MAX_HISTORY, filter = {}) {
    let msgs = [..._messages];

    if (filter.source) {
        msgs = msgs.filter(m => m.source === filter.source);
    }
    if (filter.role) {
        msgs = msgs.filter(m => m.role === filter.role);
    }
    if (filter.projectPath) {
        msgs = msgs.filter(m => m.projectPath === filter.projectPath);
    }

    return msgs.slice(-n);
}

/**
 * Retourne les messages formatés pour injection dans un prompt IA.
 * Limite à N tokens / caractères.
 */
function getForPrompt(maxChars = 4000) {
    const msgs = get(20);
    const lines = msgs.map(m => `[${m.role}] (${m.source}): ${m.content.slice(0, 500)}`);
    const joined = lines.join('\n');
    return joined.slice(-maxChars);
}

/**
 * Construit le format conv. history pour l'API Gemini/OpenAI
 */
function getConversationFormat(projectPath = null, limit = 10) {
    const filter = projectPath ? { projectPath } : {};
    const msgs = get(limit, filter);
    return msgs.map(m => ({
        role: m.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: m.content }]
    }));
}

/**
 * Vide tout l'historique
 */
function clear() {
    _messages.length = 0;
    _messageId = 0;
    console.log('[MessageHistory] 🧹 Historique vidé');
}

/**
 * Stats de l'historique
 */
function stats() {
    const sources = {};
    const roles = {};
    for (const m of _messages) {
        sources[m.source] = (sources[m.source] || 0) + 1;
        roles[m.role] = (roles[m.role] || 0) + 1;
    }
    return {
        total: _messages.length,
        maxSize: MAX_HISTORY,
        sources,
        roles,
        oldest: _messages[0]?.timestamp || null,
        newest: _messages[_messages.length - 1]?.timestamp || null
    };
}

module.exports = {
    push,
    get,
    getForPrompt,
    getConversationFormat,
    clear,
    stats,
    MAX_HISTORY
};
