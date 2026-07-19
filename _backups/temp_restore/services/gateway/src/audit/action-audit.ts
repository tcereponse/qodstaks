import crypto from 'crypto';
import type { ActionKind } from '../actions/action-policy';

export type ActionAuditEntry = {
  ts: string;
  channel: 'http' | 'socket' | 'whatsapp';
  kind: ActionKind | 'skill_execute' | 'socket_command';
  allowed: boolean;
  reason?: string;

  role?: string;
  requesterKeyHash: string;

  payload?: Record<string, unknown>;
  apiKeyRefs?: Record<string, string>;
};

const hash = (value: string): string =>
  crypto.createHash('sha256').update(String(value || '')).digest('hex');

export const hashRequesterKey = (requesterKey: string): string => hash(requesterKey).slice(0, 16);

const apiKeyRef = (value: string | undefined): string => {
  const v = String(value || '').trim();
  if (!v) return 'missing';
  return hash(v).slice(0, 12);
};

const getApiKeyRefs = (): Record<string, string> => ({
  deepseek: apiKeyRef(process.env.DEEPSEEK_API_KEY),
  gemini: apiKeyRef(process.env.GEMINI_API_KEY || process.env.EXPO_PUBLIC_GEMINI_API_KEY),
});

export class ActionAuditLog {
  private readonly maxEntries: number;
  private readonly entries: ActionAuditEntry[] = [];

  constructor(maxEntries: number = 2000) {
    this.maxEntries = Math.max(100, Math.floor(maxEntries));
  }

  add(entry: Omit<ActionAuditEntry, 'ts' | 'apiKeyRefs'> & { ts?: string; apiKeyRefs?: Record<string, string> }): void {
    const full: ActionAuditEntry = {
      ts: entry.ts ?? new Date().toISOString(),
      apiKeyRefs: entry.apiKeyRefs ?? getApiKeyRefs(),
      channel: entry.channel,
      kind: entry.kind,
      allowed: entry.allowed,
      reason: entry.reason,
      role: entry.role,
      requesterKeyHash: entry.requesterKeyHash,
      payload: entry.payload,
    };

    this.entries.push(full);
    if (this.entries.length > this.maxEntries) {
      this.entries.splice(0, this.entries.length - this.maxEntries);
    }
  }

  list(limit: number = 200): ActionAuditEntry[] {
    const n = Math.max(1, Math.min(2000, Math.floor(limit || 200)));
    return this.entries.slice(-n).reverse();
  }
}

export const actionAuditLog = new ActionAuditLog();
