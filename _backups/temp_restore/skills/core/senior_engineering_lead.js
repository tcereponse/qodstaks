/**
 * SKILL SENIOR ENGINEERING LEAD ++ FOR OPENCLAW
 * ============================================
 * Fournit des directives d'architecture et de direction technique basées sur le modèle QOD.
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class SeniorEngineeringLeadSkill {
    constructor() {
        this.name = 'senior_engineering_lead';
        this.description = 'Compétence de Direction Technique et Architecture (Modèle Nuclear QOD)';
        this.version = '3.0.0';

        // Chemins vers les ressources
        this.basePath = path.join(__dirname, 'senior_engineering_lead');
        this.templatesPath = path.join(this.basePath, 'templates');
        this.referencesPath = path.join(this.basePath, 'references');

        console.log(`[SeniorLead] Constructor: __dirname=${__dirname}`);
        console.log(`[SeniorLead] basePath=${this.basePath}`);
    }

    /**
     * Point d'entrée principal de la skill
     */
    async execute(params) {
        // Handle both string (chat message) and object (wizard params) inputs
        let action, projectName, query, projectPath, docPath, stackId;

        if (typeof params === 'string') {
            // Format: simple message from chat
            query = params;
            projectName = '';
            action = '';
            projectPath = '';
            docPath = '';
            stackId = '';
        } else {
            // Format: object from wizard
            ({ action, projectName, query, projectPath, docPath, stackId } = params || {});
            query = query || '';
        }

        const lowerQuery = query.toLowerCase();

        // 1. Chargement automatique de la documentation si un chemin est fourni
        let contextEnrichment = '';
        const resolvedDocPath = docPath || (lowerQuery.match(/([a-zA-Z]:\\[^ \t\n\r]+)/) ? lowerQuery.match(/([a-zA-Z]:\\[^ \t\n\r]+)/)[1] : null);

        if (resolvedDocPath) {
            try {
                const files = await fs.readdir(resolvedDocPath);
                // On cherche les documents de référence
                const docs = ['PROJECT_PROMPT.md', 'IMPLEMENTATION_PLAN.md', 'TASK.md', 'BLUEPRINT.md', '01_CONTEXT.md'];
                for (const doc of docs) {
                    if (files.includes(doc)) {
                        const content = await fs.readFile(path.join(resolvedDocPath, doc), 'utf8');
                        contextEnrichment += `\n### DOCUMENTATION TROUVÉE (${doc}) :\n${content}\n`;
                    }
                }

                // Si on est dans un dossier .tiger/LLMDOC
                const llmDocPath = path.join(resolvedDocPath, '.tiger', 'LLMDOC');
                try {
                    const llmFiles = await fs.readdir(llmDocPath);
                    for (const doc of llmFiles) {
                        if (doc.endsWith('.md')) {
                            const content = await fs.readFile(path.join(llmDocPath, doc), 'utf8');
                            contextEnrichment += `\n### LLMDOC DÉTECTÉE (${doc}) :\n${content}\n`;
                        }
                    }
                } catch (e) { /* Pas de LLMDOC */ }

            } catch (e) {
                console.log(`[SeniorLead] Erreur lecture docPath: ${resolvedDocPath}`);
            }
        }

        // 2. Détection du Nom du Projet (Centralisé - Amélioré pour 'crée [nom]' ou 'projet [nom]')
        // Recherche le premier mot après un mot-clé de création, en sautant éventuellement un article
        const nameMatch = lowerQuery.match(/\b(?:projet|project|crée|cree|create)\s+(?:un\s+|le\s+|the\s+|a\s+)?["']?([a-zA-Z0-9_-]+)["']?/i);

        const resolvedProjectName = projectName || (nameMatch ? nameMatch[1] : null);
        console.log(`[SeniorLead] Analysis: name="${resolvedProjectName}", query="${query}"`);

        // 3a. PRIORITÉ 1 : Scaffolding Simple Web (HTML/CSS/JS) par détection de stack
        if ((lowerQuery.includes('implémente') || lowerQuery.includes('scaffold') || lowerQuery.includes('crée') || lowerQuery.includes('cree')) &&
            (lowerQuery.includes('html') || lowerQuery.includes('js') || lowerQuery.includes('css') || lowerQuery.includes('simple'))) {
            console.log(`[SeniorLead] Scaffolding Simple Web pour ${resolvedProjectName}...`);
            const defaultProjectsDir = 'E:/QoD/projects';
            const rootDir = projectPath || (resolvedProjectName ? path.join(defaultProjectsDir, resolvedProjectName) : path.join(defaultProjectsDir, 'web-project'));

            try {
                await fs.mkdir(rootDir, { recursive: true });
                await fs.mkdir(path.join(rootDir, '.tiger', 'LLMDOC'), { recursive: true });

                // 1. index.html
                await fs.writeFile(path.join(rootDir, 'index.html'), `<!DOCTYPE html>
<html lang="fr">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${resolvedProjectName || 'Tiger Project'}</title>
    <style>
        body { background: #0a0a0a; color: #ffd700; font-family: 'Segoe UI', sans-serif; display: flex; justify-content: center; align-items: center; height: 100vh; margin: 0; overflow: hidden; }
        .card { border: 2px solid #333; padding: 40px; border-radius: 15px; text-align: center; box-shadow: 0 0 20px rgba(255, 215, 0, 0.1); }
        h1 { font-size: 3em; margin: 0; }
        p { color: #888; font-size: 1.2em; }
        .btn { margin-top: 20px; padding: 10px 20px; background: #ffd700; color: #000; border: none; border-radius: 5px; cursor: pointer; font-weight: bold; }
    </style>
</head>
<body>
    <div class="card">
        <h1>🐯 ${resolvedProjectName || 'BIENVENUE'}</h1>
        <p>Projet Nuclear activé par Tiger IA.</p>
        <button class="btn" onclick="alert('Tiger IA est en ligne !')">ACTIVER</button>
    </div>
</body>
</html>`);

                // 2. Pillars Nuclear (LLMDOC)
                await fs.writeFile(path.join(rootDir, '.tiger', 'LLMDOC', '01_CONTEXT.md'), `# CONTEXTE : ${resolvedProjectName}\n\nProjet créé par Tiger IA le ${new Date().toLocaleDateString()}.\n\nStack: HTML/CSS/JS`);
                await fs.writeFile(path.join(rootDir, '.tiger', 'LLMDOC', '02_ARCHITECTURE.md'), `# ARCHITECTURE\n\nModèle: Nuclear Web Simple (E-Level 1)`);

                return {
                    success: true,
                    role: 'assistant',
                    content: `🐯 **PROJET CRÉÉ AVEC SUCCÈS !**\n\n` +
                        `J'ai généré votre projet **${resolvedProjectName || 'Web'}** dans :\n` +
                        `📍 \`${rootDir}\`\n\n` +
                        `**Contenu :**\n` +
                        `- ✅ \`index.html\` (Design Cyber-Gold v5)\n` +
                        `- ✅ \`.tiger/LLMDOC/\` (Les 5 piliers initiés)\n\n` +
                        `Tiger IA est prêt à t'aider à coder !`
                };
            } catch (err) {
                return { success: false, content: `❌ Erreur lors de la création du projet: ${err.message}` };
            }
        }

        // 3b. PRIORITÉ 2 : Planning Nuclear Gen (si pas de stack spécifique ou demande de plan)
        if (lowerQuery.includes('/stack') || lowerQuery.includes('crée') || lowerQuery.includes('nouveau') || lowerQuery.includes('create') || lowerQuery.includes('nuclear') || (action === 'plan')) {
            if (resolvedProjectName || action === 'plan') {
                return await this.generateNuclearPlan(resolvedProjectName || "Projet_Sans_Nom", contextEnrichment);
            }

            return {
                success: true,
                role: 'assistant',
                content: `🐯 **MODE SENIOR ENGINEERING LEAD ACTIVÉ**\n\n` +
                    `Je suis prêt à piloter votre projet en mode **NUCLEAR**. Précisez-moi simplement le nom et la technologie souhaitée.\n\n` +
                    `*Exemple: "Crée le projet Dashboard en HTML CSS JS"*`
            };
        }


        // 3. Exécution du Scaffolding Phase 1 (Core & Shared)
        if ((lowerQuery.includes('implémente') || lowerQuery.includes('scaffold')) && (lowerQuery.includes('phase 1') || lowerQuery.includes('shared'))) {
            console.log(`[SeniorLead] Scaffolding Phase 1 pour ${resolvedProjectName || 'Projet Inconnu'}...`);

            const defaultProjectsDir = 'E:/QoD/projects';
            const rootDir = projectPath || (resolvedProjectName ? path.join(defaultProjectsDir, resolvedProjectName) : process.cwd());

            // Création des fichiers de base pour le module Shared
            const sharedPath = path.join(rootDir, 'Level1_Central', 'shared', 'src');
            try {
                await fs.mkdir(sharedPath, { recursive: true });

                // 1. Types de base
                await fs.writeFile(path.join(sharedPath, 'types.ts'), `
export interface User {
    id: string;
    username: string;
    role: 'admin' | 'user' | 'system';
    createdAt: Date;
}

export interface Project {
    id: string;
    name: string;
    path: string;
    stack: string;
    status: 'active' | 'archived';
    metadata?: Record<string, any>;
}

export interface Skill {
    id: string;
    name: string;
    description: string;
    enabled: boolean;
}
`);

                // 2. TigerClient Shared
                await fs.writeFile(path.join(sharedPath, 'tiger-client.ts'), `
import { EventEmitter } from 'events';

export class SharedTigerClient extends EventEmitter {
    private ws: any;
    private url: string;
    
    constructor(url: string = 'ws://127.0.0.1:18789') {
        super();
        this.url = url;
    }

    connect() {
        console.log(\`Connecting to Gateway at \${this.url}\`);
        // Implementation placeholder
    }
}
`);

                // 3. Index export
                await fs.writeFile(path.join(sharedPath, 'index.ts'), `
export * from './types';
export * from './tiger-client';
`);

                return {
                    success: true,
                    role: 'assistant',
                    content: `🐯 **PHASE 1 : SCAFFOLDING SHARED TERMINÉ**\n\n` +
                        `J'ai créé le module **@qodtiger/shared** avec les composants suivants :\n` +
                        `-  \`src/types.ts\` : Interfaces User, Project, Skill\n` +
                        `-  \`src/tiger-client.ts\` : Client WebSocket partagé\n` +
                        `-  \`src/index.ts\` : Point d'entrée du module\n\n` +
                        `Le socle commun est prêt. Nous pouvons passer à l'implémentation du **Gateway** (Phase 2).`
                };

            } catch (error) {
                return {
                    success: false,
                    role: 'assistant',
                    content: `❌ Erreur lors du scaffolding Phase 1 : ${error.message}`
                };
            }
        }

        // 3b. Exécution du Scaffolding Phase 2 (Gateway)
        if ((lowerQuery.includes('implémente') || lowerQuery.includes('scaffold')) && (lowerQuery.includes('phase 2') || lowerQuery.includes('gateway'))) {
            console.log(`[SeniorLead] Scaffolding Phase 2 (Gateway) pour ${resolvedProjectName}...`);
            const rootDir = projectPath || (resolvedProjectName ? path.join(process.cwd(), resolvedProjectName) : process.cwd());
            const gatewayPath = path.join(rootDir, 'Level1_Central', 'gateway', 'src');

            try {
                await fs.mkdir(gatewayPath, { recursive: true });

                // 1. Point d'entrée serveur (index.ts)
                await fs.writeFile(path.join(gatewayPath, 'index.ts'), `
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import { SharedTigerClient } from '@qodtiger/shared';

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
 cors: { origin: '*' }
});

const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
 res.send('🐯 QODtiger Gateway is Running');
});

io.on('connection', (socket) => {
 console.log('Client connected:', socket.id);
 
 socket.on('message', (data) => {
   console.log('Received:', data);
   socket.emit('response', { status: 'ok', echo: data });
 });
});

httpServer.listen(PORT, () => {
 console.log(\`✅ Gateway ready on http://localhost:\${PORT}\`);
});
`);

                return {
                    success: true,
                    role: 'assistant',
                    content: `🐯 **PHASE 2 : SCAFFOLDING GATEWAY TERMINÉ**\n\n` +
                        `J'ai créé le module **@qodtiger/gateway** :\n` +
                        `- ✅ \`src/index.ts\` : Serveur Express + Socket.io\n` +
                        `- ✅ Configuration CORS et Port défaut (3000)\n` +
                        `- ✅ Intégration préliminaire avec @qodtiger/shared\n\n` +
                        `Le Gateway est prêt à être lancé. Prochaine étape : **Phase 3 (Mobile)**.`
                };
            } catch (error) {
                return {
                    success: false,
                    role: 'assistant',
                    content: `❌ Erreur lors du scaffolding Phase 2 : ${error.message}`
                };
            }
        }

        // 3c. Exécution du Scaffolding Phase 3 (Mobile)
        if ((lowerQuery.includes('implémente') || lowerQuery.includes('scaffold')) && (lowerQuery.includes('phase 3') || lowerQuery.includes('mobile'))) {
            console.log(`[SeniorLead] Scaffolding Phase 3 (Mobile) pour ${resolvedProjectName}...`);
            const rootDir = projectPath || (resolvedProjectName ? path.join(process.cwd(), resolvedProjectName) : process.cwd());
            const mobilePath = path.join(rootDir, 'Level1_Central', 'mobile');

            try {
                await fs.mkdir(mobilePath, { recursive: true });

                // 1. App.tsx de base
                await fs.writeFile(path.join(mobilePath, 'App.tsx'), `
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, SafeAreaView, StatusBar } from 'react-native';
import { SharedTigerClient } from '@qodtiger/shared';

// Initialisation du client Tiger
const tigerClient = new SharedTigerClient('ws://10.0.2.2:3000'); // Android Emulator localhost

export default function App() {
  const [status, setStatus] = useState('Disconnected');

  useEffect(() => {
    tigerClient.connect();
    setStatus('Connected to Tiger Core');
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.header}>
        <Text style={styles.title}>🐯 QODtiger Mobile</Text>
        <Text style={styles.status}>{status}</Text>
      </View>
      <View style={styles.content}>
        <Text style={styles.text}>Bienvenue dans le cockpit mobile.</Text>
        <Text style={styles.text}>Phase 3 Initialisée.</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#333',
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFD700',
    marginBottom: 5,
  },
  status: {
    fontSize: 12,
    color: '#00FF00',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  text: {
    color: '#ccc',
    fontSize: 16,
    marginBottom: 10,
  },
});
`);

                return {
                    success: true,
                    role: 'assistant',
                    content: `🐯 **PHASE 3 : SCAFFOLDING MOBILE TERMINÉ**\n\n` +
                        `J'ai initialisé le module **@qodtiger/mobile** :\n` +
                        `- ✅ \`App.tsx\` : Application React Native (Expo) de base\n` +
                        `- ✅ Styles Cyber-Terminal (Sombre/Or)\n` +
                        `- ✅ Connexion pré-configurée avec le Gateway (TigerClient)\n\n` +
                        `L'application mobile est prête à être testée via Expo.`
                };
            } catch (error) {
                return {
                    success: false,
                    role: 'assistant',
                    content: `❌ Erreur lors du scaffolding Phase 3 : ${error.message}`
                };
            }
        }


        // 4. Génération de Plan (Fallback si non géré par les blocs au-dessus)
        if (action === 'plan' || (lowerQuery.includes('plan') && projectName)) {
            return await this.generateNuclearPlan(resolvedProjectName || projectName, contextEnrichment);
        }

        // 4. Par défaut : Directives d'Architecture
        const directives = await this.getArchitectureDirectives();
        return {
            ...directives,
            content: (contextEnrichment ? `--- CONTEXTE DÉTECTÉ ---\n${contextEnrichment}\n\n` : '') + directives.content
        };
    }

    /**
     * Génère un Plan Nuclear (Gold Standard)
     */
    async generateNuclearPlan(projectName, context) {
        try {
            const templatePath = path.join(this.templatesPath, 'TASK_TEMPLATE.md');
            console.log(`[SeniorLead] Lecture template depuis: ${templatePath}`);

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
            console.error(`[SeniorLead] ERREUR generateNuclearPlan: ${error.message}`);
            console.error(`[SeniorLead] Stack: ${error.stack}`);
            console.error(`[SeniorLead] templatesPath: ${this.templatesPath}`);
            console.error(`[SeniorLead] basePath: ${this.basePath}`);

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
            console.log(`[SeniorLead] Lecture directives depuis: ${refPath}`);

            const content = await fs.readFile(refPath, 'utf8');
            return {
                success: true,
                content,
                isTaskList: false
            };
        } catch (error) {
            console.error(`[SeniorLead] ERREUR getArchitectureDirectives: ${error.message}`);
            console.error(`[SeniorLead] Stack: ${error.stack}`);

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

export default new SeniorEngineeringLeadSkill();
