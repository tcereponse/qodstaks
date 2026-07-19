#!/usr/bin/env node

/**
 * TigerCliw - Tiger IA Nuclear CLI
 * Main entry point with TUI interface - REAL MODE
 */

import 'dotenv/config';
import * as tuiScreens from '../src/tui-screens.js';
import * as tuiApiKeys from '../src/tui-api-keys.js';
import { DirectAIClient } from '../src/direct-ai-client.js';
import { TigerClient } from '../src/tiger-client.js';
import { GatewayLauncher } from '../src/gateway-launcher.js';
import { SkillsManager } from '../src/skills-manager.js';
import { ProjectLauncher } from '../src/project-launcher.js';
import { ProjectContextManager } from '../src/project-context-manager.js';
import { ConsistencyService } from '../src/consistency-service.js';
import { UIDoctorService } from '../services/ui-doctor-service.js';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';
import { spawn } from 'child_process';
import chalk from 'chalk';
import archiver from 'archiver';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Configuration
const config = {
    currentModel: 'DeepSeek Chat',
    workspace: 'E:\\QoD',
    apiConnected: false,
    session: 'TIGER (défaut)',
    hasGeminiKey: !!process.env.GEMINI_API_KEY,
    hasDeepSeekKey: !!process.env.DEEPSEEK_API_KEY,
    hasOpenRouterKey: !!process.env.OPENROUTER_API_KEY,
    activeSkills: 3,
    recentProjects: [
        { name: 'tigeria-dashboard', tech: 'React + TypeScript', path: 'E:\\QoD\\PROJET\\tigeria-dashboard' },
        { name: 'stackgame', tech: 'React Native + Expo', path: 'E:\\QoD\\PROJET\\stackgame' },
        { name: 'devisfacture', tech: 'HTML + Vanilla JS', path: 'E:\\QoD\\PROJET\\devisfacture' }
    ],
    notifications: [
        { type: 'success', message: 'Mode réel activé - API directe' },
        { type: 'success', message: 'Lanceur de projet automatique activé' },
        { type: 'warning', message: 'Mise à jour disponible : v1.6.44' }
    ]
};

// AI Client instance
let aiClient = null;
let gatewayClient = null;
let gatewayLauncher = null;
let skillsManager = null;
let projectContextManager = null;
let lastProjectsList = [];
let chatMessages = [];
const launcher = new ProjectLauncher();
let useGateway = true; // Mode Gateway par défaut

/**
 * Initialize AI Client
 */
async function initClient() {
    try {
        if (useGateway) {
            // Mode Gateway
            console.log('\n🔧 Mode Gateway activé\n');

            // Launch Gateway
            gatewayLauncher = new GatewayLauncher();
            await gatewayLauncher.start();

            // Connect to Gateway
            const gatewayUrl = 'ws://localhost:18789';
            const gatewayToken = 'ee5e5a5c6d187635315a76859edc18eedb17b5c0fcaebad4';

            gatewayClient = new TigerClient(gatewayUrl, gatewayToken);
            await gatewayClient.connect();

            aiClient = gatewayClient;
            config.apiConnected = true;
            config.currentModel = 'Gateway (Multi-LLM)';
            config.notifications.unshift({ type: 'success', message: 'Gateway connecté - Skills disponibles' });

            // Initialize Project Context Manager with the client
            projectContextManager = new ProjectContextManager(aiClient);

            // Initialize Skills Manager
            skillsManager = new SkillsManager(aiClient);
            await skillsManager.loadSkills();
            config.activeSkills = skillsManager.getSkills().length;

            // Inject Nuclear Protocol instructions via hidden system message
            const nuclearInstructions = "/system SYSTEM PROTOCOL: NUCLEAR. ROLE: SENIOR ENGINEERING LEAD. You must always use the senior_engineering_lead skill for project scoping, planning or creation. When a user mentions a path (e.g. E:\\...\\QOD), always prioritize reading existing documentation like PROJECT_PROMPT.md, TASK.md or BLUEPRINT.md in that directory. DO NOT hallucinate past projects. Follow the 3-Actor methodology (Architect, Developer, Reviewer). Applied standards: BIG O analysis, ZERO TODO, PENTAGON ARCHITECTURE.";
            try {
                await aiClient.send(nuclearInstructions);
                console.log('☢️  Protocole NUCLEAR activé - Senior Lead aux commandes\n');
            } catch (e) {
                console.warn('⚠️  Impossible d\'activer le protocole NUCLEAR:', e.message);
            }

            console.log('✅ Mode Gateway prêt\n');
        } else {
            // Mode Direct (ancien)
            console.log('\n🔧 Mode Direct activé\n');

            aiClient = new DirectAIClient();
            const providerInfo = aiClient.getProviderInfo();

            if (!providerInfo.current) {
                console.log('\n⚠️  Aucune clé API configurée.');
                console.log('Utilisez l\'option [7] pour ajouter vos clés API.\n');
                config.apiConnected = false;
                config.currentModel = 'Aucun modèle';
                return;
            }

            config.apiConnected = true;
            config.currentModel = getProviderDisplayName(providerInfo.current);
            config.notifications[0].message = `Connecté à ${config.currentModel}`;

            // Initialize Project Context Manager with the client
            projectContextManager = new ProjectContextManager(aiClient);

            // Initialize Skills Manager even in direct mode (for local patterns)
            skillsManager = new SkillsManager(aiClient);

            console.log(`✅ Connecté à ${config.currentModel}`);
        }
    } catch (error) {
        console.error('Erreur d\'initialisation:', error.message);
        config.apiConnected = false;
    }
}

