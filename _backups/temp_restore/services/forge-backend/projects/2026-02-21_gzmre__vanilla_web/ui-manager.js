import EventBus from './event-bus.js';

class UIManager {
    constructor() {
        this.viewContainer = document.getElementById('view-container');
        this.init();
    }

    init() {
        this.setupGlobalListeners();
    }

    setupGlobalListeners() {
        // Close modals on ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                EventBus.emit('modal:close');
            }
        });
    }

    showLoading() {
        // Could show a spinner
        this.viewContainer.classList.add('loading');
    }

    hideLoading() {
        this.viewContainer.classList.remove('loading');
    }

    updateView(viewName, param) {
        // This would be replaced with actual templating/component rendering
        let html = `<h1>${viewName}</h1>`;
        if (param) html += `<p>ID: ${param}</p>`;
        this.viewContainer.innerHTML = html;
        document.title = `gzmre | ${this.formatTitle(viewName)}`;
    }

    formatTitle(viewName) {
        return viewName.charAt(0).toUpperCase() + viewName.slice(1);
    }
}

export default UIManager;