/**
 * Routes API pour RAG
 */

import { Router } from 'express';
import { resolveTenant } from '../middleware/tenant';
import { asyncHandler } from '../middleware/errorHandler';
import { getArtisanClient } from '../config/supabase';
import { importArticles } from '../services/rag/ingestion.service';
import { logger } from '../utils/logger';

const router = Router();

/**
 * POST /api/rag/import/articles
 * Importe des articles et crée les chunks RAG
 */
router.post(
    '/import/articles',
    resolveTenant,
    asyncHandler(async (req, res) => {
        const { articles } = req.body;
        const tenantId = req.tenantId!;

        if (!articles || !Array.isArray(articles)) {
            res.status(400).json({
                error: 'Invalid request: articles array required',
            });
            return;
        }

        logger.info(`Import articles request`, {
            tenantId,
            count: articles.length,
        });

        const artisanClient = await getArtisanClient(tenantId);
        if (!artisanClient) {
            res.status(404).json({ error: 'Artisan database not found' });
            return;
        }

        const result = await importArticles(artisanClient, tenantId, articles);

        res.json(result);
    })
);

/**
 * POST /api/rag/reindex
 * Relance l'ingestion complète
 */
router.post(
    '/reindex',
    resolveTenant,
    asyncHandler(async (req, res) => {
        const { sources = ['articles'] } = req.body;
        const tenantId = req.tenantId!;

        logger.info('Reindex request', { tenantId, sources });

        // TODO: Implémenter reindexation complète
        res.json({
            status: 'started',
            message: 'Reindexing started (not fully implemented yet)',
            sources,
        });
    })
);

/**
 * GET /api/rag/status/:tenantId
 * Statut de l'ingestion
 */
router.get(
    '/status',
    resolveTenant,
    asyncHandler(async (req, res) => {
        const tenantId = req.tenantId!;

        const artisanClient = await getArtisanClient(tenantId);
        if (!artisanClient) {
            res.status(404).json({ error: 'Artisan database not found' });
            return;
        }

        // Récupérer les derniers logs
        const { data: logs } = await artisanClient
            .from('ingestion_logs')
            .select('*')
            .eq('tenant_id', tenantId)
            .order('created_at', { ascending: false })
            .limit(10);

        // Stats articles indexés
        const { data: articlesStats } = await artisanClient
            .from('articles')
            .select('is_indexed')
            .eq('tenant_id', tenantId);

        const articlesIndexed =
            articlesStats?.filter(a => a.is_indexed).length || 0;
        const totalArticles = articlesStats?.length || 0;

        // Stats chunks
        const { count: totalChunks } = await artisanClient
            .from('rag_chunks')
            .select('*', { count: 'exact', head: true })
            .eq('tenant_id', tenantId);

        res.json({
            status: 'idle',
            progress: {
                articlesIndexed,
                totalArticles,
                totalChunks: totalChunks || 0,
            },
            recentLogs: logs || [],
        });
    })
);

export default router;