/**
 * Get display name for provider
 */
function getProviderDisplayName(provider) {
    const names = {
        deepseek: 'DeepSeek Chat',
        openai: 'GPT-4',
        anthropic: 'Claude 3.5 Sonnet',
        gemini: 'Gemini 2.0 Flash',
        openrouter: 'OpenRouter',
        groq: 'Groq Llama 3.3',
        together: 'Together AI',
        mistral: 'Mistral Large',
        cohere: 'Cohere Command R+',
        perplexity: 'Perplexity Sonar'
    };
    return names[provider] || provider;
}

/**
 * Handle the Nuclear Wizard project creation workflow
 */
async function handleNuclearWizard(initialMessage = null) {
    try {
        // Load stacks
        const stacksPath = path.join(__dirname, '..', 'nucleus', 'stacks.json');
        const stacksData = await fs.readFile(stacksPath, 'utf8');
        const stacks = JSON.parse(stacksData);

        let projectName = '';
        let projectPath = '';
        let selectedStack = null;
        let docPath = '';

        // 1. Optional Parsing from initialMessage
        if (initialMessage) {
            // Primitive parsing
            const nameMatch = initialMessage.match(/projet\s+([a-zA-Z0-9_-]+)/i);
            if (nameMatch) projectName = nameMatch[1];

            const pathMatch = initialMessage.match(/dans\s+([a-zA-Z]:\\[^ \t\n\r]+)/i);
            if (pathMatch) projectPath = pathMatch[1];

            const docMatch = initialMessage.match(/doc(?:\s+de)?\s+([a-zA-Z]:\\[^ \t\n\r]+)/i);
            if (docMatch) docPath = docMatch[1];

            // Stack detection (label matching)
            for (const s of stacks) {
                if (initialMessage.toLowerCase().includes(s.id) || initialMessage.toLowerCase().includes(s.label.toLowerCase())) {
                    selectedStack = s;
                    break;
                }
            }
        }

        // 2. Interactive Fallbacks (Only if not already parsed)
        if (!selectedStack) {
            // Check if we can proceed without a stack (Agentic Mode)
            const isAgenticIntent = initialMessage && (initialMessage.toLowerCase().includes('crée') || initialMessage.toLowerCase().includes('projet'));

            if (isAgenticIntent && projectName) {
                // Use a default "Fluid" stack or let the skill handle it
                selectedStack = stacks.find(s => s.id === 'enterprise-pentagon') || stacks[0];
                console.log(`\n💡 Stack non spécifiée, utilisation de l'architecture par défaut : ${selectedStack.label}\n`);
            } else {
                tuiScreens.showStackWizard(stacks);
                const choice = await tuiScreens.getUserInput('Sélectionnez une stack (numéro) ou /back');
                if (choice === '/back') return;
                const stackIdx = parseInt(choice) - 1;
                if (isNaN(stackIdx) || stackIdx < 0 || stackIdx >= stacks.length) {
                    console.log('\n❌ Choix invalide.\n');
                    await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
                    return;
                }
                selectedStack = stacks[stackIdx];
            }
        }

        if (!projectName) {
            console.log('\n📝 Entrez SEULEMENT le nom du projet (pas de chemin de fichier)\n');
            projectName = await tuiScreens.getUserInput('Nom du projet (ex: QODcli ou my-app)');
            if (!projectName || projectName === '/back') return;

            // Clean project name - extract just the name part if user enters complex text
            // If contains path separators or special cmd patterns, extract the name
            if (projectName.includes('\\') || projectName.includes('/') || projectName.includes('crée') || projectName.includes('/STACK')) {
                // Try to extract project name from complex input
                const nameMatch = projectName.match(/(?:projet\s+)?([a-zA-Z0-9_-]+)/i);
                if (nameMatch && nameMatch[1]) {
                    projectName = nameMatch[1];
                    console.log(`✅ Nom du projet extrait : ${projectName}\n`);
                } else {
                    console.log('\n⚠️  Nom du projet invalide. Veuillez utiliser : nom-du-projet (lettres, chiffres, tiret, underscore)\n');
                    await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
                    return;
                }
            }

            // Validate project name format
            if (!/^[a-zA-Z0-9_-]+$/.test(projectName)) {
                console.log('\n⚠️  Nom du projet invalide. Utilisez uniquement : lettres, chiffres, tirets, underscores\n');
                await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
                return;
            }
        }

        if (!projectPath) {
            projectPath = path.join(config.workspace, 'PROJET', projectName);
        }

        // 3. Launch Creation
        console.log(`\n🚀 Lancement du Protocole Nuclear : ${projectName} (${selectedStack.label})...\n`);
        if (docPath) console.log(`📄 Documentation source : ${docPath}\n`);

        // Phase 1: Planning with Senior Engineering Lead
        console.log('🧪 Activation du Skill Senior Engineering Lead Nuclear...\n');

        if (!skillsManager) throw new Error('Skills Manager non initialisé');

        const result = await skillsManager.executeSkill('senior_engineering_lead', {
            action: 'plan',
            projectName: projectName,
            query: initialMessage || `Crée un projet ${selectedStack.label}`,
            stackId: selectedStack.id,
            projectPath: projectPath,
            docPath: docPath
        });

        console.log('[DEBUG] Skill response:', JSON.stringify(result, null, 2));

        if (result && (result.isTaskList || result.content)) {
            const taskContent = result.content || result;

            await fs.mkdir(projectPath, { recursive: true });

            // Create TASK.md (Source of Truth)
            await fs.writeFile(path.join(projectPath, 'TASK.md'), typeof taskContent === 'string' ? taskContent : JSON.stringify(taskContent));
            console.log('✅ TASK.md généré (Standard Nuclear)');

            // Scaffolding folders (Pentagon Architecture)
            const arch = selectedStack.simpleArch || 'src,docs,tests,infra,nucleus';
            const folders = arch.split(',').map(f => f.trim().split('/')[0]);
            for (const folder of folders) {
                if (folder && !folder.includes('.')) {
                    try {
                        await fs.mkdir(path.join(projectPath, folder), { recursive: true });
                    } catch (e) { }
                }
            }

            // Mandatory .tiger/LLMDOC/
            await fs.mkdir(path.join(projectPath, '.tiger', 'LLMDOC'), { recursive: true });
            console.log('✅ Arborescence Pentagon initialisée');

            // Auto-load context (non-blocking with timeout)
            if (projectContextManager) {
                try {
                    const contextPromise = projectContextManager.loadContext(projectPath);
                    const timeoutPromise = new Promise((_, reject) =>
                        setTimeout(() => reject(new Error('Timeout')), 5000)
                    );

                    try {
                        await Promise.race([contextPromise, timeoutPromise]);
                    } catch (timeoutErr) {
                        if (timeoutErr.message === 'Timeout') {
                            console.log('⚠️  Chargement contexte: timeout (5s)');
                        } else {
                            throw timeoutErr;
                        }
                    }
                    config.session = `Projet: ${projectName}`;
                } catch (contextErr) {
                    console.log(`⚠️  Impossible de charger le contexte: ${contextErr.message}`);
                }
            }

            console.log(`\n✨ Projet "${projectName}" créé avec succès dans : ${projectPath}`);
            const continueChoice = await tuiScreens.getUserInput('Appuyez sur Entrée pour commencer le développement avec Tiger IA');

            // Auto-launch development chat for this project
            console.log('\n🚀 Lancement du développement du projet...\n');
            chatMessages = []; // Clear chat for fresh start
            config.session = `Projet: ${projectName}`;

            // Add initial system message to chat
            chatMessages.push({
                role: 'assistant',
                content: `🐯 **PROTOCOLE NUCLEAR ACTIVÉ - PHASE DÉVELOPPEMENT**\n\n` +
                    `Bienvenue dans le développement de **${projectName}**!\n\n` +
                    `📂 Chemin: ${projectPath}\n` +
                    `🏗️  Architecture: Pentagon (src, docs, tests, infra, nucleus)\n` +
                    `📋 TASK.md généré et prêt\n\n` +
                    `En tant que Senior Engineering Lead en mode DEV, je suis prêt à:\n` +
                    `✅ Analyser l'implémentation\n` +
                    `✅ Scaffolder le code de base\n` +
                    `✅ Mettre en place l'architecture\n` +
                    `✅ Guider la phase de développement\n\n` +
                    `Que souhaitez-vous commencer par faire?\n` +
                    `(ex: "implémente la gateway", "crée les services core", "configure typescript")`
            });

            // Enter chat mode automatically
            await showChat();
        } else {
            console.log('\n❌ Erreur lors de la génération du plan Senior.\n');
            await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
        }

    } catch (error) {
        console.error(`\n❌ Erreur Wizard : ${error.message}\n`);
        await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
    }
}

