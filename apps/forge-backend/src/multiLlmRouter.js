const fs = require('fs');
const path = require('path');
const { DirectAIClient } = require('../../../engine/direct-ai-client');

/**
 * MultiLlmRouter - Gère le routage intelligent des requêtes vers le meilleur LLM
 * Basé sur l'ADN de QoD
 */
class MultiLlmRouter {
    constructor() {
        this.openclawConfig = this.loadConfig();
        this.techRules = this.loadTechRules();
        this.client = new DirectAIClient();
    }

    loadTechRules() {
        try {
            const rulesPath = path.join(__dirname, '..', '..', '..', 'nucleus', 'tech-rules.json');
            if (fs.existsSync(rulesPath)) {
                return JSON.parse(fs.readFileSync(rulesPath, 'utf8'));
            }
        } catch (e) {
            console.error('[MultiLlmRouter] Erreur chargement tech-rules.json:', e.message);
        }
        return null;
    }

    loadConfig() {
        try {
            const configPath = path.join(__dirname, '..', '..', '..', 'openclaw.json');
            if (fs.existsSync(configPath)) {
                return JSON.parse(fs.readFileSync(configPath, 'utf8'));
            }
        } catch (e) {
            console.error('[MultiLlmRouter] Erreur chargement openclaw.json:', e.message);
        }
        return null;
    }

    /**
     * Détermine le modèle cible en fonction du contenu du message
     */
    route(prompt) {
        if (!this.openclawConfig || !this.openclawConfig.agents || !this.openclawConfig.agents.multiLLM) {
            return { provider: 'deepseek', model: 'deepseek-chat' }; // Fallback par défaut
        }

        const multiLLM = this.openclawConfig.agents.multiLLM;
        const lowPrompt = prompt.toLowerCase();

        // 1. Analyse des mots-clés
        for (const [domain, keywords] of Object.entries(multiLLM.keywords)) {
            if (keywords.some(kw => lowPrompt.includes(kw))) {
                const primary = multiLLM.models[domain].primary;
                const mapped = this.mapToProvider(primary);
                return { ...mapped, domain };
            }
        }

        // 2. Fallback général
        const mappedGeneral = this.mapToProvider(multiLLM.models.general.primary);
        return { ...mappedGeneral, domain: 'general' };
    }

    mapToProvider(fullModelName) {
        const [provider, model] = fullModelName.split('/');
        // Transformation pour correspondre aux noms de providers de DirectAIClient
        const providerMap = {
            'anthropic': 'anthropic',
            'deepseek': 'deepseek',
            'openai': 'openai',
            'google': 'gemini'
        };
        return {
            provider: providerMap[provider] || provider,
            model: model || fullModelName
        };
    }

    /**
     * Envoie la requête au modèle approprié
     */
    async query(prompt, options = {}) {
        this.openclawConfig = this.loadConfig(); // Reload config to respect user changes
        this.techRules = this.loadTechRules(); // Reload rules
        const { provider, model, domain } = this.route(prompt);

        // --- Expert Rules Injection (OpenCliw Heritage) ---
        let expertPrompt = '';
        if (this.techRules) {
            // 1. Domain rules
            if (domain && this.techRules[domain]) {
                expertPrompt += `[EXPERT:${domain.toUpperCase()}] ${this.techRules[domain].expert_rules}\n`;
            }
            // 2. Tech-specific keyword detection (React, Node, TS...)
            const techKeywords = ['react', 'node', 'typescript', 'vue', 'tailwind', 'express'];
            techKeywords.forEach(tech => {
                if (prompt.toLowerCase().includes(tech) && this.techRules[tech]) {
                    expertPrompt += `[TECH:${tech.toUpperCase()}] ${this.techRules[tech].expert_rules}\n`;
                }
            });
        }

        const finalPrompt = expertPrompt ? `${expertPrompt}\n---\n\n${prompt}` : prompt;
        console.log(`[MultiLlmRouter] Routage vers ${provider} (${model}) [Domaine: ${domain || 'general'}]`);

        // IMPORTANT: Use a FRESH client for each query to prevent history pollution in parallel calls
        const localClient = new this.client.constructor();

        try {
            localClient.setProvider(provider);
            // On peut ici injecter des instructions spécifiques au modèle si besoin
            return await localClient.sendMessage(finalPrompt);
        } catch (e) {
            console.warn(`[MultiLlmRouter] Erreur avec ${provider}, tentative de fallback...`);
            // Tentative de fallback sur Gemini (standard QoD)
            try {
                localClient.setProvider('gemini');
                return await localClient.sendMessage(prompt);
            } catch (e2) {
                // Ultime recours sur DeepSeek (configuré par défaut dans RetroFit)
                localClient.setProvider('deepseek');
                return await localClient.sendMessage(prompt);
            }
        }
    }
}

module.exports = new MultiLlmRouter();
