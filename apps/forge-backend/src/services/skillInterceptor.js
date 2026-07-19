'use strict';

/**
 * 🐯 SkillInterceptor — Bypass Cognitif Pré-IA
 * ================================================================
 * Mini Dor #2: Intercepteur intelligent qui détecte les INTENTIONS
 * AVANT de passer à l'IA, et route vers les bons skills/actions.
 *
 * Architecture:
 *   1. Scan l'input utilisateur avec des patterns regex
 *   2. Route vers le skill approprié (nuclear, windows, youtube, etc.)
 *   3. Retourne le résultat OU null (laisse l'IA répondre normalement)
 *
 * Exemples de triggers:
 *   "crée un projet nextjs appelé MonSite"  → Nuclear Engine
 *   "cherche sur youtube lo-fi music"        → YouTube Search
 *   "ouvre chrome"                           → OPEN_APP
 *   "ouvre le dossier E:/QoD dans cursor"   → OPEN_IDE
 *   "exécute la commande git status"         → Windows Command
 */

const webService = require('./webService');

// ── Skill Pattern Registry ──────────────────────────────────────
const SKILL_PATTERNS = {

    // 🚀 NUCLEAR — Création de projet
    nuclear: {
        patterns: [
            /cr[ée]e?[rz]?\s+(?:un\s+|le\s+|la\s+)?(?:nouveau\s+)?projet/i,
            /cr[ée]ation\s+(?:d[eu]\s+|du\s+)?projet/i,
            /new\s+project/i,
            /nouveau\s+projet/i,
            /scaffolding?\s+project/i,
            /init(?:ialise?)?\s+project/i,
            /nuclear\s+project/i,
            /générer?\s+(?:un\s+)?projet/i,
            /genere?r?\s+(?:un\s+)?projet/i,
            /lancer?\s+(?:la\s+)?cr[ée]ation/i,
            /\/scaffold/i,
            /\/create/i,
            /\/nuclear/i
        ],
        handler: 'nuclear'
    },

    // 📺 YOUTUBE — Recherche vidéo
    youtube: {
        patterns: [
            /cherche?[rz]?\s+(?:sur\s+)?youtube/i,
            /youtube[.,]?\s+(?:cherche?[rz]?|recherche?[rz]?)/i,
            /vid[ée]o\s+(?:sur\s+)?youtube/i,
            /recherche?\s+youtube/i,
            /lance?\s+youtube/i,
            /\/youtube\s+(.+)/i
        ],
        handler: 'youtube',
        extractQuery: (msg) => {
            const m = msg.match(/(?:youtube|vid[ée]o)[^:]*[:\s]+(.+)/i)
                || msg.match(/cherche\s+(?:sur\s+youtube\s+)?(.+)/i)
                || msg.match(/\/youtube\s+(.+)/i);
            return m ? m[1].trim() : msg;
        }
    },

    // 🌐 OPEN_URL — Ouvrir une URL
    open_url: {
        patterns: [
            /ouvre?[rz]?\s+(?:l[ae]\s+)?(?:lien|url|page|site)/i,
            /navigue?[rz]?\s+(?:vers|sur)\s+https?:\/\//i,
            /go\s+to\s+https?:\/\//i,
            /accède[rz]?\s+[àa]\s+https?:\/\//i
        ],
        handler: 'open_url',
        extractUrl: (msg) => {
            const m = msg.match(/https?:\/\/[^\s\]]+/i);
            return m ? m[0] : null;
        }
    },

    // ⚡ OPEN_APP — Lancer une application
    open_app: {
        patterns: [
            /ouvre?[rz]?\s+(?:l['']?\s*app(?:lication)?\s+)?([a-zA-Z0-9_\- ]+)/i,
            /lance?[rz]?\s+(?:l['']?\s*app(?:lication)?\s+)?([a-zA-Z0-9_\- ]+)/i,
            /d[ée]marre?[rz]?\s+([a-zA-Z0-9_\- ]+)/i,
            /start\s+([a-zA-Z0-9_\- ]+)/i
        ],
        handler: 'open_app',
        extractApp: (msg) => {
            const m = msg.match(/(?:ouvre?[rz]?|lance?[rz]?|d[ée]marre?[rz]?|start)\s+(?:l['']?\s*app(?:lication)?\s+)?([a-zA-Z0-9_\- ]+)/i);
            return m ? m[1].trim() : null;
        }
    },

    // 💻 OPEN_IDE — Ouvrir dans un IDE
    open_ide: {
        patterns: [
            /ouvre?[rz]?\s+(?:dans\s+)?(?:cursor|vscode|code|antigravity)\s+(.+)/i,
            /(?:cursor|vscode|code)\s+(?:pour\s+|ouvre?\s+)?(.+)/i,
            /open\s+(?:in\s+)?(?:cursor|vscode|code)\s+(.+)/i
        ],
        handler: 'open_ide',
        extractParams: (msg) => {
            // Extract IDE and path
            const m = msg.match(/(?:ouvre?[rz]?\s+(?:dans\s+)?)(cursor|vscode|code|antigravity)\s+(.+)/i)
                || msg.match(/(cursor|vscode|code|antigravity)\s+(?:pour\s+|ouvre?\s+)?(.+)/i);
            if (m) return { ide: m[1].toLowerCase(), path: m[2].trim() };
            return null;
        }
    },

    // 🪟 WINDOWS — Commandes système
    windows: {
        patterns: [
            /ex[ée]cute?[rz]?\s+(?:la\s+)?commande/i,
            /run\s+command/i,
            /lance?\s+(?:la\s+)?commande/i
        ],
        handler: 'windows_command',
        extractCommand: (msg) => {
            const m = msg.match(/(?:ex[ée]cute?[rz]?|run|lance?)[^:]*:\s*(.+)/i);
            return m ? m[1].trim() : null;
        }
    },

    // 🧠 SENIOR_LEAD — Architecture & Planning
    senior_lead: {
        patterns: [
            /\/stack/i,
            /\/wizard/i,
            /plan\s+d['e]mpl[ée]mentation/i,
            /roadmap\s+technique/i,
            /guide\s+de\s+d[ée]veloppement/i,
            /architecture\s+(?:du\s+)?projet/i,
            /gestion\s+de\s+projet/i,
            /\/lead/i
        ],
        handler: 'senior_lead'
    },

    // 💬 WHATSAPP — Envoi de message
    whatsapp: {
        patterns: [
            /envoie?[rz]?\s+(?:un\s+message\s+)?(?:via\s+)?whatsapp/i,
            /whatsapp\s+(?:message\s+)?(?:envoyé?\s+)?à?\s*([0-9+]+)/i,
            /envoie?[rz]?\s+.+\s+[àa]\s+.+\s+via\s+whatsapp/i,
            /\/whatsapp\s+/i
        ],
        handler: 'whatsapp'
    }
};