/**
 * Handle menu selection
 */
async function handleMenuChoice(choice) {
    switch (choice) {
        case '1': // Chat
            await showChat();
            break;
        case '2': // Projects
            tuiScreens.showProjectsScreen(config.recentProjects);
            const projectChoice = await tuiScreens.getUserInput('Sélectionnez un projet (ou /back)');
            if (projectChoice !== '/back') {
                console.log('Projet sélectionné:', projectChoice);
            }
            break;
        case '3': // New Project (/stack)
            await handleNuclearWizard();
            break;
        case '4': // Audit (/check)
            await launchCheck();
            break;
        case '7': // API Keys
            await tuiApiKeys.showApiKeyManagement();
            // Reload API keys after management
            await initClient();
            break;
        case '8': // Change Model
            await changeModel();
            break;
        case '9': // Configuration
            tuiScreens.showConfigScreen(config);
            await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
            break;
        case '10': // Help
            tuiScreens.showHelpScreen();
            await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
            break;
        case '11': // Studio
            const studioUrl = 'http://localhost:18789/studio';
            console.log(`\n🌐 Ouverture du Studio : ${studioUrl}\n`);
            spawn('cmd.exe', ['/c', 'start', studioUrl], { detached: true, stdio: 'ignore' }).unref();
            await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
            break;
        case '0': // Quit
            console.log('\nAu revoir ! 👋\n');
            process.exit(0);
            break;
        default:
            console.log('Choix invalide. Veuillez réessayer.');
            await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
            break;
    }
}

