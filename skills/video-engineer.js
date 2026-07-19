/**
 * OPENCLAW VIDEO ENGINEERING SUITE (Bundled)
 * ==========================================
 * Fusion du Controller, Analyst et Facade pour éviter les erreurs de chemin.
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execPromise = promisify(exec);

// --- 1. CONTROLLER (Mécanique) ---
class VideoController {
    static getCapabilities(command, value) {
        const DOM = {
            video: "document.querySelector('video')",
            results: "document.querySelectorAll('ytd-video-renderer a#thumbnail')"
        };

        const strategies = {
            'pause': `${DOM.video}.pause()`,
            'play': `${DOM.video}.play()`,
            'stop': `${DOM.video}.pause(); ${DOM.video}.currentTime = 0`,
            'seek': () => {
                const time = parseInt(value, 10);
                return `${DOM.video}.currentTime = ${time}`;
            },
            'pick_result': () => {
                const idx = parseInt(value, 10) - 1;
                return `var list = ${DOM.results}; if(list[${idx}]) list[${idx}].click();`;
            },
            'get_transcript': () => {
                return `(function(){ 
                    var btn = document.querySelector('button[aria-label="Show transcript"]') || document.querySelector('ytd-text-inline-expander');
                    if(btn) btn.click();
                    setTimeout(() => {
                        var lines = document.querySelectorAll('ytd-transcript-segment-renderer');
                        if(lines.length) console.log("TRANSCRIPT:" + Array.from(lines).map(l => l.innerText).join(' '));
                    }, 1000);
                })()`;
            }
        };
        const strategy = strategies[command];
        return (typeof strategy === 'function') ? strategy() : strategy;
    }
}

// --- 2. ANALYST (Prompting) ---
class VideoAnalyst {
    static getBlueprintPrompt(url) {
        return `
ROLE: Senior System Architect
TASK: Reverse Engineer this video content into a production-ready Technical Blueprint.
CONTEXT: ${url}
OUTPUT FORMAT: Markdown (Vision, Architecture, Stack, Schema, Plan).
`;
    }
}

// --- 3. FACADE (Tool Definition) ---
const tool = {
    name: 'video-engineer',
    description: 'Senior Video Engineering Suite. Can CONTROL playback (seek, pause), PICK results, and ARCHITECT blueprints.',
    parameters: {
        type: 'object',
        properties: {
            action: { type: 'string', enum: ['launch', 'control', 'analyze_blueprint', 'search_and_pick'] },
            params: {
                type: 'object',
                properties: {
                    url: { type: 'string' },
                    query: { type: 'string' },
                    command: { type: 'string', enum: ['play', 'pause', 'seek', 'pick_result'] },
                    value: { type: 'string' }
                }
            }
        },
        required: ['action']
    },
    execute: async ({ action, params = {} }) => {
        try {
            if (action === 'launch') {
                await execPromise(`start ${params.url || 'https://www.youtube.com'}`);
                return `Launched: ${params.url}`;
            }
            if (action === 'control') {
                const script = VideoController.getCapabilities(params.command, params.value);
                return `INSTRUCTION: Inject this JS: ${script}`;
            }
            if (action === 'analyze_blueprint') {
                return `INSTRUCTION: 1. Inject Transcript Script. 2. Use Prompt: ${VideoAnalyst.getBlueprintPrompt(params.url)}`;
            }
            if (action === 'search_and_pick') {
                await execPromise(`start https://www.youtube.com/results?search_query=${encodeURIComponent(params.query)}`);
                return `Opened search for "${params.query}". Use control/pick_result next.`;
            }
            return "Unknown action.";
        } catch (e) { return `Error: ${e.message}`; }
    }
};

module.exports = tool;
