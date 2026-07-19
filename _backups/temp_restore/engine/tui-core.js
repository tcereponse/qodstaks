/**
 * TUI Core Module - Text User Interface
 * Provides utilities for creating terminal UI components
 */

// ANSI Color Codes
export const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    dim: '\x1b[2m',

    // Text colors
    black: '\x1b[30m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    magenta: '\x1b[35m',
    cyan: '\x1b[36m',
    white: '\x1b[37m',

    // 256 colors
    orange: '\x1b[38;5;208m',
    brightOrange: '\x1b[38;5;214m',
    darkGray: '\x1b[38;5;240m',
    lightGray: '\x1b[38;5;250m',

    // Background colors
    bgBlack: '\x1b[40m',
    bgRed: '\x1b[41m',
    bgGreen: '\x1b[42m',
    bgYellow: '\x1b[43m',
    bgBlue: '\x1b[44m',
    bgMagenta: '\x1b[45m',
    bgCyan: '\x1b[46m',
    bgWhite: '\x1b[47m'
};

/**
 * Clear the terminal screen
 */
export function clearScreen() {
    console.clear();
}

/**
 * Create a box around content
 */
export function box(content, title = '', color = 'cyan') {
    const lines = content.split('\n');
    const maxLength = Math.max(...lines.map(l => l.replace(/\x1b\[[0-9;]*m/g, '').length));
    const width = maxLength + 4;

    const c = colors[color] || colors.cyan;
    const top = c + '╔' + '═'.repeat(width - 2) + '╗' + colors.reset;
    const bottom = c + '╚' + '═'.repeat(width - 2) + '╝' + colors.reset;

    let result = top + '\n';

    if (title) {
        const titlePadding = Math.floor((width - title.length - 4) / 2);
        result += c + '║ ' + colors.reset + colors.bright + title + colors.reset + ' '.repeat(width - title.length - 4 - titlePadding) + c + ' ║' + colors.reset + '\n';
        result += c + '╠' + '═'.repeat(width - 2) + '╣' + colors.reset + '\n';
    }

    lines.forEach(line => {
        const cleanLine = line.replace(/\x1b\[[0-9;]*m/g, '');
        const padding = width - cleanLine.length - 4;
        result += c + '║ ' + colors.reset + line + ' '.repeat(padding) + c + ' ║' + colors.reset + '\n';
    });

    result += bottom;
    return result;
}

/**
 * Create a progress bar
 */
export function progressBar(percent, width = 50, color = 'green') {
    const filled = Math.round(width * percent / 100);
    const empty = width - filled;
    const c = colors[color] || colors.green;
    return c + '█'.repeat(filled) + colors.dim + '░'.repeat(empty) + colors.reset;
}

/**
 * Display the TigerCliw logo
 */
export function showLogo() {
    console.log(colors.orange + colors.bright);
    console.log(`
████████╗██╗ ██████╗ ███████╗██████╗      ██████╗██╗     ██╗██╗    ██╗
╚══██╔══╝██║██╔════╝ ██╔════╝██╔══██╗    ██╔════╝██║     ██║██║    ██║
   ██║   ██║██║  ███╗█████╗  ██████╔╝    ██║     ██║     ██║██║ █╗ ██║
   ██║   ██║██║   ██║██╔══╝  ██╔══██╗    ██║     ██║     ██║██║███╗██║
   ██║   ██║╚██████╔╝███████╗██║  ██║    ╚██████╗███████╗██║╚███╔███╔╝
   ╚═╝   ╚═╝ ╚═════╝ ╚══════╝╚═╝  ╚═╝     ╚═════╝╚══════╝╚═╝ ╚══╝╚══╝ 
`);
    console.log(colors.reset);
    console.log(colors.cyan + colors.bright + '                    Tiger IA - Nuclear CLI v1.6.43' + colors.reset);
    console.log('');
}

/**
 * Show loading animation
 */
export function showLoading(message = 'Initialisation...') {
    console.log(colors.yellow + message + colors.reset);
    console.log(progressBar(100) + colors.white + ` 100%` + colors.reset);
    console.log('');
}

/**
 * Create a dashboard display
 */
export function createDashboard(data) {
    const content =
        colors.white + ' 🤖 Modèle Actif  : ' + colors.green + colors.bright + data.model + colors.reset + '\n' +
        colors.white + ' 📁 Workspace     : ' + colors.yellow + data.workspace + colors.reset + '\n' +
        colors.white + ' 🔑 API Status    : ' + (data.apiConnected ? colors.green + '✓ Connecté' : colors.red + '✗ Déconnecté') + colors.reset + '\n' +
        colors.white + ' 🛠️ Skills Actifs : ' + colors.cyan + (data.skillsCount || 0) + colors.reset + '\n' +
        colors.white + ' 💾 Session       : ' + colors.magenta + data.session + colors.reset;

    return box(content, '📊 DASHBOARD', 'cyan');
}

/**
 * Create main menu - UPDATED WITH ALL COMMANDS
 */
export function createMenu() {
    const content =
        colors.green + '  [1]' + colors.white + ' 💬 Chat avec Tiger IA' + colors.reset + '\n' +
        colors.green + '  [2]' + colors.white + ' 📁 Gérer les Projets (/list)' + colors.reset + '\n' +
        colors.green + '  [3]' + colors.white + ' 🚀 Créer un Nouveau Projet (/stack)' + colors.reset + '\n' +
        colors.green + '  [4]' + colors.white + ' 🔍 Audit de Cohérence (/check)' + colors.reset + '\n' +
        colors.green + '  [5]' + colors.white + ' 🗺️  Carte Logique Mermaid (/map)' + colors.reset + '\n' +
        colors.green + '  [6]' + colors.white + ' 📦 Backup ZIP (/export)' + colors.reset + '\n' +
        colors.green + '  [7]' + colors.white + ' 🔑 Gestion des Clés API' + colors.reset + '\n' +
        colors.green + '  [8]' + colors.white + ' 🔄 Changer de Modèle (/model)' + colors.reset + '\n' +
        colors.green + '  [9]' + colors.white + ' ⚙️  Configuration' + colors.reset + '\n' +
        colors.green + ' [10]' + colors.white + ' 📖 Aide & Documentation' + colors.reset + '\n' +
        colors.green + ' [11]' + colors.white + ' 🌐 Ouvrir Studio' + colors.reset + '\n' +
        colors.green + '  [0]' + colors.red + ' ❌ Quitter' + colors.reset + '\n\n' +
        colors.dim + 'Tapez un numéro et appuyez sur Entrée' + colors.reset;

    return box(content, '🎯 MENU PRINCIPAL', 'green');
}

/**
 * Create projects list
 */
export function createProjectsList(projects) {
    let content = '';
    projects.forEach(project => {
        content += colors.cyan + '  • ' + colors.white + project.name.padEnd(20) + ' ' +
            colors.dim + '(' + project.tech + ')' + colors.reset + '\n';
    });
    content += '\n' + colors.yellow + '  ⚡ Dernière modification : ' + colors.white + 'il y a 2 heures' + colors.reset;

    return box(content, '📂 PROJETS RÉCENTS', 'yellow');
}

/**
 * Create notifications panel
 */
export function createNotifications(notifications) {
    let content = '';
    notifications.forEach(notif => {
        const icon = notif.type === 'success' ? colors.green + '  ✓ ' :
            notif.type === 'warning' ? colors.yellow + '  ⚠ ' :
                colors.blue + '  ℹ ';
        content += icon + colors.white + notif.message + colors.reset + '\n';
    });

    return box(content.trim(), '🔔 NOTIFICATIONS', 'magenta');
}

/**
 * Create status bar
 */
export function createStatusBar() {
    return colors.bgBlue + colors.white + colors.bright + ' F1: Aide ' + colors.reset + ' ' +
        colors.bgGreen + colors.black + colors.bright + ' F2: Projets ' + colors.reset + ' ' +
        colors.bgYellow + colors.black + colors.bright + ' F3: Config ' + colors.reset + ' ' +
        colors.bgMagenta + colors.white + colors.bright + ' F4: Chat ' + colors.reset + ' ' +
        colors.bgCyan + colors.black + colors.bright + ' F7: API ' + colors.reset + ' ' +
        colors.bgYellow + colors.black + colors.bright + ' F8: Modèle ' + colors.reset + ' ' +
        colors.bgGreen + colors.black + colors.bright + ' F11: Plein Écran ' + colors.reset + ' ' +
        colors.bgRed + colors.white + colors.bright + ' ESC: Quitter ' + colors.reset;
}

/**
 * Display a separator line
 */
export function separator(char = '━', length = 70, color = 'cyan') {
    const c = colors[color] || colors.cyan;
    return c + char.repeat(length) + colors.reset;
}

/**
 * Display input prompt
 */
export function inputPrompt(message = 'Votre choix') {
    return colors.white + colors.bright + message + ' > ' + colors.green + colors.reset;
}
