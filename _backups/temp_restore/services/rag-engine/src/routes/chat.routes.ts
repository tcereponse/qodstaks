/**
 * Routes API pour Chat RAG
 */

import { Router } from 'express';
import { resolveTenant } from '../middleware/tenant';
import { asyncHandler } from '../middleware/errorHandler';
import { getArtisanClient } from '../config/supabase';
import { searchSimilarChunks } from '../services/rag/search.service';
import { hybridReranking } from '../services/rag/reranking.service';
import { generateRagResponse } from '../services/llm/gemini.service';
import { logger } from '../utils/logger';
import { calculateCost } from '../config/gemini';

const router = Router();

/**
 * POST /api/chat/ask-rag
 * Question RAG avec contexte
 */
router.post(
    '/ask-rag',
    resolveTenant,
    asyncHandler(async (req, res) => {
        const { message, history = [], maxChunks = 5 } = req.body;
        const tenantId = req.tenantId!;

        if (!message) {
            res.status(400).json({ error: 'Message required' });
            return;
        }

        logger.info('RAG chat request', { tenantId, message: message.substring(0, 50) });

        const artisanClient = await getArtisanClient(tenantId);
        if (!artisanClient) {
            res.status(404).json({ error: 'Artisan database not found' });
            return;
        }

        const startTime = Date.now();

        try {
            // 1. Recherche vectorielle
            const rawChunks = await searchSimilarChunks(
                artisanClient,
                tenantId,
                message,
                { maxChunks: 20 }
            );

            // 2. Reranking hybride
            const rerankedChunks = await hybridReranking(
                message,
                rawChunks,
                maxChunks
            );

            // 3. Génération réponse LLM
            const { response, tokensPrompt, tokensCompletion } =
                await generateRagResponse(message, rerankedChunks, history);

            const duration = Date.now() - startTime;

            // 4. Calculer le coût
            const cost = calculateCost(
                'gemini-2.0-flash-exp',
                tokensPrompt,
                tokensCompletion
            );

            // 5. Log usage
            await artisanClient.from('usage_logs').insert({
                tenant_id: tenantId,
                endpoint: '/api/chat/ask-rag',
                nb_chunks_raw: rawChunks.length,
                nb_chunks_reranked: rerankedChunks.length,
                tokens_prompt: tokensPrompt,
                tokens_completion: tokensCompletion,
                cost_estimated: cost,
                duration_ms: duration,
                success: true,
            });

            // 6. Formater la réponse
            res.json({
                response,
                chunks: rerankedChunks.map(c => ({
                    text: c.text.substring(0, 200) + '...',
                    source: c.source,
                    score: Math.round(c.similarity * 100) / 100,
                })),
                sources: Array.from(
                    new Set(rerankedChunks.map(c => c.source.name))
                ).slice(0, 5),
                usage: {
                    tokensPrompt,
                    tokensCompletion,
                    cost,
                },
            });
        } catch (error: any) {
            const duration = Date.now() - startTime;

            // Log erreur
            await artisanClient.from('usage_logs').insert({
                tenant_id: tenantId,
                endpoint: '/api/chat/ask-rag',
                duration_ms: duration,
                success: false,
                error_message: error.message,
            });

            throw error;
        }
    })
);

export default router;
