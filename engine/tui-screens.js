/**
 * TUI Screens Module - Different screen views for TigerCliw
 */

import * as tui from './tui-core.js';
import readline from 'readline';

/**
 * Display the main dashboard screen
 */
export function showDashboard(config) {
    tui.clearScreen();
    tui.showLogo();
    tui.showLoading();

    // Dashboard data
    const dashboardData = {
        model: config.currentModel || 'Gemini 2.0 Flash',
        workspace: config.workspace || 'E:\\QoD',
        apiConnected: config.apiConnected !== false,
        skillsCount: config.activeSkills || 0,
        session: config.session || 'TIGER (défaut)'
    };

    console.log(tui.createDashboard(dashboardData));
    console.log('');

    // Menu
    console.log(tui.createMenu());
    console.log('');

    // Projects
    const projects = config.recentProjects || [
        { name: 'tigeria-dashboard', tech: 'React + TypeScript' },
        { name: 'stackgame', tech: 'React Native + Expo' },
        { name: 'devisfacture', tech: 'HTML + Vanilla JS' }
    ];
    console.log(tui.createProjectsList(projects));
    console.log('');

    // Notifications
    const notifications = config.notifications || [
        { type: 'success', message: 'Skill "windows_commands_helper" activé' },
        { type: 'success', message: 'Timeout augmenté à 300s' },
        { type: 'warning', message: 'Mise à jour disponible : v1.6.44' }
    ];
    console.log(tui.createNotifications(notifications));
    console.log('');

    // Status bar
    console.log(tui.createStatusBar());
    console.log('');
    console.log(tui.separator());
}

/**
 * Display chat screen
 */
export function showChatScreen(messages = [], modelName = null) {
    tui.clearScreen();

    console.log(tui.colors.orange + tui.colors.bright + '💬 CHAT AVEC TIGER IA' + tui.colors.reset);
    console.log(tui.separator('─', 70, 'orange'));
    console.log('');

    // Display chat history
    if (messages.length === 0) {
        console.log(tui.colors.dim + 'Aucun message. Tapez votre question ci-dessous.' + tui.colors.reset);
    } else {
        messages.forEach(msg => {
            if (msg.role === 'user') {
                console.log(tui.colors.cyan + '👤 Vous > ' + tui.colors.white + msg.content + tui.colors.reset);
            } else if (msg.role === 'log') {
                const lines = msg.content.split('\n');
                lines.forEach(line => {
                    if (line.trim()) console.log(tui.colors.dim + '📜 ' + line + tui.colors.reset);
                });
            } else {
                const modelInfo = modelName ? ` (${modelName})` : '';
                console.log(tui.colors.orange + '🐯 Tiger IA' + modelInfo + ' > ' + tui.colors.white + msg.content + tui.colors.reset);
            }
            console.log('');
        });
    }

    console.log(tui.separator('─', 70, 'darkGray'));
    console.log(tui.colors.dim + 'Tapez /back pour revenir au menu principal' + tui.colors.reset);
}

/**
 * Display projects screen
 */
export function showProjectsScreen(projects) {
    tui.clearScreen();

    console.log(tui.colors.yellow + tui.colors.bright + '📁 GESTION DES PROJETS' + tui.colors.reset);
    console.log(tui.separator('─', 70, 'yellow'));
    console.log('');

    if (projects.length === 0) {
        console.log(tui.colors.dim + 'Aucun projet trouvé.' + tui.colors.reset);
    } else {
        projects.forEach((project, index) => {
            console.log(tui.colors.green + `  [${index + 1}] ` + tui.colors.white + tui.colors.bright + project.name + tui.colors.reset);
            console.log(tui.colors.dim + '      ' + project.path + tui.colors.reset);
            console.log(tui.colors.cyan + '      ' + project.tech + tui.colors.reset);
            console.log('');
        });
    }

    console.log(tui.separator('─', 70, 'darkGray'));
    console.log(tui.colors.dim + 'Sélectionnez un projet ou tapez /back pour revenir' + tui.colors.reset);
}

/**
 * Display stack wizard screen
 */
export function showStackWizard(stacks = []) {
    tui.clearScreen();

    console.log(tui.colors.cyan + tui.colors.bright + '⚛️  WIZARD NUCLEAR - CRÉATION DE PROJET' + tui.colors.reset);
    console.log(tui.separator('─', 70, 'cyan'));
    console.log(tui.colors.dim + 'Protocole Stack AI-Native v2.0 activé' + tui.colors.reset);
    console.log('');

    if (stacks.length === 0) {
        console.log(tui.colors.dim + 'Aucune stack disponible.' + tui.colors.reset);
    } else {
        stacks.forEach((stack, index) => {
            console.log(tui.colors.green + `  [${index + 1}] ` + tui.colors.white + stack.icon + ' ' + tui.colors.bright + stack.label + tui.colors.reset);
            console.log(tui.colors.dim + '      ' + stack.desc + tui.colors.reset);
            if (stack.category) {
                console.log(tui.colors.blue + '      Catégorie : ' + stack.category + tui.colors.reset);
            }
            console.log('');
        });
    }

    console.log(tui.separator('─', 70, 'darkGray'));
    console.log(tui.colors.dim + 'Sélectionnez une stack (1-' + stacks.length + ') ou tapez /back pour annuler' + tui.colors.reset);
}

