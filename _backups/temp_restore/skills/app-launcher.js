/**
 * SKILL APP LAUNCHER
 * Usage: Lance des applications Windows
 */

const { exec } = require('child_process');
const { promisify } = require('util');
const execPromise = promisify(exec);

const apps = {
    'chrome': 'start chrome',
    'edge': 'start msedge',
    'firefox': 'start firefox',
    'vscode': 'code',
    'code': 'code',
    'notepad': 'notepad',
    'calc': 'calc',
    'calculator': 'calc',
    'paint': 'mspaint',
    'explorer': 'explorer',
    'cmd': 'start cmd',
    'youtube': 'start https://www.youtube.com',
    'google': 'start https://www.google.com'
};

const tool = {
    name: 'app-launcher',
    description: 'Launches local applications or opens URLs. Use this when the user asks to open/launch a program.',
    parameters: {
        type: 'object',
        properties: {
            app: {
                type: 'string',
                description: 'The application name (e.g., chrome, vscode, calculator)'
            },
            url: {
                type: 'string',
                description: 'A URL to open if it is a website'
            }
        }
    },
    execute: async ({ app, url }) => {
        try {
            if (url) {
                await execPromise(`start ${url}`);
                return `Opened URL: ${url}`;
            }

            if (app) {
                const key = app.toLowerCase().trim();
                const command = apps[key];

                if (command) {
                    await execPromise(command);
                    return `Launched application: ${app}`;
                } else {
                    // Essai générique
                    // Attention: ceci est risqué, mais pratique. On limite aux commandes simples.
                    return `Application unknown. I know: ${Object.keys(apps).join(', ')}`;
                }
            }

            return "No app specified.";
        } catch (error) {
            return `Error launching: ${error.message}`;
        }
    }
};

module.exports = tool;
