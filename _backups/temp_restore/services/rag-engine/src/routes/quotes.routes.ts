/**
 * Routes API pour Génération de Devis
 */

import { Router } from 'express';
import { resolveTenant } from '../middleware/tenant';
import { asyncHandler } from '../middleware/errorHandler';
import { getArtisanClient } from '../config/supabase';
import { searchSimilarChunks } from '../services/rag/search.service';
import { hybridReranking } from '../services/rag/reranking.service';
import { generateQuote } from '../services/llm/gemini.service';
import { logger } from '../utils/logger';
// import { calculateCost } from '../config/gemini';

const router = Router();

/**
 * POST /api/quotes/generate
 * Génère un devis avec l'IA
 */
router.post(
    '/generate',
    resolveTenant,
    asyncHandler(async (req, res) => {
        const { description, margin = 20 } = req.body;
        const tenantId = req.tenantId!;

        if (!description) {
            res.status(400).json({ error: 'Description required' });
            return;
        }

        logger.info('Quote generation request', {
            tenantId,
            description: description.substring(0, 50),
        });

        const artisanClient = await getArtisanClient(tenantId);
        if (!artisanClient) {
            res.status(404).json({ error: 'Artisan database not found' });
            return;
        }

        const startTime = Date.now();

        try {
            // 1. Recherche articles pertinents
            const rawChunks = await searchSimilarChunks(
                artisanClient,
                tenantId,
                description,
                { maxChunks: 20, sourceTypes: ['article'] }
            );

            // 2. Reranking pour optimiser
            const rerankedChunks = await hybridReranking(
                description,
                rawChunks,
                10,
                2000
            );

            // 3. Récupérer le template par défaut
            const { data: template } = await artisanClient
                .from('quote_templates')
                .select('header, footer')
                .eq('tenant_id', tenantId)
                .eq('is_default', true)
                .single();

            // 4. Générer le devis avec l'IA
            const quote = await generateQuote(description, rerankedChunks, {
                templateHeader: template?.header,
                templateFooter: template?.footer,
                margin,
            });

            const duration = Date.now() - startTime;

            // 5. Sauvegarder le devis (optionnel pour MVP)
            const { data: savedQuote } = await artisanClient
                .from('quotes')
                .insert({
                    tenant_id: tenantId,
                    title: quote.title,
                    description,
                    header_text: quote.texts.header,
                    footer_text: quote.texts.footer,
                    total_ht: quote.totals.totalHT,
                    total_tva: quote.totals.totalTVA,
                    total_ttc: quote.totals.totalTTC,
                    margin_percent: margin,
                    metadata: {
                        generatedBy: 'AI',
                        articlesUsed: rerankedChunks.length,
                        duration,
                    },
                })
                .select()
                .single();

            // 6. Sauvegarder les items
            if (savedQuote) {
                const quoteItems = quote.items.map((item: any, index: number) => ({
                    quote_id: savedQuote.id,
                    section_name: item.section,
                    description: item.description,
                    quantity: item.quantity,
                    unit: item.unit,
                    unit_price: item.unitPrice,
                    tva_rate: item.tvaRate,
                    order_index: index,
                }));

                await artisanClient.from('quote_items').insert(quoteItems);
            }

            // 7. Log usage
            await artisanClient.from('usage_logs').insert({
                tenant_id: tenantId,
                endpoint: '/api/quotes/generate',
                nb_chunks_raw: rawChunks.length,
                nb_chunks_reranked: rerankedChunks.length,
                tokens_prompt: Math.ceil(description.length / 4),
                tokens_completion: Math.ceil(JSON.stringify(quote).length / 4),
                cost_estimated: 0.0, // Gratuit en exp
                duration_ms: duration,
                success: true,
            });

            logger.info('Quote generated successfully', {
                quoteId: savedQuote?.id,
                totalTTC: quote.totals.totalTTC,
                duration: `${duration}ms`,
            });

            res.json({
                success: true,
                quote: {
                    ...quote,
                    id: savedQuote?.id,
                    quoteNumber: savedQuote?.quote_number,
                },
            });
        } catch (error: any) {
            const duration = Date.now() - startTime;

            // Log erreur
            await artisanClient.from('usage_logs').insert({
                tenant_id: tenantId,
                endpoint: '/api/quotes/generate',
                duration_ms: duration,
                success: false,
                error_message: error.message,
            });

            logger.error('Quote generation failed', { error: error.message });
            throw error;
        }
    })
);

/**
 * GET /api/quotes/:id
 * Récupère un devis par ID
 */
router.get(
    '/:id',
    resolveTenant,
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const tenantId = req.tenantId!;

        const artisanClient = await getArtisanClient(tenantId);
        if (!artisanClient) {
            res.status(404).json({ error: 'Artisan database not found' });
            return;
        }

        const { data: quote } = await artisanClient
            .from('quotes')
            .select(
                `
        *,
        quote_items (*)
      `
            )
            .eq('id', id)
            .eq('tenant_id', tenantId)
            .single();

        if (!quote) {
            res.status(404).json({ error: 'Quote not found' });
            return;
        }

        res.json(quote);
    })
);

export default router;
