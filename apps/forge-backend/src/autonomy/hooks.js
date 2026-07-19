'use strict';

/**
 * hooks.js
 * 
 * Système de hooks événementiels pour le pipeline d'autonomie Tiger.
 * Permet d'ajouter des comportements modulaires sans modifier le cœur de l'orchestrateur.
 */

class HookManager {
    constructor() {
        this.hooks = new Map();
        // Liste des hooks officiels
        this.registry = [
            'BeforePipeline',
            'BeforeAudit',
            'AfterAudit',
            'BeforeGapFill',
            'AfterGapFill',
            'BeforeDepFix',
            'AfterDepFix',
            'BeforeEnvBoot',
            'AfterEnvBoot',
            'BeforeValidate',
            'AfterValidate',
            'AfterPipeline',
            'OnSelfRepair'
        ];

        this.registry.forEach(hookName => {
            this.hooks.set(hookName, []);
        });
    }

    /**
     * Enregistre une fonction sur un hook.
     * @param {string} hookName 
     * @param {Function} fn - Doit être asynchrone : async (ctx) => { ... }
     * @param {number} priority - Plus bas = exécuté en premier (défaut 100)
     */
    register(hookName, fn, priority = 100) {
        if (!this.hooks.has(hookName)) {
            console.warn(`[Hooks] Le hook "${hookName}" n'existe pas dans le registre.`);
            return;
        }
        this.hooks.get(hookName).push({ fn, priority });
        this.hooks.get(hookName).sort((a, b) => a.priority - b.priority);
    }

    /**
     * Exécute tous les handlers d'un hook séquentiellement.
     * @param {string} hookName 
     * @param {Object} ctx - Le contexte partagé par le pipeline
     */
    async trigger(hookName, ctx) {
        const handlers = this.hooks.get(hookName) || [];
        for (const handler of handlers) {
            try {
                await handler.fn(ctx);
            } catch (e) {
                console.error(`[Hooks] Erreur dans le hook "${hookName}" :`, e.message);
                if (ctx.sseStream) {
                    const { sendLog } = require('./tigerOrchestrator');
                    sendLog(ctx.sseStream, `[HOOK ERROR] ${hookName}: ${e.message}`);
                }
            }
        }
    }
}

const instance = new HookManager();
module.exports = instance;
