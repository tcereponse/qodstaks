/**
 * Skills Manager - Manage and execute MCP Skills
 */

import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';
import { createRequire } from 'module';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const require = createRequire(import.meta.url);

export class SkillsManager {
    constructor(client) {
        this.client = client;
        this.availableSkills = [];
        this.loadedSkills = new Map(); // Cache des skills chargés
        this.skillsPath = path.join(__dirname, '..', 'skills');
        this.customSkillsPath = path.join(__dirname, '..', 'skills', 'custom');
        this.skillPatterns = {
            senior_engineering_lead: [
                /\/stack/i,
                /\/wizard/i,
                /\/create/i,
                /nuclear/i,
                /plan\s+d['e]mpl[ée]mentation/i,
                /architecture/i,
                /roadmap\s+technique/i,
                /guide\s+de\s+d[ée]veloppement/i,
                /lead\s+engineering/i,
                /autonomie/i,
                /gestion\s+de\s+projet/i,
                /suivi\s+des\s+t[âa]ches/i,
                /organisation\s+complexe/i,
                /cr[ée]e?\s+(?:un\s+|le\s+|la\s+)?projet/i,
                /cr[ée]ation\s+(?:du\s+)?projet/i,
                /continuer?\s+(?:la\s+)?cr[ée]ation/i,
                /lancer?\s+(?:la\s+)?cr[ée]ation/i,
                /cr[ée]e?\s+(?:avec\s+)?le\s+protocole\s+nuclear/i,
                /scaffolding\s+project/i,
                /init\s+project/i
            ],
            whatsapp: [
                /envoie?\s+(?:un\s+)?message\s+whatsapp/i,
                /whatsapp.*envoie?/i,
                /envoie?\s+(?:un\s+)?whatsapp/i,
                /message\s+whatsapp\s+(?:à|a)\s+(.+)/i
            ],
            youtube: [
                /cherche?\s+(?:sur\s+)?youtube/i,
                /youtube.*cherche?/i,
                /vid[ée]o\s+youtube/i,
                /recherche?\s+youtube/i
            ],
            windows: [
                /ex[ée]cute?\s+(?:la\s+)?commande/i,
                /ouvre?\s+(?:un\s+|le\s+|la\s+)?(?:programme|app|application)/i,
                /d[ée]marre?\s+(?:le\s+|la\s+)?(?:programme|app|application)/i
            ],
            ui_doctor: [
                /refonte\s+premium/i,
                /am[ée]liore?\s+(?:l'|la\s+)?ui/i,
                /fix\s+(?:le\s+)?css/i,
                /premium\s+style/i,
                /ajoute?\s+(?:du\s+)?tailwind/i,
                /\/fix/i,
                /\/ui/i
            ]
        };
    }

    /**
     * Load available skills from Gateway
     */
    async loadSkills() {
        try {
            // 1. Scan local skills (Gateway RPC skills.list not implemented)
            // Note: Le Gateway OpenClaw communique uniquement via chat, pas via RPC pour les skills
            const localSkills = new Set(this.availableSkills.map(s => s.name || s.id));

            const scanDir = async (dirPath, category) => {
                try {
                    const { readdir } = await import('fs/promises');
                    const items = await readdir(dirPath, { withFileTypes: true });
                    for (const item of items) {
                        if (item.name.startsWith('.')) continue;

                        const isJsFile = item.isFile() && item.name.endsWith('.js');
                        const isSkillDir = item.isDirectory();

                        if (isJsFile || isSkillDir) {
                            const name = item.name.replace('.js', '');
                            if (!localSkills.has(name)) {
                                this.availableSkills.push({
                                    id: name,
                                    name: name,
                                    category: category,
                                    description: `Skill local ${isSkillDir ? '(Dossier)' : '(JS)'}`
                                });
                                localSkills.add(name);
                            }
                        }
                    }
                } catch (e) { }
            };

            await scanDir(this.skillsPath, 'standard');
            await scanDir(this.customSkillsPath, 'custom');

            console.log(`✅ ${this.availableSkills.length} skills chargés (${localSkills.size} uniques)\n`);
        } catch (error) {
            console.error('Erreur chargement skills:', error.message);
        }
    }

    /**
     * Detect if message should use a skill
     */
    detectSkill(message) {
        for (const [skillName, patterns] of Object.entries(this.skillPatterns)) {
            for (const pattern of patterns) {
                if (pattern.test(message)) {
                    return {
                        name: skillName,
                        pattern: pattern
                    };
                }
            }
        }
        return null;
    }

    /**
     * Execute a skill
     */
    async executeSkill(skillName, paramsOrMessage) {
        try {
            console.log(`\n🔧 Exécution du skill: ${skillName}\n`);

            // Essayer d'abord de charger le skill localement
            const localSkill = await this._loadLocalSkill(skillName);
            if (localSkill && typeof localSkill.execute === 'function') {
                console.log(`[SkillsManager] Exécution locale du skill: ${skillName}`);
                const result = await localSkill.execute(paramsOrMessage);
                console.log(`[DEBUG SkillsManager] Résultat local:`, JSON.stringify(result, null, 2));
                return result;
            }

            // Fallback: Envoyer au Gateway
            console.log(`[SkillsManager] Fallback au Gateway pour le skill: ${skillName}`);

            const isObject = typeof paramsOrMessage === 'object' && paramsOrMessage !== null;
            const payload = {
                type: 'skill', // Changed from 'chat' to support structured responses
                skill: skillName
            };

            if (isObject) {
                payload.params = paramsOrMessage;
            } else {
                payload.params = { query: paramsOrMessage };
            }

            console.log(`[DEBUG SkillsManager] Payload envoyé au Gateway:`, JSON.stringify(payload, null, 2));

            const response = await this.client.send(payload);

            console.log(`[DEBUG SkillsManager] Réponse du Gateway:`, JSON.stringify(response, null, 2));

            // Return the full response object so the TUI can handle special fields like isTaskList
            return response;
        } catch (error) {
            console.error(`[ERROR SkillsManager] Erreur: ${error.message}`);
            throw new Error(`Erreur skill ${skillName}: ${error.message}`);
        }
    }

    /**
     * Charge un skill localement à partir du fichier système
     */
    async _loadLocalSkill(skillName) {
        // Vérifier le cache
        if (this.loadedSkills.has(skillName)) {
            return this.loadedSkills.get(skillName);
        }

        try {
            // 1. Essayer dans le dossier custom (expérimental)
            try {
                const customPath = path.join(this.customSkillsPath, `${skillName}.js`);
                const fileUrl = pathToFileURL(customPath).href;
                const skill = await import(fileUrl);
                const skillInstance = skill.default || skill;
                this.loadedSkills.set(skillName, skillInstance);
                console.log(`[SkillsManager] Skill custom chargé avec succès: ${skillName}`);
                return skillInstance;
            } catch (custErr) {
                // Silencieux pour le dossier custom
            }

            // 2. Essayer dans le dossier standard (openclaw)
            try {
                const jsPath = path.join(this.skillsPath, `${skillName}.js`);
                const fileUrl = pathToFileURL(jsPath).href;
                const skill = await import(fileUrl);
                const skillInstance = skill.default || skill;
                this.loadedSkills.set(skillName, skillInstance);
                console.log(`[SkillsManager] Skill standard chargé avec succès: ${skillName}`);
                return skillInstance;
            } catch (jsErr) {
                console.log(`[SkillsManager] Erreur import local standard (${skillName}): ${jsErr.message}`);
            }

            return null;
        } catch (error) {
            console.error(`[ERROR SkillsManager] Erreur lors du chargement du skill ${skillName}:`, error.message);
            return null;
        }
    }

    /**
     * Get skills list
     */
    getSkills() {
        return this.availableSkills;
    }
}
