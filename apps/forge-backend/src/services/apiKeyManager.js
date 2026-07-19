'use strict';

/**
 * 🐯 ApiKeyManager — Gestionnaire de clés API multi-providers
 * ================================================================
 * Mini Dor #7: Lecture/écriture du fichier .env pour 10+ providers IA
 * Ported from QoD engine/api-key-manager.js
 *
 * Providers supportés:
 *   openrouter, openai, anthropic, gemini, groq,
 *   deepseek, mistral, cohere, perplexity, brave
 *
 * Env vars:
 *   FORGE_ENV_PATH — chemin vers le .env à modifier (défaut: ../.env)
 *
 * Usage:
 *   const manager = require('./apiKeyManager');
 *   await manager.setKey('openai', 'sk-...');
 *   const keys = await manager.listKeys();
 */

const fs = require('fs').promises;
const path = require('path');

// Chemin du .env à gérer
const ENV_PATH = process.env.FORGE_ENV_PATH
    || path.join(__dirname, '..', '..', '..', '..', '.env');

// ── Providers Registry ───────────────────────────────────────────
const PROVIDERS = {
    openrouter: {
        name: 'OpenRouter',
        envKey: 'OPENROUTER_API_KEY',
        description: 'Accès à 200+ modèles (GPT-4, Claude, Llama, etc.)',
        website: 'https://openrouter.ai/keys',
        icon: '🌐',
        prefix: 'sk-or-'
    },
    openai: {
        name: 'OpenAI',
        envKey: 'OPENAI_API_KEY',
        description: 'GPT-4, GPT-4o, GPT-4-turbo',
        website: 'https://platform.openai.com/api-keys',
        icon: '🤖',
        prefix: 'sk-'
    },
    anthropic: {
        name: 'Anthropic (Claude)',
        envKey: 'ANTHROPIC_API_KEY',
        description: 'Claude 3.5 Sonnet, Claude 3 Opus',
        website: 'https://console.anthropic.com/settings/keys',
        icon: '⚡',
        prefix: 'sk-ant-'
    },
    gemini: {
        name: 'Google Gemini',
        envKey: 'GEMINI_API_KEY',
        description: 'Gemini 1.5 Pro, Flash, Ultra',
        website: 'https://aistudio.google.com/app/apikey',
        icon: '💎',
        prefix: 'AIza'
    },
    groq: {
        name: 'Groq',
        envKey: 'GROQ_API_KEY',
        description: 'Llama 3.1, Mixtral (ultra rapide)',
        website: 'https://console.groq.com/keys',
        icon: '⚡',
        prefix: 'gsk_'
    },
    deepseek: {
        name: 'DeepSeek',
        envKey: 'DEEPSEEK_API_KEY',
        description: 'DeepSeek V3, DeepSeek Coder',
        website: 'https://platform.deepseek.com/api_keys',
        icon: '🔵',
        prefix: 'sk-'
    },
    mistral: {
        name: 'Mistral AI',
        envKey: 'MISTRAL_API_KEY',
        description: 'Mistral Large, Codestral',
        website: 'https://console.mistral.ai/api-keys',
        icon: '🌊',
        prefix: null
    },
    cohere: {
        name: 'Cohere',
        envKey: 'COHERE_API_KEY',
        description: 'Command R, Command R+',
        website: 'https://dashboard.cohere.com/api-keys',
        icon: '🔗',
        prefix: null
    },
    perplexity: {
        name: 'Perplexity',
        envKey: 'PERPLEXITY_API_KEY',
        description: 'Sonar, Sonar Pro (avec recherche web)',
        website: 'https://www.perplexity.ai/settings/api',
        icon: '🔍',
        prefix: 'pplx-'
    },
    brave: {
        name: 'Brave Search',
        envKey: 'BRAVE_API_KEY',
        description: 'Brave Search API pour ResearchGate',
        website: 'https://api.search.brave.com/app/keys',
        icon: '🦁',
        prefix: 'BSA'
    }
};

// ── Low-level .env reader/writer ─────────────────────────────────
async function readEnvFile() {
    try {
        const content = await fs.readFile(ENV_PATH, 'utf8');
        return content;
    } catch {
        return '';
    }
}

async function writeEnvFile(content) {
    // Créer le dossier parent si nécessaire
    const dir = path.dirname(ENV_PATH);
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(ENV_PATH, content, 'utf8');
}

function parseEnvContent(content) {
    const vars = {};
    const lines = content.split(/\r?\n/);
    for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '');
        vars[key] = val;
    }
    return vars;
}

