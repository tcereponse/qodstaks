
import { Request, Response, NextFunction } from 'express';
import { AuthService } from '../services/auth-service';

export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
    const remoteAddress = req.socket.remoteAddress || '';
    const isLocal = remoteAddress === '127.0.0.1' || remoteAddress === '::1' || remoteAddress === '::ffff:127.0.0.1';

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        if (isLocal) {
            console.log(`[AUTH] HTTP Bypass local autorisé pour ${remoteAddress}`);
            (req as any).user = { role: 'admin', local: true };
            return next();
        }
        return res.status(401).json({ error: 'Unauthorized: Missing or invalid token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = AuthService.verifyToken(token);

    if (!decoded) {
        if (isLocal) {
            console.log(`[AUTH] HTTP Bypass local (token invalide) autorisé pour ${remoteAddress}`);
            (req as any).user = { role: 'admin', local: true };
            return next();
        }
        return res.status(401).json({ error: 'Unauthorized: Invalid token' });
    }

    (req as any).user = decoded;
    next();
};
