import EventBus from './event-bus.js';

class ThemeManager {
    constructor() {
        this.themes = ['light', 'dark', 'auto'];
        this.currentTheme = 'auto';
        this.init();
    }

    init() {
        this.loadSavedTheme();
        this.applyTheme();
        this.setupListeners();
    }

    loadSavedTheme() {
        const saved = localStorage.getItem('gzmre-theme');
        if (saved && this.themes.includes(saved)) {
            this.currentTheme = saved;
        }
    }

    applyTheme() {
        let themeToApply = this.currentTheme;
        if (themeToApply === 'auto') {
            themeToApply = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        }
        document.documentElement.setAttribute('data-theme', themeToApply);
        localStorage.setItem('gzmre-theme', this.currentTheme);
        EventBus.emit('theme:changed', { theme: themeToApply });
    }

    setupListeners() {
        // Listen for system theme changes if in auto mode
        window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
            if (this.currentTheme === 'auto') {
                this.applyTheme();
            }
        });

        EventBus.on('toggle:theme', () => this.cycleTheme());
    }

    cycleTheme() {
        const currentIndex = this.themes.indexOf(this.currentTheme);
        this.currentTheme = this.themes[(currentIndex + 1) % this.themes.length];
        this.applyTheme();
        EventBus.emit('notification', { 
            type: 'info', 
            message: `Theme: ${this.currentTheme}` 
        });
    }

    setTheme(themeName) {
        if (this.themes.includes(themeName)) {
            this.currentTheme = themeName;
            this.applyTheme();
        }
    }
}

// Auto-initialize
document.addEventListener('DOMContentLoaded', () => new ThemeManager());
export default ThemeManager;