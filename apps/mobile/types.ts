
export enum View {
  DASHBOARD = 'DASHBOARD',
  CHAT = 'CHAT',
  PROJECTS = 'PROJECTS',
  SKILLS = 'SKILLS',
  CONFIG = 'CONFIG',
  AGENT = 'AGENT'
}

export type ConnectionType = 'ngrok' | 'wifi' | 'offline';

export interface ApiKeys {
  gemini?: string;
  deepseek?: string;
  anthropic?: string;
  openrouter?: string;
  qwen?: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: 'INFO' | 'WARN' | 'ERROR' | 'WS';
  message: string;
}

export interface SystemStats {
  cpu: number;
  ram: number;
  disk: string;
  activeSockets: number;
}

export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
  model?: string;
  isMap?: boolean;
  isCheck?: boolean;
  sources?: Array<{ title: string, uri: string }>;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  stack: string;
  status: 'active' | 'archived' | 'building';
  lastModified: string;
  database: 'SQLite' | 'PostgreSQL' | 'None';
  syncState: 'synced' | 'pending' | 'error';
  path: string;
  isOpenInIde?: 'vscode' | 'cursor' | 'antigravity' | 'none';
  isDevServerRunning?: boolean;
}

export interface Skill {
  id: string;
  name: string;
  icon: string;
  description: string;
  active: boolean;
  category: 'social' | 'tools' | 'media';
  mcpId: string;
}

export interface GatewayState {
  isConnected: boolean;
  activeModel: string;
  latency: number;
  uptime: string;
  connectionType: ConnectionType;
  pcNodeStatus: 'idle' | 'busy' | 'restarting';
  stats: SystemStats;
  apiKeys: ApiKeys;
  baseProjectPath: string;
  localIp: string;
  tunnelUrl: string;
}

export enum Modality {
  AUDIO = 'AUDIO',
  TEXT = 'TEXT',
  IMAGE = 'IMAGE'
}