/**
 * Special function to launch check from menu
 */
async function launchCheck() {
    try {
        const { projectManager } = await import('../services/project-manager-service.js');
        const { ConsistencyService } = await import('../services/consistency-service.js');
        const projects = await projectManager.scanProjects(true);

        const projectName = projectContextManager.getCurrentProject();
        if (projectName) {
            const project = projects.find(p => p.slug === projectName || p.name === projectName);
            if (project) {
                console.log(`\n🛡️  Audit de cohérence pour ${projectName}...\n`);
                const issues = await ConsistencyService.validateProject(project.path);
                if (issues.length === 0) {
                    console.log('✅ Aucun problème détecté.\n');
                } else {
                    console.log(`⚠️  ${issues.length} problèmes détectés :\n`);
                    issues.forEach(iss => console.log(` - [${iss.type.toUpperCase()}] ${iss.file}:${iss.line} : ${iss.message}`));
                    console.log();
                }
            }
        } else {
            console.log('\n💡 Sélectionnez d\'abord un projet avec /list dans le chat\n');
        }
    } catch (error) {
        console.error(`\n❌ Erreur audit : ${error.message}\n`);
    }
    await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
}

/**
 * Change AI model
 */
async function changeModel() {
    if (!aiClient) {
        console.log('\n⚠️  Client AI non initialisé.');
        await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
        return;
    }

    const available = aiClient.getAvailableProviders();

    if (available.length === 0) {
        console.log('\n⚠️  Aucun fournisseur configuré.');
        console.log('Utilisez l\'option [7] pour ajouter vos clés API.');
        await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
        return;
    }

    console.log('\n🔄 Fournisseurs disponibles :\n');
    available.forEach((provider, index) => {
        const current = provider === aiClient.currentProvider ? ' (actuel)' : '';
        console.log(`  [${index + 1}] ${getProviderDisplayName(provider)}${current}`);
    });
    console.log('  [0] Annuler\n');

    const choice = await tuiScreens.getUserInput('Sélectionnez un fournisseur');
    const idx = parseInt(choice) - 1;

    if (idx >= 0 && idx < available.length) {
        try {
            aiClient.setProvider(available[idx]);
            config.currentModel = getProviderDisplayName(available[idx]);
            console.log(`\n✅ Modèle changé : ${config.currentModel}`);
        } catch (error) {
            console.log(`\n❌ Erreur : ${error.message}`);
        }
    }

    await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
}

