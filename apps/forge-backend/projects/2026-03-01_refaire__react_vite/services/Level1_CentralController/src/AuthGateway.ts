import { Context, Next } from 'hono';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

export const AuthSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  role: z.enum(['user', 'admin', 'merchant']),
  tenantId: z.string().optional(),
});

export type AuthPayload = z.infer<typeof AuthSchema>;

export class AuthGateway {
  static middleware() {
    return async (c: Context, next: Next) => {
      const authHeader = c.req.header('Authorization');
      
      if (!authHeader?.startsWith('Bearer ')) {
        // Public routes will be handled by APIGateway
        await next();
        return;
      }

      const token = authHeader.substring(7);
      
      try {
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('JWT_SECRET not configured');
        
        const decoded = jwt.verify(token, secret) as AuthPayload;
        const validated = AuthSchema.parse(decoded);
        
        c.set('user', validated);
      } catch (error) {
        return c.json({ error: 'Invalid or expired token' }, 401);
      }

      await next();
    };
  }

  static generateToken(payload: AuthPayload): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET not configured');
    
    return jwt.sign(payload, secret, { expiresIn: '7d' });
  }
}
