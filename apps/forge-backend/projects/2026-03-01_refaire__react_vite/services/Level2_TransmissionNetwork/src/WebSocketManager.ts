import { Server } from 'socket.io';
import { createServer } from 'http';
import { EventBus } from './EventBus.js';

export class WebSocketManager {
  private static io: Server;
  private static httpServer: ReturnType<typeof createServer>;

  static async initialize(port?: number) {
    const wsPort = port || parseInt(process.env.WEBSOCKET_PORT || '3001');
    this.httpServer = createServer();
    this.io = new Server(this.httpServer, {
