/**
 * Keyboard Handler - Manages function key shortcuts
 */

import readline from 'readline';

export class KeyboardHandler {
    constructor() {
        this.listeners = {};
        this.isActive = false;
    }

    /**
     * Register a key listener
     */
    on(key, callback) {
        this.listeners[key] = callback;
    }

    /**
     * Start listening for keyboard input
     */
    start() {
        if (this.isActive) return;

        this.isActive = true;

        // Enable raw mode to capture function keys
        if (process.stdin.isTTY) {
            readline.emitKeypressEvents(process.stdin);
            process.stdin.setRawMode(true);

            process.stdin.on('keypress', this.handleKeypress.bind(this));
        }
    }

    /**
     * Stop listening
     */
    stop() {
        if (!this.isActive) return;

        this.isActive = false;

        if (process.stdin.isTTY) {
            process.stdin.setRawMode(false);
            process.stdin.removeAllListeners('keypress');
        }
    }

    /**
     * Handle keypress events
     */
    handleKeypress(str, key) {
        if (!key) return;

        // Handle Ctrl+C
        if (key.ctrl && key.name === 'c') {
            console.log('\n\nAu revoir ! 👋\n');
            process.exit(0);
        }

        // Map key names to our handlers
        const keyMap = {
            'f1': 'F1',
            'f2': 'F2',
            'f3': 'F3',
            'f4': 'F4',
            'f6': 'F6',
            'f7': 'F7',
            'f8': 'F8',
            'f9': 'F9',
            'f10': 'F10',
            'f11': 'F11',
            'escape': 'ESC'
        };

        const mappedKey = keyMap[key.name];

        if (mappedKey && this.listeners[mappedKey]) {
            this.listeners[mappedKey]();
        }
    }

    /**
     * Toggle fullscreen (F11)
     */
    static toggleFullscreen() {
        // Windows: Use PowerShell to toggle fullscreen
        if (process.platform === 'win32') {
            const { spawn } = require('child_process');

            // Send Alt+Enter to toggle fullscreen
            spawn('powershell', [
                '-Command',
                `Add-Type -AssemblyName System.Windows.Forms; [System.Windows.Forms.SendKeys]::SendWait('%{ENTER}')`
            ], {
                stdio: 'ignore',
                detached: true
            }).unref();
        }
    }
}

/**
 * Create input prompt with keyboard shortcuts hint
 */
export function createKeyboardHint() {
    const colors = {
        bgBlue: '\x1b[44m',
        bgGreen: '\x1b[42m',
        bgYellow: '\x1b[43m',
        bgMagenta: '\x1b[45m',
        bgCyan: '\x1b[46m',
        bgRed: '\x1b[41m',
        white: '\x1b[37m',
        black: '\x1b[30m',
        bright: '\x1b[1m',
        reset: '\x1b[0m'
    };

    return (
        colors.bgBlue + colors.white + colors.bright + ' F1: Aide ' + colors.reset + ' ' +
        colors.bgGreen + colors.black + colors.bright + ' F2: Projets ' + colors.reset + ' ' +
        colors.bgYellow + colors.black + colors.bright + ' F3: Config ' + colors.reset + ' ' +
        colors.bgMagenta + colors.white + colors.bright + ' F4: Chat ' + colors.reset + ' ' +
        colors.bgCyan + colors.black + colors.bright + ' F7: API ' + colors.reset + ' ' +
        colors.bgRed + colors.white + colors.bright + ' ESC: Quitter ' + colors.reset
    );
}

/**
 * Show detailed keyboard shortcuts help
 */
export function showKeyboardHelp() {
    const colors = {
        cyan: '\x1b[36m',
        green: '\x1b[32m',
        yellow: '\x1b[33m',
        white: '\x1b[37m',
        bright: '\x1b[1m',
        dim: '\x1b[2m',
        reset: '\x1b[0m'
    };

    console.log(colors.cyan + colors.bright + '\n╔════════════════════════════════════════════════════════════╗' + colors.reset);
    console.log(colors.cyan + colors.bright + '║         ⌨️  RACCOURCIS CLAVIER - TIGERCLIW TUI           ║' + colors.reset);
    console.log(colors.cyan + colors.bright + '╚════════════════════════════════════════════════════════════╝\n' + colors.reset);

    console.log(colors.yellow + colors.bright + '📖 NAVIGATION PRINCIPALE' + colors.reset);
    console.log(colors.green + '  F1' + colors.white + '  → Aide & Documentation' + colors.reset);
    console.log(colors.green + '  F2' + colors.white + '  → Gérer les Projets' + colors.reset);
    console.log(colors.green + '  F3' + colors.white + '  → Configuration' + colors.reset);
    console.log(colors.green + '  F4' + colors.white + '  → Chat avec Tiger IA' + colors.reset);

    console.log(colors.yellow + colors.bright + '\n🛠️  OUTILS & ACTIONS' + colors.reset);
    console.log(colors.green + '  F6' + colors.white + '  → Export / Backup ZIP' + colors.reset);
    console.log(colors.green + '  F7' + colors.white + '  → Gestion des Clés API' + colors.reset);
    console.log(colors.green + '  F8' + colors.white + '  → Changer de Modèle IA' + colors.reset);
    console.log(colors.green + '  F9' + colors.white + '  → Audit de Cohérence' + colors.reset);
    console.log(colors.green + '  F10' + colors.white + ' → Carte Logique Mermaid' + colors.reset);

    console.log(colors.yellow + colors.bright + '\n🖥️  AFFICHAGE' + colors.reset);
    console.log(colors.green + '  F11' + colors.white + ' → Plein Écran (Toggle)' + colors.reset);

    console.log(colors.yellow + colors.bright + '\n🚪 CONTRÔLE' + colors.reset);
    console.log(colors.green + '  ESC' + colors.white + '     → Quitter TigerCliw' + colors.reset);
    console.log(colors.green + '  Ctrl+C' + colors.white + ' → Quitter (Force)' + colors.reset);

    console.log(colors.dim + '\n💡 Astuce : Utilisez les touches de fonction pour une navigation rapide !' + colors.reset);
    console.log(colors.dim + '📝 Note : F5 est réservée (rafraîchissement Windows)\n' + colors.reset);
}
