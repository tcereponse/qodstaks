import EventBus from './event-bus.js';

class KeyboardShortcuts {
    constructor() {
        this.shortcuts = new Map([
            ['KeyG', { action: 'navigate', args: '#/', description: 'Go to Dashboard' }],
            ['KeyC', { action: 'navigate', args: '#/collection', description: 'Go to Collection' }],
            ['Slash', { action: 'focus', args: 'search', description: 'Focus Search' }],
            ['KeyN', { action: 'modal', args: 'add-game', description: 'Add New Game' }],
            ['KeyT', { action: 'toggle', args: 'theme', description: 'Toggle Theme' }],
        ]);
        this.init();
    }

    init() {
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        // Register with help system
        EventBus.emit('shortcuts:registered', this.getHelp());
    }

    handleKeydown(event) {
        // Ignore if typing in an input/textarea
        if (event.target.matches('input, textarea, [contenteditable]')) return;
        
        const key = event.code;
        const shortcut = this.shortcuts.get(key);
        if (shortcut && !event.ctrlKey && !event.metaKey && !event.altKey) {
            event.preventDefault();
            this.executeShortcut(shortcut);
        }
    }

    executeShortcut(shortcut) {
        switch (shortcut.action) {
            case 'navigate':
                EventBus.emit('navigate', { path: shortcut.args });
                break;
            case 'focus':
                const el = document.querySelector(`[data-focus="${shortcut.args}"]`);
                el?.focus();
                break;
            case 'modal':
                EventBus.emit('modal:open', { type: shortcut.args });
                break;
            case 'toggle':
                EventBus.emit(`toggle:${shortcut.args}`);
                break;
        }
    }

    getHelp() {
        return Array.from(this.shortcuts.entries()).map(([key, cmd]) => ({
            key,
            ...cmd
        }));
    }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => new KeyboardShortcuts());
export default KeyboardShortcuts;