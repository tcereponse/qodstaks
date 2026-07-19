export type BudgetResult = {
  allowed: boolean;
  remainingCalls: number;
  remainingInputChars: number;
  resetAtIso: string;
};

type Usage = {
  calls: number;
  inputChars: number;
};

const isoDateKeyUtc = (now: Date) => now.toISOString().slice(0, 10); // YYYY-MM-DD

const nextUtcMidnight = (now: Date) => {
  const d = new Date(now);
  d.setUTCHours(24, 0, 0, 0);
  return d;
};

export class DailyBudget {
  private readonly maxCallsPerDay: number;
  private readonly maxInputCharsPerDay: number;
  private readonly usage = new Map<string, Usage>();

  constructor(opts: { maxCallsPerDay: number; maxInputCharsPerDay: number }) {
    if (!Number.isFinite(opts.maxCallsPerDay) || opts.maxCallsPerDay <= 0) {
      throw new Error('DailyBudget: maxCallsPerDay must be > 0');
    }
    if (!Number.isFinite(opts.maxInputCharsPerDay) || opts.maxInputCharsPerDay <= 0) {
      throw new Error('DailyBudget: maxInputCharsPerDay must be > 0');
    }
    this.maxCallsPerDay = opts.maxCallsPerDay;
    this.maxInputCharsPerDay = opts.maxInputCharsPerDay;
  }

  /**
   * Attempts to consume budget for an AI call.
   * This is intentionally simple: 1 call + input character accounting.
   */
  consume(key: string, inputText: string, now: Date = new Date()): BudgetResult {
    const safeKey = String(key || 'anonymous');
    const dateKey = isoDateKeyUtc(now);
    const mapKey = `${dateKey}:${safeKey}`;

    const inputChars = Math.max(0, String(inputText ?? '').length);

    const current = this.usage.get(mapKey) ?? { calls: 0, inputChars: 0 };

    const nextCalls = current.calls + 1;
    const nextInputChars = current.inputChars + inputChars;

    const allowed = nextCalls <= this.maxCallsPerDay && nextInputChars <= this.maxInputCharsPerDay;

    const resetAt = nextUtcMidnight(now).toISOString();

    if (!allowed) {
      return {
        allowed: false,
        remainingCalls: Math.max(0, this.maxCallsPerDay - current.calls),
        remainingInputChars: Math.max(0, this.maxInputCharsPerDay - current.inputChars),
        resetAtIso: resetAt,
      };
    }

    this.usage.set(mapKey, { calls: nextCalls, inputChars: nextInputChars });

    // Opportunistic cleanup: keep only ~2 days.
    if (this.usage.size > 100_000 && Math.random() < 0.01) {
      this.cleanup(now);
    }

    return {
      allowed: true,
      remainingCalls: Math.max(0, this.maxCallsPerDay - nextCalls),
      remainingInputChars: Math.max(0, this.maxInputCharsPerDay - nextInputChars),
      resetAtIso: resetAt,
    };
  }

  private cleanup(now: Date): void {
    const today = isoDateKeyUtc(now);
    const yesterday = isoDateKeyUtc(new Date(now.getTime() - 24 * 60 * 60 * 1000));

    for (const key of this.usage.keys()) {
      if (!(key.startsWith(`${today}:`) || key.startsWith(`${yesterday}:`))) {
        this.usage.delete(key);
      }
    }
  }
}
