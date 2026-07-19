import EventBus from './event-bus.js';
import GameManager from './src/modules/game-manager.js';
import StateStore from './state-store.js';

class AppController {
    constructor() {
        this.gameManager = new GameManager();
        this.stateStore = StateStore;
        this.init();
    }

    init() {
        this.stateStore.init();
        this.setupEventListeners();
        this.loadInitialData();
    }

    setupEventListeners() {
        EventBus.on('game:add', (data) => this.handleAddGame(data));
        EventBus.on('game:update', (data) => this.handleUpdateGame(data));
        EventBus.on('game:delete', (id) => this.handleDeleteGame(id));
        EventBus.on('data:sync', () => this.syncData());
    }

    async loadInitialData() {
        try {
            const games = await this.gameManager.loadGames();
            this.stateStore.setState({ games, loaded: true });
            EventBus.emit('data:loaded', { count: games.length });
        } catch (error) {
            console.error('Failed to load initial data:', error);
            EventBus.emit('notification', { type: 'error', message: 'Could not load your collection.' });
        }
    }

    async loadViewData(viewName, param) {
        switch (viewName) {
            case 'dashboard':
                // Load summary stats
                break;
            case 'gameDetail':
                if (param) {
                    const game = await this.gameManager.getGame(param);
                    this.stateStore.setState({ currentGame: game });
                }
                break;
            case 'collection':
                // Collection view uses already loaded games
                break;
        }
    }

    async handleAddGame(gameData) {
        const newGame = await this.gameManager.addGame(gameData);
        EventBus.emit('notification', { type: 'success', message: 'Game added!' });
        return newGame;
    }

    async handleUpdateGame(updateData) {
        await this.gameManager.updateGame(updateData);
        EventBus.emit('notification', { type: 'success', message: 'Game updated.' });
    }

    async handleDeleteGame(id) {
        await this.gameManager.deleteGame(id);
        EventBus.emit('notification', { type: 'info', message: 'Game removed.' });
    }

    async syncData() {
        // Placeholder for cloud sync logic
        console.log('Sync triggered');
    }
}

export default AppController;