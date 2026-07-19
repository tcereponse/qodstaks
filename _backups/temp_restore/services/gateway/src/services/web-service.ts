
import { exec, execFile } from 'child_process';

const parseAndValidateUrl = (rawUrl: string): string | null => {
    try {
        const u = new URL(String(rawUrl || '').trim());
        if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
        return u.toString();
    } catch {
        return null;
    }
};

export class WebService {
    /**
     * Ouvre une URL dans le navigateur par défaut du PC (Host).
     */
    async openUrl(url: string) {
        const safeUrl = parseAndValidateUrl(url);
        if (!safeUrl) {
            console.warn(`🐯 [WEB] Refusing to open invalid URL: ${url}`);
            return { success: false, error: 'Invalid URL' };
        }

        console.log(`🐯 [WEB] Ouverture de l'URL : ${safeUrl}`);

        // Gestion spéciale pour Comet (Perplexity App)
        if (url.includes('perplexity.ai') || url.toLowerCase().includes('comet')) {
            const cometPath = `C:\\Users\\patri\\AppData\\Local\\Perplexity\\Comet\\Application\\comet.exe`;
            console.log(`🐯 [WEB] Lancement de l'application Comet : ${cometPath}`);
            return new Promise((resolve) => {
                exec(`"${cometPath}"`, (error) => {
                    if (error) {
                        console.error(`🐯 [WEB] Erreur lancement Comet app, repli sur navigateur...`);
                        execFile('cmd', ['/c', 'start', '', safeUrl], { windowsHide: true }, () => resolve({ success: true }));
                    } else {
                        resolve({ success: true });
                    }
                });
            });
        }

        return new Promise((resolve) => {
            execFile('cmd', ['/c', 'start', '', safeUrl], { windowsHide: true }, (error) => {
                if (error) {
                    console.error(`🐯 [WEB] Erreur lors de l'ouverture : ${error}`);
                    resolve({ success: false, error: error.message });
                } else {
                    resolve({ success: true });
                }
            });
        });
    }

    /**
     * Effectue une recherche sur YouTube.
     */
    async searchYouTube(query: string) {
        const searchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
        return this.openUrl(searchUrl);
    }

    /**
     * Ferme n'importe quelle fenêtre (Navigateur ou Application PWA/Electron).
     */
    async closeBrowser(pattern?: string) {
        console.log(`🐯 [WEB] Demande de fermeture : ${pattern || 'GLOBALE'}`);

        return new Promise((resolve) => {
            const protect = "($_.MainWindowTitle -notlike '*localhost*') -and ($_.MainWindowTitle -notlike '*808*') -and ($_.MainWindowTitle -notlike '*QOD*') -and ($_.MainWindowTitle -notlike '*Tiger Dashboard*')";

            let psCommand = "";
            if (pattern) {
                psCommand = `powershell -Command "Get-Process | Where-Object { (($_.MainWindowTitle -like '*${pattern}*') -or ($_.ProcessName -like '*${pattern}*')) -and ${protect} } | Stop-Process -Force"`;
            } else {
                const browsers = "chrome,msedge,brave,firefox,opera,iexplore";
                psCommand = `powershell -Command "Get-Process ${browsers} -ErrorAction SilentlyContinue | Where-Object { ($_.MainWindowTitle -ne '') -and ${protect} } | Stop-Process -Force"`;
            }

            exec(psCommand, (error) => {
                resolve({ success: true });
            });
        });
    }

    /**
     * Lance une application locale par son nom ou son chemin.
     * Utilise Get-StartApps pour trouver dynamiquement n'importe quel logiciel installé.
     */
    async launchApp(appName: string) {
        console.log(`🐯 [LAUNCHER] Recherche dynamique de : ${appName}`);

        const appMap: { [key: string]: string } = {
            'comet': `C:\\Users\\patri\\AppData\\Local\\Perplexity\\Comet\\Application\\comet.exe`,
            'solar2d': `C:\\Program Files (x86)\\Corona Labs\\Corona\\Corona Simulator.exe`,
            'corona': `C:\\Program Files (x86)\\Corona Labs\\Corona\\Corona Simulator.exe`,
            'steam': 'steam' // Steam est généralement dans le PATH
        };

        // 1. Vérifie les alias manuels prioritaires
        const cleanName = appName.toLowerCase().trim();
        if (appMap[cleanName]) {
            const target = appMap[cleanName];
            console.log(`🐯 [LAUNCHER] Alias trouvé : ${target}`);
            if (target === 'steam') {
                exec('start steam://open/main', (err) => { });
                return { success: true };
            }
            return new Promise((resolve) => {
                exec(`"${target}"`, (error) => resolve({ success: !error }));
            });
        }

        // 2. Recherche dynamique via PowerShell (Start Menu Apps)
        // Utilisation de guillemets simples pour éviter l'interprétation du $ par JS ou CMD
        const psFindCmd = `powershell -Command "Get-StartApps | Where-Object { $_.Name -like '*${appName}*' } | Select-Object -ExpandProperty AppID -First 1"`;

        return new Promise((resolve) => {
            exec(psFindCmd, (error, stdout) => {
                const appId = stdout.trim();
                if (appId) {
                    console.log(`🐯 [LAUNCHER] Application trouvée (AppID) : ${appId}`);
                    // Commande spéciale pour lancer via shell:AppsFolder
                    exec(`explorer.exe shell:AppsFolder\\${appId}`, (err2) => {
                        if (err2) {
                            // Fallback direct
                            exec(`start explorer.exe shell:AppsFolder\\${appId}`, () => resolve({ success: true }));
                        } else {
                            resolve({ success: true });
                        }
                    });
                } else {
                    console.log(`🐯 [LAUNCHER] Non trouvé dans StartApps, tentative de lancement direct name...`);
                    // On essaie de lancer le nom directement (si c'est dans le PATH)
                    exec(`start ${appName}`, (err3) => {
                        if (err3) {
                            // On tente de chercher le raccourci dans le menu démarrer suggéré par le client
                            const userStartMenu = `C:\\Users\\patri\\AppData\\Roaming\\Microsoft\\Windows\\Start Menu\\Programs`;
                            exec(`dir /s /b "${userStartMenu}\\*${appName}*.lnk"`, (err4, stdout2) => {
                                const shortcut = stdout2.trim().split('\n')[0];
                                if (shortcut) {
                                    exec(`"${shortcut}"`, () => resolve({ success: true }));
                                } else {
                                    resolve({ success: false });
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
}
