import { DailyBudget } from './daily-budget';
import { RateLimiter } from './rate-limiter';

const envInt = (name: string, fallback: number): number => {
  const raw = String(process.env[name] ?? '').trim();
  if (!raw) return fallback;
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : fallback;
};

export const rateLimiter = new RateLimiter({
  maxRequests: envInt('RATE_LIMIT_MAX_REQUESTS', 30),
  windowMs: envInt('RATE_LIMIT_WINDOW_MS', 60_000),
});

export const aiDailyBudget = new DailyBudget({
  maxCallsPerDay: envInt('COST_GUARD_MAX_DAILY_CALLS', 500),
  maxInputCharsPerDay: envInt('COST_GUARD_MAX_DAILY_INPUT_CHARS', 1_000_000),
});
