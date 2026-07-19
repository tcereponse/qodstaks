/**
 * Middleware de gestion des erreurs
 */

import { Request, Response, NextFunction } from 'express';
import { logger } from '../utils/logger';

export interface AppError extends Error {
    status?: number;
    isOperational?: boolean;
}

/**
 * Gestionnaire d'erreurs global
 */
export function errorHandler(
    err: AppError,
    req: Request,
    res: Response,
    _next: NextFunction
): void {
    const status = err.status || 500;
    const message = err.message || 'Internal Server Error';

    // Log l'erreur
    logger.error(`${status} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    logger.error(err.stack || '');

    // Réponse au client
    res.status(status).json({
        error: {
            status,
            message,
            ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
        },
    });
}

/**
 * Gestionnaire pour routes non trouvées
 */
export function notFoundHandler(req: Request, res: Response): void {
    res.status(404).json({
        error: {
            status: 404,
            message: `Route ${req.originalUrl} not found`,
        },
    });
}

/**
 * Wrapper pour fonctions async dans Express
 */
export function asyncHandler(
    fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
