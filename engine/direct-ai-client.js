/**
 * Direct AI Client - Connects directly to AI providers without Gateway
 * Supports: DeepSeek, OpenAI, Anthropic, Gemini, OpenRouter, etc.
 */

async function postJson(url, body, headers = {}) {
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            ...headers
        },
        body: JSON.stringify(body)
    });

    const text = await res.text();
    let data;
    try {
        data = text ? JSON.parse(text) : null;
    } catch {
        data = null;
    }

    if (!res.ok) {
        const details = data ? JSON.stringify(data) : text;
        throw new Error(`HTTP ${res.status} ${res.statusText}${details ? `: ${details}` : ''}`);
    }

    return data;
}

class DirectAIClient {
    constructor() {
        this.apiKeys = {
            deepseek: process.env.DEEPSEEK_API_KEY,
            openai: process.env.OPENAI_API_KEY,
            anthropic: process.env.ANTHROPIC_API_KEY,
            gemini: process.env.GEMINI_API_KEY,
            openrouter: process.env.OPENROUTER_API_KEY,
            groq: process.env.GROQ_API_KEY,
            together: process.env.TOGETHER_API_KEY,
            mistral: process.env.MISTRAL_API_KEY,
            cohere: process.env.COHERE_API_KEY,
            perplexity: process.env.PERPLEXITY_API_KEY
        };

        this.currentProvider = this.detectDefaultProvider();
        this.conversationHistory = [];
    }

    detectDefaultProvider() {
        const priority = ['deepseek', 'openrouter', 'gemini', 'openai', 'anthropic', 'groq'];
        for (const provider of priority) {
            if (this.apiKeys[provider]) return provider;
        }
        return null;
    }

    getAvailableProviders() {
        const available = [];
        for (const [provider, key] of Object.entries(this.apiKeys)) {
            if (key) available.push(provider);
        }
        return available;
    }

    setProvider(provider) {
        if (!this.apiKeys[provider]) {
            throw new Error(`No API key configured for ${provider}`);
        }
        this.currentProvider = provider;
    }

    async sendMessage(message, onChunk = null) {
        if (!this.currentProvider) {
            throw new Error('No AI provider configured. Please add an API key.');
        }

        this.conversationHistory.push({ role: 'user', content: message });

        let response = '';
        try {
            switch (this.currentProvider) {
                case 'deepseek':
                    response = await this.callDeepSeek(message, onChunk);
                    break;
                case 'openai':
                    response = await this.callOpenAI(message, onChunk);
                    break;
                case 'anthropic':
                    response = await this.callAnthropic(message, onChunk);
                    break;
                case 'gemini':
                    response = await this.callGemini(message, onChunk);
                    break;
                case 'openrouter':
                    response = await this.callOpenRouter(message, onChunk);
                    break;
                case 'groq':
                    response = await this.callGroq(message, onChunk);
                    break;
                default:
                    throw new Error(`Provider ${this.currentProvider} not implemented`);
            }

            this.conversationHistory.push({ role: 'assistant', content: response });
            return response;
        } catch (error) {
            throw new Error(`${this.currentProvider} API error: ${error.message}`);
        }
    }

    async send(message) {
        if (typeof message === 'object' && message !== null) {
            const text = message.message || message.content || message.command || JSON.stringify(message);
            return this.sendMessage(text);
        }
        return this.sendMessage(message);
    }

    async callDeepSeek(message, onChunk) {
        const data = await postJson(
            'https://api.deepseek.com/v1/chat/completions',
            {
                model: 'deepseek-chat',
                messages: this.conversationHistory,
                stream: false
            },
            {
                Authorization: `Bearer ${this.apiKeys.deepseek}`
            }
        );
        return data.choices[0].message.content;
    }

    async callOpenAI(message, onChunk) {
        const data = await postJson(
            'https://api.openai.com/v1/chat/completions',
            {
                model: 'gpt-4',
                messages: this.conversationHistory,
                stream: false
            },
            {
                Authorization: `Bearer ${this.apiKeys.openai}`
            }
        );
        return data.choices[0].message.content;
    }

    async callAnthropic(message, onChunk) {
        const data = await postJson(
            'https://api.anthropic.com/v1/messages',
            {
                model: 'claude-3-5-sonnet-20241022',
                max_tokens: 4096,
                messages: this.conversationHistory
            },
            {
                'x-api-key': this.apiKeys.anthropic,
                'anthropic-version': '2023-06-01'
            }
        );
        return data.content[0].text;
    }

    async callGemini(message, onChunk) {
        const data = await postJson(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${this.apiKeys.gemini}`,
            {
                contents: [
                    {
                        parts: [{ text: message }]
                    }
                ]
            }
        );
        return data.candidates[0].content.parts[0].text;
    }

    async callOpenRouter(message, onChunk) {
        const data = await postJson(
            'https://openrouter.ai/api/v1/chat/completions',
            {
                model: 'deepseek/deepseek-chat',
                messages: this.conversationHistory
            },
            {
                Authorization: `Bearer ${this.apiKeys.openrouter}`,
                'HTTP-Referer': 'https://tigercliw.com',
                'X-Title': 'TigerCliw'
            }
        );
        return data.choices[0].message.content;
    }

    async callGroq(message, onChunk) {
        const data = await postJson(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'llama-3.3-70b-versatile',
                messages: this.conversationHistory
            },
            {
                Authorization: `Bearer ${this.apiKeys.groq}`
            }
        );
        return data.choices[0].message.content;
    }

    clearHistory() {
        this.conversationHistory = [];
    }

    getProviderInfo() {
        return {
            current: this.currentProvider,
            available: this.getAvailableProviders(),
            hasKey: !!this.apiKeys[this.currentProvider]
        };
    }
}

module.exports = { DirectAIClient };
