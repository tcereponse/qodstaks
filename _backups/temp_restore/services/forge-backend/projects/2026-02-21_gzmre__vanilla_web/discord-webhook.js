import EventBus from './event-bus.js';

class DiscordWebhook {
    constructor() {
        this.webhookUrl = import.meta.env.VITE_DISCORD_WEBHOOK_URL;
        this.enabled =