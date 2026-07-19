/**
 * OPENCLAW VIDEO ENGINEERING SUITE
 * ================================
 * @version 2.0.0 (Senior Implementation)
 * @description A comprehensive suite for controlling YouTube, analyzing content,
 *              and generating technical blueprints.
 */

const VideoController = require('./controller');
const VideoAnalyst = require('./analyst');
const { exec } = require('child_process');
const { promisify } = require('util');
const execPromise = promisify(exec);

// --- UTILITAIRES ---
const Utils = {
    extractId: (url) => {
        if (!url) return null;
        if (url.includes('v=')) return url.split('v=')[1].split('&')[0];
        if (url.includes('youtu.be/')) return url.split('youtu.be/')[1].split('?')[0];
        return url; // Retourne tel quel si c'est déjà un ID ou inconnu
    }
};

// --- DÉFINITION DE L'OUTIL (AI INTERFACE) ---
const tool = {
    name: 'video-engineer', // Nom unique et professionnel
    description: 'Senior Video Engineering Suite. Can CONTROL playback (seek, pause), PICK results, and ARCHITECT blueprints from video content.',
    parameters: {
        type: 'object',
        properties: {
            action: {
                type: 'string',
                enum: ['launch', 'control', 'analyze_blueprint', 'search_and_pick'],
                description: 'The high-level operation to perform.'
            },
            params: {
                type: 'object',
                description: 'Parameters for the action',
                properties: {
                    url: { type: 'string', description: 'URL for launch/analyze' },
                    query: { type: 'string', description: 'Search query' },
                    command: { type: 'string', enum: ['play', 'pause', 'seek', 'pick_result'], description: 'Control command' },
                    value: { type: 'string', description: 'Value for seek (seconds) or pick (index)' }
                }
            }
        },
        required: ['action']
    },

    // --- LOGIQUE PRINCIPALE ---
    execute: async ({ action, params = {} }) => {
        try {
            // 1. LAUNCHER (Simple & Reliable)
            if (action === 'launch') {
                const target = params.url || 'https://www.youtube.com';
                await execPromise(`start ${target}`);
                return `[VideoSuite] Launched: ${target} (New Tab)`;
            }

            // 2. CONTROLLER (Requires Extension)
            if (action === 'control') {
                const script = VideoController.getCapabilities(params.command, params.value);
                if (!script) return "Error: Unknown control command.";

                return `INSTRUCTION (BROWSER INJECTION REQUIRED):
1. Focus the active YouTube tab.
2. Inject this JS code:
   ${script}`;
            }

            // 3. SEARCH & PICK
            if (action === 'search_and_pick') {
                if (params.query) {
                    const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(params.query)}`;
                    await execPromise(`start ${url}`);
                    return `[VideoSuite] Opened search for "${params.query}". Now use 'control' with 'pick_result' to select a video.`;
                }
            }

            // 4. ARCHITECT (Blueprint Generation)
            if (action === 'analyze_blueprint') {
                // Étape 1 : Obtenir le script d'extraction
                const script = VideoController.getCapabilities('get_transcript');

                // Étape 2 : Donner le prompt à l'agent
                const prompt = VideoAnalyst.getBlueprintPrompt(params.url);

                return `[VideoSuite] ARCHITECT MODE ENGAGED.
STEP 1: Inject this script to extract transcript:
${script}

STEP 2: Once you have the text, process it with this SYSTEM PROMPT:
---
${prompt}
---`;
            }

            return "Error: Unknown action.";

        } catch (error) {
            console.error(error);
            return `[VideoSuite] CRITICAL ERROR: ${error.message}`;
        }
    }
};

module.exports = tool;
