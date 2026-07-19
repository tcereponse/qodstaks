import { io, Socket } from 'socket.io-client';
import pako from 'pako';

/**
 * TigerClient - Communication Layer for QOD V5
 */

// ==================== TYPES ====================

export interface Session {
  id: string;
  token: string;
  socketId?: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface Message {
  id: string;
  content: string;
  role: 'user' | 'assistant' | 'system';
  model?: string;
  sessionId: string;
  createdAt: Date;
  audio?: string;
  latency?: number; // V5 metadata
}

// ... (Project, Skill, LogEntry restent identiques)
export interface Project {
  id: string;
  name: string;
  description?: string;
  path: string;
  status: 'active' | 'archived' | 'deleted' | 'building';
  stack?: string;
  database?: string;
  metadata?: Record<string, any>;
  lastModified: Date;
}

export interface Skill {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  active?: boolean;
  config?: Record<string, any>;
}

export interface LogEntry {
  timestamp: Date;
  level: 'INFO' | 'WARN' | 'ERROR' | 'DEBUG';
  message: string;
  source?: string;
}

export type WebSocketEvent =
  | 'chat:request'
  | 'chat:response'
  | 'chat:message'
  | 'chat:history'
  | 'logs'
  | 'command'
  | 'system:status'
  | 'project:list'
  | 'skill:execute'
  | 'v5:batch'; // Nouveau canal optimisé

export interface ChatMessagePayload {
  message: string;
  model: string;
  sessionId?: string;
}

export interface TigerClientOptions {
  url: string;
  token?: string;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onMessage?: (data: any) => void;
  onLogs?: (data: any) => void;
}

// --- V5 : Smart Batcher ---
class SmartBatcher {
  private queue: any[] = [];
  private timer: NodeJS.Timeout | null = null;
  private maxBatchSize = 10;
  private flushInterval = 1000; // 1s

  constructor(private onFlush: (batch: any[]) => void) { }

  add(item: any) {
    this.queue.push(item);
    if (this.queue.length >= this.maxBatchSize) {
      this.flush();
    } else if (!this.timer) {
      this.timer = setTimeout(() => this.flush(), this.flushInterval);
    }
  }

  flush() {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.queue.length > 0) {
      this.onFlush([...this.queue]);
      this.queue = [];
    }
  }
}

export class TigerClient {
  private socket: Socket;
  private options: TigerClientOptions;
  private logBatcher: SmartBatcher;

  constructor(options: TigerClientOptions) {
    this.options = options;
    console.log("🐯 [TigerClient] V5 Initializing connection to:", options.url);

    this.socket = io(options.url, {
      transports: ['websocket'],
      auth: options.token ? { token: options.token } : undefined
    });

    this.logBatcher = new SmartBatcher((batch) => {
      this.emitOptimized('logs', batch);
    });

    this.setupListeners();
  }

  private setupListeners() {
    this.socket.on('connect', () => {
      console.log("🐯 [TigerClient] V5 Connected");
      this.options.onConnect?.();
    });

    this.socket.on('chat:response', (data: any) => {
      const decoded = this.decode(data);
      this.options.onMessage?.(decoded);
    });

    this.socket.on('v5:batch', (data: any) => {
      const decoded = this.decode(data);
      if (Array.isArray(decoded)) {
        decoded.forEach(item => {
          if (item.event === 'logs') this.options.onLogs?.(item.data);
        });
      }
    });

    this.socket.on('logs', (data: any) => {
      this.options.onLogs?.(this.decode(data));
    });
  }

  // --- V5 : Adaptive Compression & Encoding ---
  private encode(data: any): any {
    const str = JSON.stringify(data);
    if (str.length > 1024) { // Compresse si > 1KB
      console.log(`📦 [TigerClient] V5: Compressing large payload (${str.length} bytes)`);
      return { _c: true, data: pako.deflate(str) };
    }
    return data;
  }

  private decode(data: any): any {
    if (data && data._c) {
      console.log(`📦 [TigerClient] V5: Decompressing payload`);
      return JSON.parse(pako.inflate(data.data, { to: 'string' }));
    }
    return data;
  }

  private emitOptimized(event: string, data: any) {
    this.socket.emit(event, this.encode(data));
  }

  // --- Actions ---

  sendChatRequest(message: string, model: string = 'auto') {
    this.emitOptimized('chat:request', { message, model });
  }

  sendCommand(cmd: string, args: any = {}) {
    this.emitOptimized('command', { cmd, ...args });
  }

  requestProjectList() {
    this.emitOptimized('project:list', {});
  }

  on(event: WebSocketEvent, callback: (data: any) => void) {
    this.socket.on(event, (data) => callback(this.decode(data)));
    return () => this.socket.off(event);
  }

  disconnect() {
    this.logBatcher.flush();
    this.socket.disconnect();
  }
}

export default TigerClient;