// ── Main Interceptor ────────────────────────────────────────────
class SkillInterceptor {
    /**
     * Analyse un message et retourne un résultat de skill OU null.
     * Si null → l'IA normale prend le relais.
     */
    async intercept(message) {
        if (!message || typeof message !== 'string') return null;

        const lowerMsg = message.toLowerCase();

        for (const [skillName, config] of Object.entries(SKILL_PATTERNS)) {
            const matched = config.patterns.some(pattern => pattern.test(message));
            if (!matched) continue;

            console.log(`[SkillInterceptor] 🧠 Skill détecté: "${skillName}" pour: "${message.slice(0, 60)}..."`);

            try {
                const result = await this.executeSkill(skillName, config, message);
                if (result) return result;
            } catch (err) {
                console.error(`[SkillInterceptor] ❌ Erreur skill ${skillName}:`, err.message);
            }
        }

        return null; // Pas de skill détecté → IA normale
    }

    /**
     * Execute le handler correspondant au skill détecté
     */
    async executeSkill(skillName, config, message) {
        switch (config.handler) {
            case 'youtube': {
                const query = config.extractQuery ? config.extractQuery(message) : message;
                console.log(`[SkillInterceptor] 📺 YouTube: "${query}"`);
                await webService.searchYouTube(query);
                return {
                    skill: 'youtube',
                    action: 'YOUTUBE_SEARCH',
                    content: `🐯 Je lance la recherche YouTube pour : **"${query}"**\n\nJe viens d'ouvrir YouTube dans ton navigateur avec ta recherche. 📺`
                };
            }

            case 'open_url': {
                const url = config.extractUrl ? config.extractUrl(message) : null;
                if (!url) return null;
                console.log(`[SkillInterceptor] 🌐 URL: "${url}"`);
                await webService.openUrl(url);
                return {
                    skill: 'open_url',
                    action: 'OPEN_URL',
                    content: `🐯 J'ouvre l'URL : **${url}**\n\nLien ouvert dans ton navigateur ! 🚀`
                };
            }

            case 'open_app': {
                const appName = config.extractApp ? config.extractApp(message) : null;
                if (!appName) return null;

                // Filtre les apps trop génériques
                const genericWords = ['le', 'la', 'les', 'un', 'une', 'mon', 'ma', 'le', 'fichier', 'dossier'];
                if (genericWords.includes(appName.toLowerCase().trim())) return null;

                console.log(`[SkillInterceptor] ⚡ App: "${appName}"`);
                await webService.launchApp(appName);
                return {
                    skill: 'open_app',
                    action: 'OPEN_APP',
                    content: `🐯 Je lance l'application : **${appName}**\n\nApplication en cours de démarrage ! ⚡`
                };
            }

            case 'open_ide': {
                const params = config.extractParams ? config.extractParams(message) : null;
                if (!params) return null;
                console.log(`[SkillInterceptor] 💻 IDE: ${params.ide} -> ${params.path}`);
                await webService.openInIde(params.path, params.ide);
                return {
                    skill: 'open_ide',
                    action: 'OPEN_IDE',
                    content: `🐯 J'ouvre **${params.path}** dans **${params.ide.toUpperCase()}** 💻\n\nL'IDE s'ouvre maintenant !`
                };
            }

            case 'windows_command': {
                const cmd = config.extractCommand ? config.extractCommand(message) : null;
                if (!cmd) return null;
                console.log(`[SkillInterceptor] 🖥️ Command: "${cmd}"`);
                const result = await webService.execCommand(cmd);
                const output = result.stdout ? `\n\`\`\`\n${result.stdout}\n\`\`\`` : '';
                return {
                    skill: 'windows_command',
                    action: 'EXEC_COMMAND',
                    content: `🐯 Commande exécutée : \`${cmd}\`${output}\n\n${result.success ? '✅ Succès' : '❌ Erreur: ' + result.error}`
                };
            }

            case 'whatsapp': {
                const m = message.match(/\/whatsapp\s+([0-9+]+)\s+(.+)/i);
                if (m) {
                    const to = m[1];
                    const content = m[2];
                    const GATEWAY_BASE = process.env.GATEWAY_URL || 'http://localhost:18789';
                    try {
                        console.log(`[SkillInterceptor] 💬 WhatsApp direct send to ${to}`);
                        const resp = await fetch(`${GATEWAY_BASE}/api/whatsapp/send`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ to, message: content })
                        });
                        const data = await resp.json();
                        return {
                            skill: 'whatsapp',
                            action: 'WHATSAPP_SEND',
                            content: `🐯 J'ai envoyé ton message WhatsApp à **${to}** : "${content.slice(0, 40)}..." ✅`
                        };
                    } catch (e) {
                        console.error('[SkillInterceptor] WhatsApp Error:', e.message);
                        return {
                            skill: 'whatsapp',
                            content: "🐯 Désolé, je n'ai pas pu joindre le service WhatsApp. Assure-toi que le Gateway est lancé sur le port 18789. ❌"
                        };
                    }
                }
                return null; // Laisse l'IA gérer l'extraction si c'est du langage naturel
            }

            // Pour nuclear et senior_lead, on laisse l'IA gérer mais on log l'intention
            case 'nuclear':
            case 'senior_lead':
                console.log(`[SkillInterceptor] 🚀 Intention ${config.handler} détectée — routing vers IA spécialisée`);
                return null; // L'IA avec le bon system prompt prend le relais

            default:
                return null;
        }
    }

    /**
     * Détecte et EXÉCUTE les actions Tiger dans une réponse IA.
     * Pattern: [ACTION:param]
     */
    async handleTigerActions(aiText, opts = {}) {
        const actions = [];

        try {
            // 1. [OPEN_URL:...]
            const urlMatch = aiText.match(/\[OPEN_URL:(.+?)\]/);
            if (urlMatch) {
                const url = urlMatch[1].trim();
                console.log(`[TigerActions] 🚀 OPEN_URL: ${url}`);
                await webService.openUrl(url);
                actions.push({ type: 'OPEN_URL', payload: url, success: true });
            }

            // 2. [CLOSE_URL:pattern] or [CLOSE_URL]
            const closeMatch = aiText.match(/\[CLOSE_URL:(.+?)\]/);
            if (closeMatch) {
                const pattern = closeMatch[1].trim();
                await webService.closeBrowser(pattern);
                actions.push({ type: 'CLOSE_URL', payload: pattern, success: true });
            } else if (aiText.includes('[CLOSE_URL]')) {
                await webService.closeBrowser();
                actions.push({ type: 'CLOSE_URL', payload: 'all', success: true });
            }

            // 3. [YOUTUBE_SEARCH:...]
            const ytMatch = aiText.match(/\[YOUTUBE_SEARCH:(.+?)\]/);
            if (ytMatch) {
                const query = ytMatch[1].trim();
                await webService.searchYouTube(query);
                actions.push({ type: 'YOUTUBE_SEARCH', payload: query, success: true });
            }

            // 4. [OPEN_IDE:path:ide]
            const ideMatch = aiText.match(/\[OPEN_IDE:(.+?):(.+?)\]/);
            if (ideMatch) {
                const projectPath = ideMatch[1].trim();
                const ide = ideMatch[2].trim();
                await webService.openInIde(projectPath, ide);
                actions.push({ type: 'OPEN_IDE', payload: { path: projectPath, ide }, success: true });
            }

            // 5. [OPEN_APP:name]
            const appMatch = aiText.match(/\[OPEN_APP:(.+?)\]/);
            if (appMatch) {
                const appName = appMatch[1].trim();
                await webService.launchApp(appName);
                actions.push({ type: 'OPEN_APP', payload: appName, success: true });
            }

        } catch (err) {
            console.error(`[TigerActions] ❌ Erreur exécution actions:`, err.message);
        }

        return actions;
    }
}

const skillInterceptor = new SkillInterceptor();

module.exports = skillInterceptor;
module.exports.SkillInterceptor = SkillInterceptor;
module.exports.SKILL_PATTERNS = SKILL_PATTERNS;
