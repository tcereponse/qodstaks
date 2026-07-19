import { Context, Next } from 'hono';

export class RateLimiter {
  static middleware() {
    // Simple in-memory rate limiter for development
    // In production, use Redis via @luxe-store/transmission-network
    const requests = new Map<string, { count: number; resetTime: number }>();
    const WINDOW_MS = parseInt(process.env.API_RATE_LIMIT_WINDOW_MS || '900000'); // 15 min
    const MAX_REQUESTS = parseInt(process.env.API_RATE_LIMIT_MAX_REQUESTS || '100');

    return async (c: Context, next: Next) => {
      const ip = c.req.header('x-forwarded-for') || 'unknown';
      const now = Date.now();
      
      let record = requests.get(ip);
      
      if (!record || now > record.resetTime) {
        record = { count: 0, resetTime: now + WINDOW_MS };
        requests.set(ip, record);
      }

      record.count++;

      if (record.count > MAX_REQUESTS) {
        return c.json({ 
          error: 'Rate limit exceeded', 
          reset: new Date(record.resetTime).toISOString() 
        }, 429);
      }

      c.header('X-RateLimit-Limit', MAX_REQUESTS.toString());
      c.header('X-RateLimit-Remaining', (MAX_REQUESTS - record.count).toString());
      c.header('X-RateLimit-Reset', record.resetTime.toString());

      await next();
    };
  }
}
