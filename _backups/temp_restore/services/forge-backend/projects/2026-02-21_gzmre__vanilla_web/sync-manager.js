import EventBus from './event-bus.js';
import LocalDatabase from './local-database.js';

class SyncManager {
    constructor() {
        this.isSyncing = false;
        this.pendingChanges = [];
        this.init();
    }

    init() {
        // Listen for local changes
        EventBus.on('game:add', (game) => this.queueChange('add', game));
        EventBus.on('game:update', (game) => this.queueChange('update', game));
        EventBus.on('game:delete', (id) => this.queueChange('delete', { id }));
        
        // Periodic sync
        setInterval(() => this.sync(), 5 * 60 * 1000); // Every 5 minutes
        
        // Sync on visibility change (tab becomes active)
        document.addEventListener('visibilitychange', () => {
            if (document.visibilityState === 'visible') {
                this.sync();
            }
        });
    }

    queueChange(type, data) {
        this.pendingChanges.push({ type, data, timestamp: Date.now() });
        // Auto-sync after a few changes
        if (this.pendingChanges.length >= 3) {
            this.sync();
        }
    }

    async sync() {
        if (this.isSyncing || this.pendingChanges.length === 0) return;
        
        this.isSyncing = true;
        EventBus.emit('sync:start');
        
        try {
            // In a real app, this would send to a backend API
            console.log('Syncing changes:', this.pendingChanges);
            
            // Simulate API call
            await new Promise(resolve => setTimeout(resolve, 500));
            
            // Clear pending changes on success
            this.pendingChanges = [];
            EventBus.emit('sync:complete', { success: true });
            EventBus.emit('notification', { type: 'success', message: 'Changes synced!' });
        } catch (error) {
            console.error('Sync failed:', error);
            EventBus.emit('sync:complete', { success: false, error });
            EventBus.emit('notification', { 
                type: 'error', 
                message: 'Sync failed. Changes saved locally.' 
            });
        } finally {
            this.isSyncing = false;
        }
    }

    getPendingCount() {
        return this.pendingChanges.length;
    }
}

export default SyncManager;