/**
 * Display configuration screen
 */
export function showConfigScreen(config) {
    tui.clearScreen();

    console.log(tui.colors.blue + tui.colors.bright + '⚙️  CONFIGURATION' + tui.colors.reset);
    console.log(tui.separator('─', 70, 'blue'));
    console.log('');

    const configContent =
        tui.colors.white + '🤖 Modèle IA Principal' + tui.colors.reset + '\n' +
        tui.colors.dim + '   ' + (config.currentModel || 'Gemini 2.0 Flash') + tui.colors.reset + '\n\n' +
        tui.colors.white + '📁 Workspace' + tui.colors.reset + '\n' +
        tui.colors.dim + '   ' + (config.workspace || 'E:\\QoD') + tui.colors.reset + '\n\n' +
        tui.colors.white + '🔑 Clés API Configurées' + tui.colors.reset + '\n' +
        tui.colors.dim + '   GEMINI_API_KEY: ' + (config.hasGeminiKey ? tui.colors.green + '✓' : tui.colors.red + '✗') + tui.colors.reset + '\n' +
        tui.colors.dim + '   DEEPSEEK_API_KEY: ' + (config.hasDeepSeekKey ? tui.colors.green + '✓' : tui.colors.red + '✗') + tui.colors.reset + '\n' +
        tui.colors.dim + '   OPENROUTER_API_KEY: ' + (config.hasOpenRouterKey ? tui.colors.green + '✓' : tui.colors.red + '✗') + tui.colors.reset + '\n\n' +
        tui.colors.white + '🛠️  Skills Actifs' + tui.colors.reset + '\n' +
        tui.colors.dim + '   ' + (config.activeSkills || 3) + ' skills activés' + tui.colors.reset;

    console.log(tui.box(configContent, '', 'blue'));
    console.log('');

    console.log(tui.separator('─', 70, 'darkGray'));
    console.log(tui.colors.dim + 'Tapez /back pour revenir au menu principal' + tui.colors.reset);
}

/**
 * Display help screen
 */
export function showHelpScreen() {
    tui.clearScreen();

    console.log(tui.colors.magenta + tui.colors.bright + '📖 AIDE & DOCUMENTATION' + tui.colors.reset);
    console.log(tui.separator('─', 70, 'magenta'));
    console.log('');

    const helpContent =
        tui.colors.white + tui.colors.bright + 'Commandes Disponibles' + tui.colors.reset + '\n\n' +
        tui.colors.green + '  /stack' + tui.colors.white + '    - Créer un nouveau projet avec wizard' + tui.colors.reset + '\n' +
        tui.colors.green + '  /list' + tui.colors.white + '     - Charger un projet existant' + tui.colors.reset + '\n' +
        tui.colors.green + '  /check' + tui.colors.white + '    - Audit de cohérence du code' + tui.colors.reset + '\n' +
        tui.colors.green + '  /map' + tui.colors.white + '      - Générer une carte logique Mermaid' + tui.colors.reset + '\n' +
        tui.colors.green + '  /export' + tui.colors.white + '   - Backup ZIP du projet' + tui.colors.reset + '\n' +
        tui.colors.green + '  /model' + tui.colors.white + '    - Changer de modèle IA' + tui.colors.reset + '\n' +
        tui.colors.green + '  /new' + tui.colors.white + '      - Nouvelle session' + tui.colors.reset + '\n' +
        tui.colors.green + '  /help' + tui.colors.white + '     - Afficher cette aide' + tui.colors.reset + '\n' +
        tui.colors.green + '  /quit' + tui.colors.white + '     - Quitter TigerCliw' + tui.colors.reset + '\n\n' +
        tui.colors.white + tui.colors.bright + 'Raccourcis Clavier' + tui.colors.reset + '\n\n' +
        tui.colors.cyan + '  F1' + tui.colors.white + '        - Aide rapide' + tui.colors.reset + '\n' +
        tui.colors.cyan + '  F2' + tui.colors.white + '        - Liste des projets' + tui.colors.reset + '\n' +
        tui.colors.cyan + '  F3' + tui.colors.white + '        - Configuration' + tui.colors.reset + '\n' +
        tui.colors.cyan + '  ESC' + tui.colors.white + '       - Retour / Quitter' + tui.colors.reset;

    console.log(tui.box(helpContent, '', 'magenta'));
    console.log('');

    console.log(tui.separator('─', 70, 'darkGray'));
    console.log(tui.colors.dim + 'Tapez /back pour revenir au menu principal' + tui.colors.reset);
}

/**
 * Get user input with prompt
 */
export function getUserInput(prompt = 'Votre choix') {
    return new Promise((resolve) => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });

        rl.question(tui.inputPrompt(prompt), (answer) => {
            rl.close();
            resolve(answer.trim());
        });
    });
}
