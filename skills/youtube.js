/**
 * SKILL YOUTUBE
 * Usage: Ouvre YouTube et recherche des vidéos
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execPromise = promisify(exec);

// Définition de la structure de l'outil pour l'IA
const tool = {
    name: 'youtube-launcher', // Renommé pour clarté
    description: 'Opens a NEW YouTube tab/window. WARNING: Do NOT use this for "stop", "pause" or "change video in same tab". Use "youtube-remote" instead.',
    parameters: {
        type: 'object',
        properties: {
            action: {
                type: 'string',
                enum: ['search', 'channel', 'video', 'home'],
                description: 'The action to perform'
            },
            query: {
                type: 'string',
                description: 'Search terms (for search action)'
            },
            channel: {
                type: 'string',
                description: 'Channel name (for channel action)'
            },
            videoId: {
                type: 'string',
                description: 'Video ID (for video action)'
            }
        },
        required: ['action']
    },
    // Fonction d'exécution
    execute: async (params) => {
        const { action, query, channel, videoId } = params;
        try {
            if (action === 'search' && query) {
                const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
                await execPromise(`start ${url}`);
                return `Opened YouTube search for: ${query}`;
            }
            else if (action === 'channel' && channel) {
                const url = `https://www.youtube.com/@${channel}`;
                await execPromise(`start ${url}`);
                return `Opened channel: ${channel}`;
            }
            else if (action === 'video' && videoId) {
                const url = `https://www.youtube.com/watch?v=${videoId}`;
                await execPromise(`start ${url}`);
                return `Opened video: ${videoId}`;
            }
            else {
                await execPromise('start https://www.youtube.com');
                return 'Opened YouTube homepage';
            }
        } catch (error) {
            return `Error: ${error.message}`;
        }
    }
};

// Exportation pour le Gateway
module.exports = tool;
