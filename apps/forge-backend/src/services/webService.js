'use strict';

/**
 * 🐯 WebService — Tiger IA Computer Control
 * ================================================================
 * Ported & enhanced from QoD engine/web-service.ts
 * Mini Dor #1: Contrôle Ordinateur via Actions IA
 *
 * Capabilities:
 *   openUrl(url)          — Ouvre une URL dans le navigateur par défaut
 *   searchYouTube(query)  — Recherche sur YouTube
 *   closeBrowser(pattern) — Ferme navigateurs (Chrome, Edge, Firefox...)
 *   launchApp(name)       — Lance n'importe quelle app Windows
 *
 * Usage in AI responses:
 *   [OPEN_URL:https://...]
 *   [CLOSE_URL:youtube]
 *   [CLOSE_URL]            (global)
 *   [YOUTUBE_SEARCH:query]
 *   [OPEN_APP:comet]
 *   [OPEN_IDE:path:cursor]
 */

const { exec, execFile } = require('child_process');

// --- App alias map (Windows only) ---
const APP_ALIASES = {
    'comet': `C:\\Users\\patri\\AppData\\Local\\Perplexity\\Comet\\Application\\comet.exe`,
    'solar2d': `C:\\Program Files (x86)\\Corona Labs\\Corona\\Corona Simulator.exe`,
    'corona': `C:\\Program Files (x86)\\Corona Labs\\Corona\\Corona Simulator.exe`,
    'steam': '__steam__',
    'vscode': 'code',
    'cursor': 'cursor',
    'antigravity': 'antigravity',
    'notepad': 'notepad.exe',
    'explorer': 'explorer.exe'
};

// --- Browser process names for closeBrowser ---
const BROWSER_PROCESSES = 'chrome,msedge,brave,firefox,opera,iexplore';

// --- Safe URL validation ---
function isValidUrl(raw) {
    try {
        const url = new URL(raw);
        return url.protocol === 'http:' || url.protocol === 'https:';
    } catch {
        return false;
    }
}

// --- Execute shell command with promise wrapper ---
function shellExec(cmd) {
    return new Promise((resolve) => {
        exec(cmd, { timeout: 10000 }, (error, stdout) => {
            if (error) {
                console.warn(`[WebService] Shell error: ${error.message}`);
                resolve({ success: false, error: error.message, stdout: stdout?.trim() });
            } else {
                resolve({ success: true, stdout: stdout?.trim() });
            }
        });
    });
}

class WebService {
    /**
     * Ouvre une URL dans le navigateur par défaut du PC.
     * Support spécial pour Comet (Perplexity App)
     */
    async openUrl(url) {
        if (!isValidUrl(url)) {
            console.warn(`[WebService] ⚠️ URL invalide refusée: ${url}`);
            return { success: false, error: 'Invalid URL' };
        }

        console.log(`🐯 [WebService] Ouverture URL: ${url}`);

        // Gestion spéciale pour Comet (Perplexity)
        if (url.includes('perplexity.ai') || url.toLowerCase().includes('comet')) {
            const cometPath = APP_ALIASES['comet'];
            console.log(`🐯 [WebService] Lancement Comet: ${cometPath}`);
            return new Promise((resolve) => {
                exec(`"${cometPath}"`, (error) => {
                    if (error) {
                        console.warn(`[WebService] Comet non trouvé, repli sur navigateur...`);
                        exec(`start ${url}`, () => resolve({ success: true, fallback: true }));
                    } else {
                        resolve({ success: true });
                    }
                });
            });
        }

        return shellExec(`start ${url}`);
    }

    /**
     * Recherche sur YouTube
     */
    async searchYouTube(query) {
        const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
        console.log(`🐯 [WebService] 📺 YouTube Search: "${query}"`);
        return this.openUrl(searchUrl);
    }

