import { WebSocketManager } from './WebSocketManager.js';
import { EventBus } from './EventBus.js';
import { NotificationHub } from './NotificationHub.js';

export class TransmissionNetwork {
  static async initialize() {
    console.log('🔌 Initializing Transmission Network...');
    
    // Initialize Redis connection for EventBus
    await EventBus.initialize();
    
    // Start WebSocket server
    await WebSocketManager.initialize();
    
    // Initialize Notification Hub
    await NotificationHub.initialize();
    
    console.log('✅ Transmission Network ready');
  }

  static async shutdown() {
    console.log('🛑 Shutting down Transmission Network...');
    await WebSocketManager.shutdown();
    await EventBus.shutdown();
    await NotificationHub.shutdown();
  }
}

// Start if run directly
if (import.meta.url === `file://${process.argv[1]}`) {
  TransmissionNetwork.initialize().catch(console.error);
}
