'use strict';

const { solveTigerChat, generateDeltaMission, generateText } = require('./aiService');
const SupabaseService = require('./supabaseService');

/**
 * TigerBrainService
 * 
 * Le point d'entrée central pour toute l'intelligence de Tiger IA.
 * Gère le routage des messages vers les différentes compétences (Chat, Mission, Build, etc.)
 */
class TigerBrainService {
    /**
     * Traite un message utilisateur provenant de n'importe quelle interface.
     * @param {Object} options 
     * @param {string} options.message - Le message de l'utilisateur
     * @param {string} [options.projectPath] - Chemin du projet actif
     * @param {Object} [options.context] - Contexte additionnel (fichiers ouverts, etc.)
     * @returns {Promise<Object>} - La réponse de Tiger
     */
    async processMessage({ message, projectPath, context = {} }) {
        const input = String(message || '').trim();
        if (!input) return { reply: "Je t'écoute ! Dis-moi ce que tu veux faire. 🐯" };

        console.log(`[TIGER BRAIN] Processing: "${input.slice(0, 50)}..."`);

        // SÉCURITÉ V3 : Interdiction formelle du dossier source
        const forbiddenPath = 'e:\\qodstaks';
        const projectsRoot = String(process.env.FORGE_PROJECTS_ROOT || 'e:\\qod\\projects');
        const normalizedProject = String(projectPath || '').toLowerCase();
        const normalizedInput = input.toLowerCase();

        /* 
        // SÉCURITÉ V3 : Désactivée pour permettre l'accès total à E:/
        if (normalizedProject === forbiddenPath || normalizedInput.includes(forbiddenPath)) {
            if (!normalizedInput.includes('projects') && !normalizedInput.includes('staks-build')) {
                return {
                    reply: `⚠️ **Accès Refusé** : Par mesure de sécurité, je ne suis pas autorisé à intervenir directement sur la racine source \`e:\\Qodstaks\`. Les projets doivent être créés en dehors de Qodstaks, par exemple sous \`${projectsRoot}\`. 🐯`,
                    success: false
                };
            }
        }
        */
        const isMission = this._isMissionInstruction(input);

        if (isMission && projectPath) {
            try {
                const missionResult = await generateDeltaMission({ instruction: input, projectPath, projectContext: context });

                // Background Recording
                SupabaseService.recordMission({
                    instruction: input,
                    status: 'delta-mission',
                    projectPath: projectPath,
                    result: JSON.stringify(missionResult)
                }).catch(err => console.error('🐯 [DB] Mission record failed:', err.message));

                return missionResult;
            } catch (err) {
                console.error('[TIGER BRAIN] Mission error, falling back to chat:', err.message);
            }
        }

        // 2. Sinon, utiliser le moteur de chat intelligent
        try {
            const chatResponse = await solveTigerChat(input, projectPath);
            return {
                reply: chatResponse,
                success: true
            };
        } catch (err) {
            console.error('[TIGER BRAIN] Chat error:', err.message);
            return {
                reply: `Désolé, j'ai rencontré une petite difficulté technique : ${err.message}. Je reste à l'écoute ! 🐯`,
                success: false
            };
        }
    }

    /**
     * Routine de détection simple pour les missions
     */
    _isMissionInstruction(text) {
        const triggers = [
            'refactor', 'optimise', 'corrige', 'ajoute', 'crée', 'génère',
            'répare', 'audit', 'change', 'modifie', 'nettoie', 'fix',
            'build', 'scaffold', 'implemente'
        ];
        const lower = text.toLowerCase();
        return triggers.some(t => lower.includes(t)) || text.length > 80;
    }
}

module.exports = new TigerBrainService();
