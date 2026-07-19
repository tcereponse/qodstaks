import EventBus from './event-bus.js';

class TelegramBot {
    constructor() {
        this.botToken = import.meta.env.VITE_TELEGRAM_BOT_TOKEN;
        this.chatId = import.meta.env.VITE_TELEGRAM_CHAT_ID;
        this.enabled = false;
        this.init();
    }

    init() {
        this.enabled = !!this.botToken && !!this.chatId;
        if (this.enabled) {
            this.setupEventListeners();
            console.log('Telegram bot integration enabled');
        }
    }

    setupEventListeners() {
        // Example: Send notification when game is added
        EventBus.on('game:add', (game) => {
            this.sendMessage(`🎮 Added: ${game.title}`);
        });
        
        // Example: Send sync status
        EventBus.on('sync:complete', ({ success }) => {
            this.sendMessage(`🔄 Sync ${success ? 'completed' : 'failed'}`);
        });
    }

    async sendMessage(text) {
        if (!this.enabled) return;
        
        try {
            const url = `https://api.telegram.org/bot${this.botToken}/sendMessage`;
            const response = await fetch(url, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    chat_id: this.chatId,
                    text: text,
                    parse_mode: 'HTML'
                })
            });
            
            if (!response.ok) {
                throw new Error(`Telegram API error: ${response.status}`);
            }
        } catch (error) {
            console.error('Failed to send Telegram message:', error);
        }
    }
}

export default TelegramBot;