function serializeEnvContent(vars, originalContent = '') {
    // Mettre à jour les valeurs existantes, ajouter les nouvelles
    const lines = originalContent ? originalContent.split(/\r?\n/) : [];
    const updated = new Set();

    const result = lines.map(line => {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) return line;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) return line;
        const key = trimmed.slice(0, eqIdx).trim();
        if (vars.hasOwnProperty(key)) {
            updated.add(key);
            const val = vars[key];
            return val ? `${key}=${val}` : `# ${key}=`;
        }
        return line;
    });

    // Ajouter les nouvelles clés (pas encore dans le fichier)
    for (const [key, val] of Object.entries(vars)) {
        if (!updated.has(key) && val) {
            result.push(`${key}=${val}`);
        }
    }

    return result.join('\n');
}

// ── Public API ───────────────────────────────────────────────────

/**
 * Récupère toutes les clés avec masquage
 * @returns {Promise<Array>}
 */
async function listKeys() {
    const envContent = await readEnvFile();
    const envVars = parseEnvContent(envContent);

    return Object.entries(PROVIDERS).map(([id, info]) => {
        const rawKey = envVars[info.envKey] || process.env[info.envKey] || '';
        const hasKey = rawKey.length > 0;
        const maskedKey = hasKey ? `${rawKey.slice(0, 8)}...${rawKey.slice(-4)}` : null;

        return {
            id,
            name: info.name,
            envKey: info.envKey,
            description: info.description,
            website: info.website,
            icon: info.icon,
            hasKey,
            maskedKey,
            prefix: info.prefix || null
        };
    });
}

/**
 * Enregistre une clé API dans le .env
 * @param {string} provider — ID du provider (ex: 'openai')
 * @param {string} apiKey   — Clé API
 */
async function setKey(provider, apiKey) {
    const info = PROVIDERS[provider];
    if (!info) {
        throw new Error(`Provider inconnu: ${provider}. Valeurs: ${Object.keys(PROVIDERS).join(', ')}`);
    }

    if (!apiKey || typeof apiKey !== 'string' || apiKey.trim().length < 8) {
        throw new Error('Clé API invalide (trop courte)');
    }

    const cleanKey = apiKey.trim();

    // Mettre à jour en mémoire (process.env)
    process.env[info.envKey] = cleanKey;

    // Mettre à jour le fichier .env
    const originalContent = await readEnvFile();
    const vars = parseEnvContent(originalContent);
    vars[info.envKey] = cleanKey;
    const newContent = serializeEnvContent(vars, originalContent);
    await writeEnvFile(newContent);

    console.log(`[ApiKeyManager] ✅ Clé ${provider} (${info.envKey}) enregistrée`);

    return {
        success: true,
        provider,
        envKey: info.envKey,
        maskedKey: `${cleanKey.slice(0, 8)}...${cleanKey.slice(-4)}`
    };
}

/**
 * Supprime une clé API du .env
 * @param {string} provider — ID du provider
 */
async function deleteKey(provider) {
    const info = PROVIDERS[provider];
    if (!info) throw new Error(`Provider inconnu: ${provider}`);

    // Supprimer de process.env
    delete process.env[info.envKey];

    // Mettre à jour le fichier .env (commenter la ligne)
    const originalContent = await readEnvFile();
    const vars = parseEnvContent(originalContent);
    delete vars[info.envKey];
    const newContent = serializeEnvContent(vars, originalContent);
    await writeEnvFile(newContent);

    console.log(`[ApiKeyManager] 🗑️ Clé ${provider} supprimée`);
    return { success: true, provider };
}

/**
 * Vérifie si une clé est valide (format de base)
 * @param {string} provider
 * @param {string} apiKey
 */
function validateKeyFormat(provider, apiKey) {
    const info = PROVIDERS[provider];
    if (!info) return { valid: false, error: `Provider inconnu: ${provider}` };
    if (!apiKey) return { valid: false, error: 'Clé vide' };
    if (apiKey.length < 8) return { valid: false, error: 'Clé trop courte' };
    if (info.prefix && !apiKey.startsWith(info.prefix)) {
        return { valid: false, error: `La clé ${info.name} doit commencer par "${info.prefix}"` };
    }
    return { valid: true };
}

module.exports = {
    listKeys,
    setKey,
    deleteKey,
    validateKeyFormat,
    PROVIDERS,
    ENV_PATH
};
