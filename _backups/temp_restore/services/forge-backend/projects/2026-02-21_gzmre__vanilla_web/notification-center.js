import EventBus from './event-bus.js';

class NotificationCenter extends HTMLElement {
    constructor() {
        super();
        this.notifications = [];
        this.maxNotifications = 3;
        this.attachShadow({ mode: 'open' });
    }

    connectedCallback() {
        this.render();
        this.setupEventListeners();
    }

    render() {
        this.shadowRoot.innerHTML = `
            <style>
                :host {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    z-index: 9999;
                    display: flex;
                    flex-direction: column;
                    gap: 10px;
                }
                .notification {
                    padding: 12px 16px;
                    border-radius: 8px;
                    background: var(--bg-primary);
                    border: 1px solid var(--border);
                    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
                    min-width: 300px;
                    max-width: 400px;
                    animation: slideIn 0.3s ease;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                }
                .notification.success { border-left: 4px solid #10b981; }
                .notification.error { border-left: 4px solid #ef4444; }
                .notification.info { border-left: 4px solid #3b82f6; }
                .notification.warning { border-left: 4px solid #f59e0b; }
                .close-btn {
                    background: none;
                    border: none;
                    color: var(--text-secondary);
                    cursor: pointer;
                    padding: 4px;
                    margin-left: 8px;
                }
                @keyframes slideIn {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
            </style>
            <div id="notifications-container"></div>
        `;
        this.container = this.shadowRoot.getElementById('notifications-container');
    }

    setupEventListeners() {
        EventBus.on('notification', (data) => this.addNotification(data));
    }

    addNotification({ type = 'info', message, duration = 5000 }) {
        const id = Date.now().toString();
        const notification = { id, type, message, duration };
        
        this.notifications.unshift(notification);
        if (this.notifications.length > this.maxNotifications) {
            this.notifications.pop();
        }
        
        this.renderNotifications();
        
        // Auto-remove
        if (duration > 0) {
            setTimeout(() => this.removeNotification(id), duration);
        }
    }

    renderNotifications() {
        this.container.innerHTML = this.notifications.map(notif => `
            <div class="notification ${notif.type}">
                <span>${notif.message}</span>
                <button class="close-btn" data-id="${notif.id}">×</button>
            </div>
        `).join('');
        
        // Add click listeners to close buttons
        this.container.querySelectorAll('.close-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                this.removeNotification(id);
            });
        });
    }

    removeNotification(id) {
        this.notifications = this.notifications.filter(n => n.id !== id);
        this.renderNotifications();
    }
}

// Define the custom element
customElements.define('notification-center', NotificationCenter);
export default NotificationCenter;