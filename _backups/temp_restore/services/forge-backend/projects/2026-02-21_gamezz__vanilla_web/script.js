// Gamezz - Main Application Script
// Entry point for the vanilla JS application

// ======================
// 1. APPLICATION STATE
// ======================
const AppState = {
    currentView: 'home',
    games: [],
    collections: [],
    platforms: ['PC', 'PlayStation 5', 'Xbox Series X', 'Nintendo Switch', 'Mobile'],
    genres: ['Action', 'Adventure', 'RPG', 'Strategy', 'Sports', 'Simulation'],
    searchQuery: '',
    selectedPlatform: '',
    selectedGenre: ''
};

// ======================
// 2. CORE UTILITIES
// ======================
const Utils = {
    // Generate a simple UUID
    generateId: () => {
        return 'game-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    },

    // Format date to YYYY-MM-DD
    formatDate: (date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toISOString().split('T')[0];
    },

    // Save data to localStorage
    saveToStorage: (key, data) => {
        try {
            localStorage.setItem(key, JSON.stringify(data));
            return true;
        } catch (error) {
            console.error('Error saving to localStorage:', error);
            return false;
        }
    },

    // Load data from localStorage
    loadFromStorage: (key) => {
        try {
            const data = localStorage.getItem(key);
            return data ? JSON.parse(data) : null;
        } catch (error) {
            console.error('Error loading from localStorage:', error);
            return null;
        }
    },

    // Debounce function for search
    debounce: (func, wait) => {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    }
};

// ======================
// 3. DATA MANAGEMENT
// ======================
const DataManager = {
    // Initialize with sample data
    init: () => {
        // Load games from localStorage or use sample data
        const savedGames = Utils.loadFromStorage('gamezz_games');
        if (savedGames && savedGames.length > 0) {
            AppState.games = savedGames;
        } else {
            // Sample games for initial display
            AppState.games = [
                {
                    id: Utils.generateId(),
                    title: 'The Legend of Zelda: Breath of the Wild',
                    developer: 'Nintendo',
                    releaseDate: '2017-03-03',
                    platforms: ['Nintendo Switch'],
                    genres: ['Action', 'Adventure'],
                    description: 'An epic adventure in a vast, open world.',
                    rating: 5
                },
                {
                    id: Utils.generateId(),
                    title: 'Cyberpunk 2077',
                    developer: 'CD Projekt Red',
                    releaseDate: '2020-12-10',
                    platforms: ['PC', 'PlayStation 5', 'Xbox Series X'],
                    genres: ['Action', 'RPG'],
                    description: 'An open-world RPG set in Night City.',
                    rating: 4
                }
            ];
            Utils.saveToStorage('gamezz_games', AppState.games);
        }

        // Load collections
        const savedCollections = Utils.loadFromStorage('gamezz_collections');
        AppState.collections = savedCollections || [];

        console.log('DataManager initialized with', AppState.games.length, 'games');
    },

    // Add a new game
    addGame: (gameData) => {
        const newGame = {
            id: Utils.generateId(),
            ...gameData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        AppState.games.push(newGame);
        Utils.saveToStorage('gamezz_games', AppState.games);
        return newGame;
    },

    // Search games
    searchGames: (query, platform, genre) => {
        return AppState.games.filter(game => {
            const matchesQuery = !query || 
                game.title.toLowerCase().includes(query.toLowerCase()) ||
                game.developer.toLowerCase().includes(query.toLowerCase());
            
            const matchesPlatform = !platform || 
                (game.platforms && game.platforms.includes(platform));
            
            const matchesGenre = !genre || 
                (game.genres && game.genres.includes(genre));
            
            return matchesQuery && matchesPlatform && matchesGenre;
        });
    },

    // Get game by ID
    getGameById: (id) => {
        return AppState.games.find(game => game.id === id);
    }
};

// ======================
// 4. UI COMPONENTS
// ======================
const UIComponents = {
    // Render game card
    renderGameCard: (game) => {
        const platforms = game.platforms || [];
        const rating = game.rating || 0;
        
        return `
            <div class="game-card" data-game-id="${game.id}">
                <div class="game-card-image">
                    <i class="fas fa-gamepad"></i>
                </div>
                <div class="game-card-content">
                    <h3 class="game-card-title">${game.title}</h3>
                    <div class="game-card-platforms">
                        ${platforms.map(platform => 
                            `<span class="platform-tag">${platform}</span>`
                        ).join('')}
                    </div>
                    <p class="game-card-developer">${game.developer || 'Unknown Developer'}</p>
                    <div class="game-card-rating">
                        ${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}
                    </div>
                </div>
            </div>
        `;
    },

    // Render games grid
    renderGamesGrid: (games) => {
        const grid = document.getElementById('games-grid');
        if (!grid) return;

        if (games.length === 0) {
            grid.innerHTML = '<p class="no-games">No games found. Add your first game