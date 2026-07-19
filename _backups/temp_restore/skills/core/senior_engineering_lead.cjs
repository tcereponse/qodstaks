/**
 * SKILL SENIOR ENGINEERING LEAD ++ FOR OPENCLAW (CommonJS Version)
 * ============================================
 * Fournit des directives d'architecture et de direction technique basées sur le modèle QOD.
 */

const fs = require('fs').promises;
const path = require('path');

class SeniorEngineeringLeadSkill {
    constructor() {
        this.name = 'senior_engineering_lead';
        this.description = 'Compétence de Direction Technique et Architecture (Modèle Nuclear QOD)';
        this.version = '3.0.0';

        // Chemins vers les ressources - résolus à partir du répertoire du script
        this.basePath = path.join(__dirname, 'senior_engineering_lead');
        this.templatesPath = path.join(this.basePath, 'templates');
        this.referencesPath = path.join(this.basePath, 'references');

        console.log(`[SeniorLead-CJS] Constructor: __dirname=${__dirname}`);
        console.log(`[SeniorLead-CJS] basePath=${this.basePath}`);
    }

    /**
     * Point d'entrée principal de la skill
     */
    async execute(params) {
        // Handle both string (chat message) and object (wizard params) inputs
        let action, projectName, query, projectPath;

        if (typeof params === 'string') {
            // Format: simple message from chat
            query = params;
            projectName = '';
            action = '';
            projectPath = '';
        } else {
            // Format: object from wizard
            ({ action, projectName, query, projectPath } = params || {});
            query = query || '';
        }

        let contextEnrichment = '';
        const lowerQuery = query.toLowerCase();

        // 2. Détection du Nom du Projet (Centralisé - Strategie multi-niveaux)
        // a. Priorité aux guillemets (si l'utilisateur a écrit "mon-projet")
        const quoteMatch = lowerQuery.match(/["']([^"']{2,})["']/);

        // b. Extraction par mots-clés (en sautant les articles et le mot 'projet' lui-même)
        const keywordMatch = lowerQuery.match(/\b(?:projet|project|crée|cree|create)\s+(?:un\s+|le\s+|the\s+|a\s+)?(?:projet\s+|project\s+)?([a-zA-Z0-9_-]+)/i);

        let resolvedProjectName = projectName || (quoteMatch ? quoteMatch[1] : (keywordMatch ? keywordMatch[1] : null));

        // c. Nettoyage final : si on a capturé 'projet', c'est une erreur de détection
        if (resolvedProjectName === 'projet' || resolvedProjectName === 'project') {
            const fallbackMatch = lowerQuery.match(/\b(?:projet|project)\s+([a-zA-Z0-9_-]+)/i);
            if (fallbackMatch && fallbackMatch[1] !== 'projet') resolvedProjectName = fallbackMatch[1];
        }

        console.log(`[SeniorLead-CJS] Analysis: name="${resolvedProjectName}" (Quotes: ${!!quoteMatch}, Keyword: ${!!keywordMatch})`);

        // 3. PRIORITÉ 1: Scaffolding Simple Web (HTML/CSS/JS)
        // EXCLUSION STRICTE : Si la requête contient des mots-clés de modification, on laisse l'IA gérer avec [WRITE_FILE]
        const isRefactorRequest = lowerQuery.includes('modifie') ||
            lowerQuery.includes('refactor') ||
            lowerQuery.includes('ajoute') ||
            lowerQuery.includes('change') ||
            lowerQuery.includes('update') ||
            lowerQuery.includes('remplace') ||
            lowerQuery.includes('implémente') ||
            lowerQuery.includes('implemente') ||
            lowerQuery.includes('optimise') ||
            lowerQuery.includes('optimize') ||
            lowerQuery.includes('fix') ||
            lowerQuery.includes('corrige') ||
            lowerQuery.includes('urgent') ||
            lowerQuery.includes('@files:');

        if (isRefactorRequest) {
            console.log(`[SeniorLead-CJS] ⚠️ REFACTORING DÉTECTÉ : Je laisse l'IA gérer.`);
            return null;
        }

        const isCreationRequest = (lowerQuery.includes('scaffold') || lowerQuery.includes('crée') || lowerQuery.includes('cree') || lowerQuery.includes('create'));
        // Standard Nuclear par défaut : On ne vérifie plus la stack spécifique, tout projet créé est Pentagone.

        if (isCreationRequest && !isRefactorRequest) {

            console.log(`[SeniorLead-CJS] ⚒️ DÉMARRAGE SCAFFOLDING pour ${resolvedProjectName}...`);
            const defaultProjectsDir = 'E:/QoD/projects';
            const rootDir = projectPath || (resolvedProjectName ? path.join(defaultProjectsDir, resolvedProjectName) : path.join(defaultProjectsDir, 'web-project'));

            try {
                // 1. Création de l'Architecture PENTAGONE (5 Niveaux)
                const lev1 = path.join(rootDir, 'Level1_Central');
                const lev2 = path.join(rootDir, 'Level2_Transmission');
                const lev3 = path.join(rootDir, 'Level3_Substation');
                const lev4 = path.join(rootDir, 'Level4_Microgrid');
                const lev5 = path.join(rootDir, 'Level5_EndUser');
                const tigerMem = path.join(rootDir, '.tiger', 'LLMDOC');

                await fs.mkdir(rootDir, { recursive: true });
                await fs.mkdir(lev1, { recursive: true }); // Gateway
                await fs.mkdir(lev2, { recursive: true }); // Shared Intefaces
                await fs.mkdir(lev3, { recursive: true }); // Services
                await fs.mkdir(lev4, { recursive: true }); // Skills
                await fs.mkdir(lev5, { recursive: true }); // Frontend (Mobile/Web)
                await fs.mkdir(tigerMem, { recursive: true });

                // 2. Fichiers Racines Stratégiques
                // TASK.md : La Source de Vérité
                await fs.writeFile(path.join(rootDir, 'TASK.md'),
                    `# MISSION CONTROL : ${resolvedProjectName}

> **STATUS**: 🟢 INITIALIZATION
> **MODE**: NUCLEAR PENTAGON STANDARD

## 🎯 OBJECTIFS PRINCIPAUX
- [ ] Initialiser le Level 1 (Gateway).
- [ ] Configurer le Level 5 (Interface Utilisateur).
- [ ] Connecter via Level 2 (Transmission).

## 📝 JOURNAL DE BORD
- **${new Date().toISOString()}** : Création de la structure Pentagone par Senior Engineering Lead.
`);

                // 3. Injection des 5 PILIERS (Intelligence Documentaire)
                await this.generateNuclearPillars(tigerMem, resolvedProjectName);

                // 4. Scaffolding de base pour le Level 5 (Web/Mobile)
                // 4. Scaffolding de base pour le Level 5 (Web/Mobile)
                await fs.writeFile(path.join(lev5, 'index.html'), `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <title>${resolvedProjectName} - Level 5 EndUser</title>
    <style>
        body { background: #111; color: #ffd700; font-family: sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; }
        .nuclear-badge { border: 2px solid #ffd700; padding: 20px; border-radius: 8px; text-align: center; }
    </style>
</head>
<body>
    <div class="nuclear-badge">
        <h1>☢️ NUCLEAR ACTIVE</h1>
        <p>Projet: ${resolvedProjectName}</p>
        <p>Architecture: PENTAGONE V4</p>
    </div>
</body>
</html>`);

                // 4b. Config Level 5 (package.json)
                await fs.writeFile(path.join(lev5, 'package.json'), JSON.stringify({
                    name: `${resolvedProjectName}-level5`,
                    version: "1.0.0",
                    scripts: { "start": "npx serve ." },
                    dependencies: {}
                }, null, 2));

                // 4c. Config Level 1 (package.json Gateway)
                await fs.writeFile(path.join(lev1, 'package.json'), JSON.stringify({
                    name: `${resolvedProjectName}-level1`,
                    version: "1.0.0",
                    scripts: { "start": "node index.js" },
                    dependencies: { "express": "^4.18.2", "socket.io": "^4.7.2" }
                }, null, 2));

                // 4d. Fichier index.js minimal pour Level 1
                await fs.writeFile(path.join(lev1, 'index.js'), `
const express = require('express');
const app = express();
const port = 3000;

app.get('/', (req, res) => res.send('🐯 Level 1 Gateway Active'));

app.listen(port, () => {
  console.log(\`Gateway running on port \${port}\`);
});
`);

                return {
                    success: true,
                    role: 'assistant',
                    content: `🐯 **ARCHITECTURE NUCLEAR DÉPLOYÉE !**\n\n` +
                        `J'ai initialisé la structure **Pentagone** pour **${resolvedProjectName}** :\n` +
                        `📍 \`${rootDir}\`\n\n` +
                        `**Structure Déployée :**\n` +
                        `- 📂 \`Level1_Central\` (Gateway)\n` +
                        `- 📂 \`Level2_Transmission\` (Shared)\n` +
                        `- 📂 \`Level3_Substation\` (Services)\n` +
                        `- 📂 \`Level4_Microgrid\` (Skills)\n` +
                        `- 📂 \`Level5_EndUser\` (Frontend)\n` +
                        `- 🧠 \`.tiger/LLMDOC\` (5 Piliers Actifs)\n\n` +
                        `Le fichier \`TASK.md\` est prêt à guider le développement.`
                };
            } catch (err) {
                return { success: false, content: `❌ Erreur scaffolding Nuclear: ${err.message}` };
            }
        }

        // 4. Génération du Plan Nuclear si on a assez d'infos
        if (action === 'plan' || (lowerQuery.includes('plan') && projectName) || lowerQuery.includes('crée') || lowerQuery.includes('nouveau')) {
            return await this.generateNuclearPlan(resolvedProjectName || projectName || "Projet_Sans_Nom", contextEnrichment);
        }

        // 4. Par défaut : Directives d'Architecture
        const directives = await this.getArchitectureDirectives();
        return {
            ...directives,
            content: (contextEnrichment ? `--- CONTEXTE DÉTECTÉ ---\n${contextEnrichment}\n\n` : '') + directives.content
        };
    }

