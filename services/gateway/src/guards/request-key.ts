import crypto from 'crypto';

type MaybeJwtToken = string | undefined;

export function hashToken(token: string): string {
  const safe = String(token || '');
  return crypto.createHash('sha256').update(safe).digest('hex');
}

export function extractBearerToken(authorizationHeader: string | undefined): MaybeJwtToken {
  const h = String(authorizationHeader || '');
  if (!h.toLowerCase().startsWith('bearer ')) return undefined;
  const token = h.slice('bearer '.length).trim();
  return token || undefined;
}

export function requestKeyFromBearerToken(token: string | undefined, fallback: string): string {
  if (!token) return fallback;
  const digest = hashToken(token).slice(0, 16);
  return `jwt:${digest}`;
}
