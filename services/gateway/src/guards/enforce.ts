import type { Response } from 'express';
import { aiDailyBudget, rateLimiter } from './guard-state';

export type EnforceResult =
  | { ok: true }
  | {
      ok: false;
      httpStatus: 429;
      error: string;
      retryAfterMs?: number;
      resetAtIso?: string;
    };

export function enforceChatGuards(args: {
  key: string;
  inputText: string;
  channel: 'http' | 'socket' | 'whatsapp' | 'audio';
}): EnforceResult {
  const { key, inputText, channel } = args;

  // 1) Short-term rate limit (burst control)
  const rl = rateLimiter.allow(`${channel}:${key}`, 1);
  if (!rl.allowed) {
    return {
      ok: false,
      httpStatus: 429,
      error: 'Too many requests (rate limit exceeded)',
      retryAfterMs: rl.retryAfterMs,
    };
  }

  // 2) Daily budget (cost guard)
  const budget = aiDailyBudget.consume(`${channel}:${key}`, inputText);
  if (!budget.allowed) {
    return {
      ok: false,
      httpStatus: 429,
      error: 'Daily AI budget exceeded',
      resetAtIso: budget.resetAtIso,
    };
  }

  return { ok: true };
}

export function setRateLimitHeaders(res: Response, retryAfterMs?: number, resetAtIso?: string): void {
  if (retryAfterMs && retryAfterMs > 0) {
    res.setHeader('Retry-After', String(Math.ceil(retryAfterMs / 1000)));
  }
  if (resetAtIso) {
    res.setHeader('X-Budget-Reset', resetAtIso);
  }
}