    /**
     * Ferme navigateurs ou une fenêtre spécifique via PowerShell.
     * Protège les fenêtres locales (localhost, Tiger Dashboard, QOD)
     */
    async closeBrowser(pattern = null) {
        console.log(`🐯 [WebService] 🔒 Fermeture: ${pattern || 'GLOBALE'}`);

        const protect = [
            `($_.MainWindowTitle -notlike '*localhost*')`,
            `($_.MainWindowTitle -notlike '*808*')`,
            `($_.MainWindowTitle -notlike '*QOD*')`,
            `($_.MainWindowTitle -notlike '*Tiger*')`,
            `($_.MainWindowTitle -notlike '*Qodstaks*')`
        ].join(' -and ');

        let psCommand;
        if (pattern) {
            // Fermeture ciblée par pattern
            const safe = pattern.replace(/['"\\]/g, ''); // sanitize
            psCommand = `powershell -Command "Get-Process | Where-Object { (($_.MainWindowTitle -like '*${safe}*') -or ($_.ProcessName -like '*${safe}*')) -and ${protect} } | Stop-Process -Force"`;
        } else {
            // Fermeture globale des navigateurs
            psCommand = `powershell -Command "Get-Process ${BROWSER_PROCESSES} -ErrorAction SilentlyContinue | Where-Object { ($_.MainWindowTitle -ne '') -and ${protect} } | Stop-Process -Force"`;
        }

        return shellExec(psCommand);
    }

    /**
     * Lance une application par son nom.
     * Recherche dynamiquement via Get-StartApps puis dans le Start Menu.
     */
    async launchApp(appName) {
        console.log(`🐯 [WebService] ⚡ Lancement App: "${appName}"`);

        const cleanName = appName.toLowerCase().trim();

        // 1. Vérifier les alias prioritaires
        if (APP_ALIASES[cleanName]) {
            const target = APP_ALIASES[cleanName];

            if (target === '__steam__') {
                return shellExec('start steam://open/main');
            }

            if (target === 'code' || target === 'cursor' || target === 'antigravity') {
                return shellExec(`${target}`);
            }

            // EXE direct
            return new Promise((resolve) => {
                exec(`"${target}"`, (error) => {
                    if (error) {
                        console.warn(`[WebService] Alias EXE échoué, fallback...`);
                        this.launchAppDynamic(appName).then(resolve);
                    } else {
                        resolve({ success: true });
                    }
                });
            });
        }

        // 2. Recherche dynamique
        return this.launchAppDynamic(appName);
    }

    /**
     * Recherche dynamique via PowerShell Get-StartApps
     */
    async launchAppDynamic(appName) {
        const safe = appName.replace(/['"\\]/g, '');
        const psFindCmd = `powershell -Command "Get-StartApps | Where-Object { $_.Name -like '*${safe}*' } | Select-Object -ExpandProperty AppID -First 1"`;

        return new Promise((resolve) => {
            exec(psFindCmd, { timeout: 8000 }, (error, stdout) => {
                const appId = (stdout || '').trim();
                if (appId) {
                    console.log(`🐯 [WebService] App trouvé via StartApps: ${appId}`);
                    exec(`explorer.exe shell:AppsFolder\\${appId}`, (err2) => {
                        if (err2) {
                            exec(`start explorer.exe shell:AppsFolder\\${appId}`, () => resolve({ success: true }));
                        } else {
                            resolve({ success: true });
                        }
                    });
                } else {
                    // Fallback: lancement direct par nom
                    console.log(`[WebService] Tentative lancement direct: ${appName}`);
                    exec(`start ${appName}`, (err3) => {
                        if (err3) {
                            // Scan Start Menu shortcuts
                            const userStartMenu = `C:\\Users\\patri\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs`;
                            exec(`dir /s /b "${userStartMenu}\\*${safe}*.lnk"`, (err4, stdout2) => {
                                const shortcut = (stdout2 || '').trim().split('\n')[0];
                                if (shortcut) {
                                    exec(`"${shortcut}"`, () => resolve({ success: true }));
                                } else {
                                    resolve({ success: false, error: `App non trouvée: ${appName}` });
                                }
                            });
                        } else {
                            resolve({ success: true });
                        }
                    });
                }
            });
        });
    }

    /**
     * Ouvre un projet dans un IDE spécifique
     */
    async openInIde(projectPath, ide = 'cursor') {
        const commandMap = {
            'vscode': 'code',
            'cursor': 'cursor',
            'antigravity': 'antigravity',
            'code': 'code'
        };

        const command = commandMap[ide.toLowerCase()] || 'cursor';
        console.log(`🐯 [WebService] 💻 IDE: ${command} -> ${projectPath}`);

        return new Promise((resolve) => {
            exec(`${command} "${projectPath}"`, (error) => {
                if (error) {
                    console.error(`[WebService] IDE open error: ${error.message}`);
                    resolve({ success: false, error: error.message });
                } else {
                    resolve({ success: true });
                }
            });
        });
    }

    /**
     * Exécute une commande PowerShell/CMD directement
     * (admin-only — ne pas exposer sans vérification de rôle)
     */
    async execCommand(command) {
        console.log(`🐯 [WebService] 🖥️ Command: ${command}`);
        return shellExec(command);
    }
}

module.exports = new WebService();
module.exports.WebService = WebService;
