
import jwt from 'jsonwebtoken';
import * as dotenv from 'dotenv';

dotenv.config();

export class AuthService {
    private static get secret(): string {
        const secret = String(process.env.JWT_SECRET || '').trim();
        if (!secret) {
            throw new Error('JWT_SECRET is not configured (refusing insecure fallback)');
        }
        if (secret.length < 32) {
            throw new Error('JWT_SECRET is too short; use at least 32 characters');
        }
        return secret;
    }

    static assertConfigured(): void {
        void this.secret;
    }

    /**
     * Génère un token JWT pour une session.
     */
    static generateToken(payload: any): string {
        return jwt.sign(payload, this.secret, { expiresIn: '7d' });
    }

    /**
     * Vérifie un token JWT.
     */
    static verifyToken(token: string): any {
        try {
            return jwt.verify(token, this.secret);
        } catch (error) {
            return null;
        }
    }
}
