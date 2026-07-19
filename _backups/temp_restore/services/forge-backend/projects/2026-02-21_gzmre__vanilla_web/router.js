import AppController from './app-controller.js';
import UIManager from './ui-manager.js';
import EventBus from './event-bus.js';

class Router {
    constructor() {
        this.routes = {
            '#/': 'dashboard',
            '#/collection': 'collection',
            '#/game/:id': 'gameDetail',
            '#/discover': 'discover',
            '#/stats': 'stats',
            '#/settings': 'settings'
        };
        this.currentView = null;
        this.appController = new AppController();
        this.uiManager = new UIManager();
        this.init();
    }

    init() {
        window.addEventListener('hashchange', () => this.handleRoute());
        this.handleRoute();
        EventBus.on('navigate', (data) => this.navigateTo(data.path));
    }

    handleRoute() {
        const hash = window.location.hash || '#/';
        const [path, param] = hash.split('/').filter(p => p);
        const routeKey = `#/${path}${param ? '/:id' : ''}`;
        const viewName = this.routes[routeKey] || 'notFound';
        this.loadView(viewName, param);
    }

    async loadView(viewName, param) {
        this.uiManager.showLoading();
        try {
            await this.appController.loadViewData(viewName, param);
            this.uiManager.updateView(viewName, param);
            this.currentView = viewName;
        } catch (error) {
            console.error('Failed to load view:', error);
            EventBus.emit('notification', { type: 'error', message: 'Failed to load page.' });
            this.navigateTo('#/');
        } finally {
            this.uiManager.hideLoading();
        }
    }

    navigateTo(path) {
        window.location.hash = path;
    }
}

// Initialize router when DOM is ready
document.addEventListener('DOMContentLoaded', () => new Router());
export default Router;