/**
 * Show chat interface
 */
async function showChat() {
    if (!aiClient || !config.apiConnected) {
        console.log('\n⚠️  Aucune connexion API.');
        console.log('Ajoutez une clé API via l\'option [7] pour utiliser le chat.');
        await tuiScreens.getUserInput('Appuyez sur Entrée pour continuer');
        return;
    }

    let inChat = true;

    while (inChat) {
        tuiScreens.showChatScreen(chatMessages, aiClient ? aiClient.lastModel : null);
        const userMessage = await tuiScreens.getUserInput('Message');
        const lowerMsg = userMessage.trim().toLowerCase();

        if (lowerMsg === '/back' || lowerMsg === 'quitter' || lowerMsg === 'exit') {
            inChat = false;
        } else if (lowerMsg.startsWith('/model')) {
            const modelCmd = userMessage.split(' ');
            if (modelCmd.length > 1) {
                const modelId = modelCmd[1];
                try {
                    await aiClient.setSessionParam({ model: modelId });
                    config.currentModel = modelId;
                    console.log(`\n✅ Modèle changé pour : ${modelId}\n`);
                } catch (error) {
                    console.error(`\n❌ Erreur changement modèle : ${error.message}\n`);
                }
            } else {
                try {
                    console.log('\n🔍 Chargement des modèles disponibles...\n');
                    const models = await aiClient.listModels();
                    console.log('Modèles disponibles :');
                    models.forEach(m => console.log(` - ${m.id} (${m.name || 'N/A'})`));
                    console.log('\nUsage : /model [id]\n');
                } catch (error) {
                    console.error(`\n❌ Erreur liste modèles : ${error.message}\n`);
                }
            }
        } else if (lowerMsg === '/skills' || lowerMsg === '/skill') {
            const skills = skillsManager ? skillsManager.getSkills() : [];
            console.log('\n🛠️  Skills MCP disponibles :\n');
            if (skills.length > 0) {
                skills.forEach(s => console.log(` ✅ ${s.id || s.name} - ${s.description || 'Pas de description'}`));
            } else {
                console.log(' ❌ Aucun skill chargé. Vérifiez la connexion au Gateway.');
            }
            console.log();
        } else if (lowerMsg === '/list' || lowerMsg === '/projects') {
            try {
                const { projectManager } = await import('../services/project-manager-service.js');
                const projects = await projectManager.scanProjects(true);
                lastProjectsList = projects;

                if (projects.length === 0) {
                    console.log('\n⚠️  Aucun projet trouvé.\n');
                } else {
                    console.log('\n📂 PROJETS DISPONIBLES :\n');
                    projects.forEach((p, i) => {
                        const icon = p.hasLLMDOC ? '📘' : '📁';
                        console.log(` [${i + 1}] ${icon} ${p.name} (${p.stack || 'Sans stack'})`);
                    });
                    console.log('\nTapez le numéro du projet pour charger son contexte.\n');
                }
            } catch (error) {
                console.error(`\n❌ Erreur listage : ${error.message}\n`);
            }
        } else if (/^\d+$/.test(userMessage.trim()) && lastProjectsList.length > 0) {
            const idx = parseInt(userMessage.trim()) - 1;
            if (idx >= 0 && idx < lastProjectsList.length) {
                const selected = lastProjectsList[idx];
                try {
                    await projectContextManager.loadContext(selected.path);
                    config.session = `Projet: ${selected.name}`;
                    console.log(`\n✅ Projet sélectionné : ${selected.name}\n`);
                } catch (error) {
                    console.error(`\n❌ Erreur sélection : ${error.message}\n`);
                }
            } else {
                console.log('\n⚠️  Numéro invalide.\n');
            }
        } else if (lowerMsg === '/check') {
            try {
                const { projectManager } = await import('../services/project-manager-service.js');
                const { ConsistencyService } = await import('../services/consistency-service.js');
                const projects = await projectManager.scanProjects(true);

                const projectName = projectContextManager.getCurrentProject();
                if (projectName) {
                    const project = projects.find(p => p.slug === projectName || p.name === projectName);
                    if (project) {
                        console.log(`\n🛡️  Audit de cohérence pour ${projectName}...\n`);
                        const issues = await ConsistencyService.validateProject(project.path);
                        if (issues.length === 0) {
                            console.log('✅ Aucun problème détecté.\n');
                        } else {
                            console.log(`⚠️  ${issues.length} problèmes détectés :\n`);
                            issues.forEach(iss => console.log(` - [${iss.type.toUpperCase()}] ${iss.file}:${iss.line} : ${iss.message}`));
                            console.log();
                        }
                    }
                } else {
                    console.log('\n💡 Sélectionnez d\'abord un projet avec /list\n');
                }
            } catch (error) {
                console.error(`\n❌ Erreur audit : ${error.message}\n`);
            }
        } else if (lowerMsg.startsWith('/export')) {
            try {
                const archiver = (await import('archiver')).default;
                const { projectManager } = await import('../services/project-manager-service.js');
                const projectName = projectContextManager.getCurrentProject();

                if (projectName) {
                    const project = await projectManager.getProject(projectName);
                    const exportsDir = path.resolve(__dirname, '..', '..', 'backups', 'exports');
                    try { await fs.mkdir(exportsDir, { recursive: true }); } catch (e) { }

                    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
                    const zipPath = path.join(exportsDir, `${projectName}_${timestamp}.zip`);
                    const output = fs.createWriteStream(zipPath);
                    const archive = archiver('zip', { zlib: { level: 9 } });

                    console.log(`\n📦 Export de ${projectName} vers backups/exports/...\n`);
                    output.on('close', () => console.log(`✅ Export réussi : ${zipPath}\n`));
                    archive.pipe(output);
                    archive.glob('**/*', { cwd: project.path, ignore: ['node_modules/**', '.git/**', 'dist/**', 'build/**'], dot: true });
                    await archive.finalize();
                } else {
                    console.log('\n💡 Sélectionnez d\'abord un projet avec /list\n');
                }
            } catch (error) {
                console.error(`\n❌ Erreur export : ${error.message}\n`);
            }
        } else if (lowerMsg === '/studio') {
            const studioUrl = 'http://localhost:18789/studio';
            console.log(`\n🌐 Ouverture du Studio : ${studioUrl}\n`);
            spawn('cmd.exe', ['/c', 'start', studioUrl], { detached: true, stdio: 'ignore' }).unref();
        } else if (lowerMsg === '/clear' || lowerMsg === '/new') {
            chatMessages = [];
            if (aiClient.clearHistory) {
                const nuclearInstructions = "/system SYSTEM PROTOCOL: NUCLEAR. ROLE: SENIOR ENGINEERING LEAD. You must always use the senior_engineering_lead skill for project scoping, planning or creation. When a user mentions a path (e.g. E:\\...\\QOD), always prioritize reading existing documentation like PROJECT_PROMPT.md, TASK.md or BLUEPRINT.md in that directory. DO NOT hallucinate past projects. Follow the 3-Actor methodology (Architect, Developer, Reviewer). Applied standards: BIG O analysis, ZERO TODO, PENTAGON ARCHITECTURE.";
                await aiClient.clearHistory(nuclearInstructions);
                console.log('\n✅ Historique et session IA réinitialisés (Protocole NUCLEAR)\n');
            } else {
                console.log('\n✅ Historique local effacé\n');
            }
        } else if (userMessage.trim()) {
            // Check if user wants to launch a project
            const launchPattern = /^(?:lancer?|ouvrir|d[ée]marrer?|start|run)\s+(?:le\s+)?(?:projet\s+)?(.+)$/i;
            const launchMatch = userMessage.match(launchPattern);

            let projectPath = null;
            if (launchMatch) {
                let rawPath = launchMatch[1].trim();
                const absoluteMatch = rawPath.match(/([a-zA-Z]:\\[^ \t\n\r]+)/);

                if (absoluteMatch) {
                    projectPath = absoluteMatch[1];
                } else {
                    projectPath = rawPath.replace(/^[:\s\t]+/, '').trim();
                }
            }

            if (projectPath) {
                // Ensure project path is absolute
                if (!path.isAbsolute(projectPath)) {
                    projectPath = path.join(config.workspace, 'PROJET', projectPath);
                }

                chatMessages.push({ role: 'user', content: userMessage });

                try {
                    // Launch project with log capturing
                    const logCallback = (data) => {
                        const logMessage = data.trim();
                        if (logMessage) {
                            chatMessages.push({ role: 'log', content: logMessage });
                            if (logMessage.length < 500) {
                                process.stdout.write(chalk.gray(`📜 ${logMessage}\n`));
                            }
                        }
                    };

                    const result = await launcher.launchProject(projectPath, logCallback);

                    // Context loading
                    if (projectContextManager) {
                        await projectContextManager.loadContext(projectPath);
                        config.session = `Projet: ${projectContextManager.getCurrentProject()}`;
                    }

                    // Diagnostic
                    console.log('\n🩺 Diagnostic automatique du projet...\n');
                    const issues = await ConsistencyService.validateProject(projectPath);
                    const uiIssues = issues.filter(i => i.type === 'broken_css_link' || i.type === 'basic_ui');

                    let successMsg = `✅ **Projet lancé avec succès !**\n\n` +
                        `📍 Type : ${result.type.toUpperCase()}\n` +
                        `🌐 URL : ${result.url}\n` +
                        `🔌 Port : ${result.port}\n\n` +
                        `📜 **Logs intégrés** : Les logs apparaissent maintenant directement ici.\n\n`;

                    if (uiIssues.length > 0) {
                        successMsg += `⚠️  ${uiIssues.length} alertes d'interface détectées :\n`;
                        uiIssues.forEach(i => successMsg += ` - [UI] ${i.message}\n`);
                        successMsg += `\n💡 Tapez "Refonte Premium" pour une amélioration visuelle automatique.\n\n`;
                    }

                    successMsg += `Ouverture du navigateur sur : ${result.url}\n` +
                        `⚠️  Pour arrêter le serveur, quittez le TUI ou utilisez /back.`;

                    chatMessages.push({ role: 'assistant', content: successMsg });
                } catch (error) {
                    chatMessages.push({ role: 'assistant', content: `❌ Erreur de lancement : ${error.message}` });
                }
            } else if (lowerMsg.includes('refonte premium') || lowerMsg.includes('fix ui')) {
                const currentProject = projectContextManager.getCurrentProject();
                if (currentProject) {
                    const fullPath = path.join(config.workspace, 'PROJET', currentProject);
                    console.log(`\n🩺 Activation de l'UI Doctor Pro pour ${currentProject}...\n`);
                    const result = await UIDoctorService.applyPremiumRefit(fullPath);
                    chatMessages.push({
                        role: 'assistant', content: `🐯 **UI Doctor Pro** : Refonte Premium appliquée à \`${currentProject}\`.\n\n` +
                            `- ✅ Assets CSS Premium créés\n` +
                            `- ✅ Logique JS restaurée\n\n` +
                            `Relancez le projet pour voir !`
                    });
                } else {
                    chatMessages.push({ role: 'assistant', content: '💡 Veuillez d\'abord charger un projet.' });
                }
            } else if (lowerMsg.startsWith('/stack') || lowerMsg.includes('crée le projet') || lowerMsg.includes('nouveau projet')) {
                // Intercept /stack to launch the Nuclear Wizard directly with args
                await handleNuclearWizard(userMessage);
            } else {
                // Path detection and auto-context loading
                const pathPattern = /([a-zA-Z]:\\[^ \t\n\r]+)/;
                const pathMatch = userMessage.match(pathPattern);
                if (pathMatch && projectContextManager) {
                    const detectedPath = pathMatch[1];
                    try {
                        const stats = await fs.stat(detectedPath);
                        if (stats.isDirectory()) {
                            await projectContextManager.loadContext(detectedPath);
                            config.session = `Projet: ${path.basename(detectedPath)}`;
                        }
                    } catch (e) { }
                }

                // Normal chat message
                const lowerInput = userMessage.toLowerCase();

                // Force Detect Development Intent (Bypass Gateway Totalement)
                const isDevIntent = lowerInput.includes('implémente') ||
                    lowerInput.includes('crée') ||
                    lowerInput.includes('create') ||
                    lowerInput.includes('scaffolde') ||
                    lowerInput.includes('génère');

                if (isDevIntent && skillsManager) {
                    console.log('\n⚡ MODE DÉVELOPPEMENT ACTIVÉ -> Exécution Skill Local Immédiate...\n');
                    chatMessages.push({ role: 'user', content: userMessage });

                    // Appel direct au skill local (comme le CLI)
                    try {
                        const response = await skillsManager.executeSkill('senior_engineering_lead', userMessage);

                        // Affichage direct de la réponse du skill
                        let content = '';
                        if (typeof response === 'object' && response.content) {
                            content = response.content;
                        } else {
                            content = String(response);
                        }

                        console.log(`\n🐯 Tiger IA :\n${content}\n`);
                        chatMessages.push({ role: 'assistant', content: content });

                        // ON NE CONTINUE PAS VERS LE GATEWAY
                        skillsManager.lastSkill = 'senior_engineering_lead';
                        continue;

                    } catch (skillErr) {
                        console.error(`❌ Erreur Skill Local : ${skillErr.message}`);
                    }
                }

                // Force senior_engineering_lead for dev tasks (Repli)
                let skill = skillsManager ? skillsManager.detectSkill(userMessage) : null;

                if (isDevIntent && !skill && skillsManager) {
                    // Ce code ne devrait plus être atteint grâce au continue ci-dessus
                    skill = { name: 'senior_engineering_lead' };
                }

                chatMessages.push({ role: 'user', content: userMessage });
                try {
                    if (skill) {
                        console.log(`\n🐯 Tiger IA exécute le skill: ${skill.name}...\n`);
                        const response = await skillsManager.executeSkill(skill.name, userMessage);

                        // Handle special skill responses (objects with role: assistant)
                        if (typeof response === 'object' && response.content) {
                            chatMessages.push({ role: 'assistant', content: response.content });
                        } else {
                            chatMessages.push({ role: 'assistant', content: response });
                        }
                    } else {
                        console.log('\n🐯 Tiger IA réfléchit...\n');
                        try {
                            // Add timeout to Gateway response (10 seconds)
                            const responsePromise = aiClient.send(userMessage);
                            const timeoutPromise = new Promise((_, reject) =>
                                setTimeout(() => reject(new Error('Gateway timeout')), 10000)
                            );

                            try {
                                const response = await Promise.race([responsePromise, timeoutPromise]);
                                chatMessages.push({ role: 'assistant', content: response });
                            } catch (timeoutErr) {
                                if (timeoutErr.message === 'Gateway timeout') {
                                    chatMessages.push({ role: 'assistant', content: '⚠️  Le Gateway ne répond pas à temps. Veuillez réessayer ou utiliser /stack pour créer un projet.' });
                                } else {
                                    throw timeoutErr;
                                }
                            }
                        } catch (error) {
                            chatMessages.push({ role: 'assistant', content: `Erreur: ${error.message}` });
                        }
                    }
                } catch (error) {
                    chatMessages.push({ role: 'assistant', content: `Erreur: ${error.message}` });
                }
            }
        }
    }
}

/**
 * Main loop
 */
async function main() {
    // Initialize client
    await initClient();

    console.log('\n💡 Astuce : Tapez "lance tigeria-dashboard" dans le chat pour lancer un projet !\n');

    // Main loop
    while (true) {
        tuiScreens.showDashboard(config);
        const choice = await tuiScreens.getUserInput();
        await handleMenuChoice(choice);
    }
}

// Start the application
main().catch(error => {
    console.error('Erreur fatale:', error);
    process.exit(1);
});
