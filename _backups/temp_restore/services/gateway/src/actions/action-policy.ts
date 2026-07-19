export type ActionKind =
  | 'open_url'
  | 'youtube_search'
  | 'close_url'
  | 'open_ide'
  | 'open_app'
  | 'write_file';

export type ActionContext = {
  channel: 'http' | 'socket' | 'whatsapp';
  role: string | undefined;
  requesterKey: string;
};

const envBool = (name: string, fallback: boolean): boolean => {
  const raw = String(process.env[name] ?? '').trim().toLowerCase();
  if (!raw) return fallback;
  return raw === '1' || raw === 'true' || raw === 'yes' || raw === 'on';
};

export const isAdminRole = (role: string | undefined): boolean => String(role || '').toLowerCase() === 'admin';

export function canExecuteAction(kind: ActionKind, ctx: ActionContext): { allowed: boolean; reason?: string } {
  // Default policy: actions are privileged; require admin.
  if (!isAdminRole(ctx.role)) {
    return { allowed: false, reason: 'Action blocked (admin required)' };
  }

  // Allow fine-grained kill switches.
  const enabled = envBool('ACTIONS_ENABLED', true);
  if (!enabled) return { allowed: false, reason: 'Actions disabled by config' };

  if (kind === 'write_file' && !envBool('ACTIONS_WRITE_FILE_ENABLED', false)) {
    return { allowed: false, reason: 'WRITE_FILE disabled by config' };
  }
  if (kind === 'open_ide' && !envBool('ACTIONS_OPEN_IDE_ENABLED', false)) {
    return { allowed: false, reason: 'OPEN_IDE disabled by config' };
  }
  if (kind === 'open_app' && !envBool('ACTIONS_OPEN_APP_ENABLED', false)) {
    return { allowed: false, reason: 'OPEN_APP disabled by config' };
  }
  if (kind === 'close_url' && !envBool('ACTIONS_CLOSE_URL_ENABLED', false)) {
    return { allowed: false, reason: 'CLOSE_URL disabled by config' };
  }
  if ((kind === 'open_url' || kind === 'youtube_search') && !envBool('ACTIONS_OPEN_URL_ENABLED', true)) {
    return { allowed: false, reason: 'OPEN_URL disabled by config' };
  }

  // WhatsApp is always treated as untrusted for host actions.
  if (ctx.channel === 'whatsapp') {
    return { allowed: false, reason: 'Actions blocked on WhatsApp channel' };
  }

  return { allowed: true };
}

export function sanitizeClosePattern(input: string): string {
  const raw = String(input || '').trim();
  // Allow only a conservative set of characters to reduce command injection.
  return raw.replace(/[^a-zA-Z0-9 _\-\.]/g, '').slice(0, 64);
}

export function parseAndValidateUrl(rawUrl: string): string | null {
  try {
    const u = new URL(String(rawUrl || '').trim());
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    return u.toString();
  } catch {
    return null;
  }
}
