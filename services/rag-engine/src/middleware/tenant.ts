/**
 * Middleware de résolution du tenant
 */

import { Request, Response, NextFunction } from 'express';
import { getTenantConfig, TenantConfig } from '../config/supabase';
import { logger } from '../utils/logger';

/**
 * Extension de la Request Express
 */
declare global {
    namespace Express {
        interface Request {
            tenant?: TenantConfig;
            tenantId?: string;
        }
    }
}

/**
 * Middleware pour extraire et valider le tenant ID
 */
export async function resolveTenant(
    req: Request,
    res: Response,
    next: NextFunction
): Promise<void> {
    try {
        // Extraire tenant ID depuis header ou body
        const tenantId =
            req.headers['x-tenant-id'] as string ||
            req.body?.tenantId ||
            req.query?.tenantId as string;

        if (!tenantId) {
            res.status(400).json({
                error: 'Tenant ID is required (header: x-tenant-id, body: tenantId, or query: tenantId)',
            });
            return;
        }

        // Récupérer config tenant
        const tenant = await getTenantConfig(tenantId);

        if (!tenant) {
            logger.warn(`Tenant not found: ${tenantId}`);
            res.status(404).json({
                error: `Tenant ${tenantId} not found`,
            });
            return;
        }

        // Attacher tenant à la requête
        req.tenant = tenant;
        req.tenantId = tenantId;

        logger.info(`Tenant resolved: ${tenant.name} (${tenantId})`);
        next();
    } catch (error) {
        logger.error('Tenant resolution failed', error);
        res.status(500).json({
            error: 'Failed to resolve tenant',
        });
    }
}