    /**
     * Génère les 5 Piliers Documentaires (Mémoire Exécutive)
     */
    async generateNuclearPillars(docsDir, projectName) {
        // 1. INTERFACE CONTRACTS
        await fs.writeFile(path.join(docsDir, '01_INTERFACE_CONTRACTS.md'),
            `# INTERFACE CONTRACTS : ${projectName}

> **ROLE**: Source de vérité pour toutes les signatures API et WebSocket.
> **REGLE**: Aucune modif de code sans mise à jour préalable de ce contrat.

## 📡 WebSocket Events (Level 2 Transmission)
| Event | Direction | Payload Type | Description |
| :--- | :--- | :--- | :--- |
| \`chat:message\` | Client -> Server | \`ChatMessagePayload\` | Envoi message utilisateur. |
| \`chat:stream\` | Server -> Client | \`StreamChunk\` | Réponse IA token par token. |

## 🔌 API Endpoints (Level 1 Central)
- \`POST /api/cmd\` : Exécution commandes système.
`);

        // 2. DATA SCHEMA
        await fs.writeFile(path.join(docsDir, '02_DATA_SCHEMA.md'),
            `# DATA SCHEMA : ${projectName}

> **ROLE**: Définition stricte des types de données (Zod/TypeScript).

## 🧬 Core Entities
\`\`\`typescript
interface ProjectState {
    id: string;
    level: 1 | 2 | 3 | 4 | 5;
    status: 'active' | 'archived';
    metrics: BigOMetrics;
}
\`\`\`
`);

        // 3. UI ATOMIC CATALOG
        await fs.writeFile(path.join(docsDir, '03_UI_ATOMIC_CATALOG.md'),
            `# UI ATOMIC CATALOG : ${projectName}

> **ROLE**: Liste des composants visuels disponibles (Design System Cyber-Gold).

## ⚛️ Atoms
- **ButtonGold** : Bouton principal interactif.
- **CardGlass** : Conteneur avec effet glassmorphism.

## 🧬 Molecules
- **ChatInput** : Champ de saisie avec bouton d'envoi.
`);

        // 4. DECISION LOG
        await fs.writeFile(path.join(docsDir, '04_DECISION_LOG.md'),
            `# DECISION LOG (ADR) : ${projectName}

> **ROLE**: Historique des choix techniques majeurs.

| ID | Date | Décision | Contexte | Statut |
| :--- | :--- | :--- | :--- | :--- |
| ADR-001 | ${new Date().toISOString().split('T')[0]} | Architecture Pentagone | Standard Nuclear imposé. | ✅ Approuvé |
`);

        // 5. VALIDATION CHECKLIST
        await fs.writeFile(path.join(docsDir, '05_VALIDATION_CHECKLIST.md'),
            `# VALIDATION CHECKLIST : ${projectName}

> **ROLE**: Auto-audit avant livraison.

- [x] Structure Pentagone respectée (5 Niveaux).
- [x] TASK.md présent à la racine.
- [ ] Level 1 (Gateway) démarre sans erreur.
- [ ] Level 5 (Frontend) affiche "NUCLEAR ACTIVE".
- [ ] **Big O Audit** : Complexité des algorithmes critiques vérifiée (Target: O(n) ou O(log n)).
`);
    }

