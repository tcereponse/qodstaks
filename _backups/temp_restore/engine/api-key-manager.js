/**
 * API Key Manager - Manage API keys for different AI providers
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supported AI providers
export const AI_PROVIDERS = {
    openrouter: {
        name: 'OpenRouter',
        envKey: 'OPENROUTER_API_KEY',
        description: 'Accès à 200+ modèles (GPT-4, Claude, Llama, etc.)',
        website: 'https://openrouter.ai',
        icon: '🌐'
    },
    openai: {
        name: 'OpenAI',
        envKey: 'OPENAI_API_KEY',
        description: 'GPT-4, GPT-4 Turbo, GPT-3.5',
        website: 'https://platform.openai.com',
        icon: '🤖'
    },
    anthropic: {
        name: 'Anthropic',
        envKey: 'ANTHROPIC_API_KEY',
        description: 'Claude 3.5 Sonnet, Claude 3 Opus',
        website: 'https://console.anthropic.com',
        icon: '🧠'
    },
    gemini: {
        name: 'Google Gemini',
        envKey: 'GEMINI_API_KEY',
        description: 'Gemini 2.0 Flash, Gemini Pro',
        website: 'https://makersuite.google.com/app/apikey',
        icon: '💎'
    },
    deepseek: {
        name: 'DeepSeek',
        envKey: 'DEEPSEEK_API_KEY',
        description: 'DeepSeek Coder, DeepSeek Chat',
        website: 'https://platform.deepseek.com',
        icon: '🔍'
    },
    groq: {
        name: 'Groq',
        envKey: 'GROQ_API_KEY',
        description: 'Llama 3, Mixtral (ultra-rapide)',
        website: 'https://console.groq.com',
        icon: '⚡'
    },
    together: {
        name: 'Together AI',
        envKey: 'TOGETHER_API_KEY',
        description: 'Llama, Mistral, Qwen',
        website: 'https://api.together.xyz',
        icon: '🤝'
    },
    cohere: {
        name: 'Cohere',
        envKey: 'COHERE_API_KEY',
        description: 'Command R+, Embed',
        website: 'https://dashboard.cohere.com',
        icon: '🔗'
    },
    mistral: {
        name: 'Mistral AI',
        envKey: 'MISTRAL_API_KEY',
        description: 'Mistral Large, Mistral Medium',
        website: 'https://console.mistral.ai',
        icon: '🌬️'
    },
    perplexity: {
        name: 'Perplexity',
        envKey: 'PERPLEXITY_API_KEY',
        description: 'Perplexity Sonar, Llama',
        website: 'https://www.perplexity.ai/settings/api',
        icon: '🔮'
    }
};

/**
 * Get path to .env file
 */
function getEnvPath() {
    return path.join(process.cwd(), '.env');
}

/**
 * Read .env file
 */
async function readEnvFile() {
    try {
        const content = await fs.readFile(getEnvPath(), 'utf8');
        return content;
    } catch (error) {
        // If .env doesn't exist, return empty string
        return '';
    }
}

/**
 * Parse .env content into key-value pairs
 */
function parseEnv(content) {
    const env = {};
    const lines = content.split('\n');

    for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
            const [key, ...valueParts] = trimmed.split('=');
            if (key) {
                env[key.trim()] = valueParts.join('=').trim();
            }
        }
    }

    return env;
}

/**
 * Convert env object back to .env format
 */
function stringifyEnv(env) {
    let content = '# TigerCliw - Configuration des Clés API\n';
    content += '# Généré automatiquement - Ne pas modifier manuellement\n\n';

    // Group by provider
    const providers = Object.keys(AI_PROVIDERS);

    for (const providerId of providers) {
        const provider = AI_PROVIDERS[providerId];
        const value = env[provider.envKey] || '';

        content += `# ${provider.icon} ${provider.name} - ${provider.description}\n`;
        content += `# Obtenez votre clé sur: ${provider.website}\n`;
        content += `${provider.envKey}=${value}\n\n`;
    }

    // Add other env variables that are not API keys
    for (const [key, value] of Object.entries(env)) {
        const isApiKey = Object.values(AI_PROVIDERS).some(p => p.envKey === key);
        if (!isApiKey) {
            content += `${key}=${value}\n`;
        }
    }

    return content;
}

/**
 * Write .env file
 */
async function writeEnvFile(content) {
    await fs.writeFile(getEnvPath(), content, 'utf8');
}

/**
 * Get all configured API keys
 */
export async function getConfiguredKeys() {
    const content = await readEnvFile();
    const env = parseEnv(content);

    const configured = {};
    for (const [providerId, provider] of Object.entries(AI_PROVIDERS)) {
        configured[providerId] = {
            ...provider,
            hasKey: !!env[provider.envKey],
            keyPreview: env[provider.envKey] ? maskApiKey(env[provider.envKey]) : null
        };
    }

    return configured;
}

/**
 * Mask API key for display (show first 8 and last 4 characters)
 */
function maskApiKey(key) {
    if (!key || key.length < 12) return '***';
    return `${key.substring(0, 8)}...${key.substring(key.length - 4)}`;
}

/**
 * Set API key for a provider
 */
export async function setApiKey(providerId, apiKey) {
    const provider = AI_PROVIDERS[providerId];
    if (!provider) {
        throw new Error(`Provider inconnu: ${providerId}`);
    }

    const content = await readEnvFile();
    const env = parseEnv(content);

    // Update or add the key
    env[provider.envKey] = apiKey;

    // Write back to .env
    const newContent = stringifyEnv(env);
    await writeEnvFile(newContent);

    // Update process.env
    process.env[provider.envKey] = apiKey;

    return true;
}

/**
 * Remove API key for a provider
 */
export async function removeApiKey(providerId) {
    const provider = AI_PROVIDERS[providerId];
    if (!provider) {
        throw new Error(`Provider inconnu: ${providerId}`);
    }

    const content = await readEnvFile();
    const env = parseEnv(content);

    // Remove the key
    delete env[provider.envKey];

    // Write back to .env
    const newContent = stringifyEnv(env);
    await writeEnvFile(newContent);

    // Update process.env
    delete process.env[provider.envKey];

    return true;
}

/**
 * Validate API key format (basic check)
 */
export function validateApiKey(apiKey) {
    if (!apiKey || apiKey.trim().length === 0) {
        return { valid: false, error: 'La clé API ne peut pas être vide' };
    }

    if (apiKey.length < 10) {
        return { valid: false, error: 'La clé API semble trop courte' };
    }

    if (apiKey.includes(' ')) {
        return { valid: false, error: 'La clé API ne doit pas contenir d\'espaces' };
    }

    return { valid: true };
}

/**
 * Get provider statistics
 */
export async function getProviderStats() {
    const configured = await getConfiguredKeys();
    const total = Object.keys(AI_PROVIDERS).length;
    const active = Object.values(configured).filter(p => p.hasKey).length;

    return {
        total,
        active,
        percentage: Math.round((active / total) * 100)
    };
}