    /**
     * Génère un Plan Nuclear (Gold Standard)
     */
    async generateNuclearPlan(projectName, context) {
        try {
            const templatePath = path.join(this.templatesPath, 'TASK_TEMPLATE.md');
            console.log(`[SeniorLead-CJS] Lecture template depuis: ${templatePath}`);

            let taskList = await fs.readFile(templatePath, 'utf8');
            taskList = taskList.replace('[Nom du Projet]', projectName);

            const prompt = `TU ES LE SENIOR ENGINEERING LEAD. AGIS COMME UN ARCHITECTE.\n\n` +
                `PROJET : ${projectName}\n` +
                `CONTEXTE DOC : ${context || 'Aucun document trouvé, utilise ta connaissance Gold Standard.'}\n\n` +
                `DIRECTIVES :\n` +
                `1. Utilise l'architecture PENTAGONE.\n` +
                `2. Applique le PROTOCOLE NUCLEAR (Zéro TODO, Big O).\n` +
                `3. Ta réponse doit être le PLAN D'ACTION DÉTAILLÉ (TASK.md).\n\n` +
                `Génère maintenant le document TASK.md complet.`;

            return {
                success: true,
                isTaskList: true,
                content: taskList,
                instructions: prompt
            };
        } catch (error) {
            console.error(`[SeniorLead-CJS] ERREUR generateNuclearPlan: ${error.message}`);
            console.error(`[SeniorLead-CJS] Stack: ${error.stack}`);
            console.error(`[SeniorLead-CJS] templatesPath: ${this.templatesPath}`);
            console.error(`[SeniorLead-CJS] basePath: ${this.basePath}`);

            // Even on error, return a valid structure so the TUI can display it
            return {
                success: false,
                isTaskList: false,
                content: `❌ ERREUR GÉNÉRATION PLAN SENIOR\n\nDétails : ${error.message}\n\nChemins :\n- templatesPath: ${this.templatesPath}\n- basePath: ${this.basePath}`,
                message: error.message
            };
        }
    }

    async getArchitectureDirectives() {
        try {
            const refPath = path.join(this.referencesPath, 'technical-standards.md');
            console.log(`[SeniorLead-CJS] Lecture directives depuis: ${refPath}`);

            const content = await fs.readFile(refPath, 'utf8');
            return {
                success: true,
                content,
                isTaskList: false
            };
        } catch (error) {
            console.error(`[SeniorLead-CJS] ERREUR getArchitectureDirectives: ${error.message}`);
            console.error(`[SeniorLead-CJS] Stack: ${error.stack}`);

            // Return fallback content even on error
            return {
                success: false,
                isTaskList: false,
                content: `❌ ERREUR LECTURE DIRECTIVES ARCHITECTURE\n\nDétails : ${error.message}`,
                message: error.message
            };
        }
    }
}

module.exports = new SeniorEngineeringLeadSkill();
