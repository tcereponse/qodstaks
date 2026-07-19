/**
 * Service d'Ingestion RAG - Articles
 * Gère l'import et l'indexation des articles dans pgvector
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../../utils/logger';
import { generateEmbeddingsBatch } from './embedding.service';

export interface Article {
    code: string;
    label: string;
    description?: string;
    unit: string;
    unitPrice: number;
    family?: string;
    tags?: string[];
    supplier?: string;
    stockQuantity?: number;
}

export interface ImportResult {
    status: 'success' | 'partial' | 'error';
    articlesCreated: number;
    articlesUpdated: number;
    chunksCreated: number;
    errors: Array<{ line: number; code: string; error: string }>;
    duration: number;
}

/**
 * Formate un article en texte structuré pour RAG
 */
function formatArticleText(article: Article): string {
    return `
Article: ${article.code} - ${article.label}
Famille: ${article.family || 'Non classé'}
Description: ${article.description || 'N/A'}
Prix unitaire: ${article.unitPrice}€ / ${article.unit}
Tags: ${article.tags?.join(', ') || 'Aucun'}
Fournisseur: ${article.supplier || 'N/A'}
Stock: ${article.stockQuantity || 0}
  `.trim();
}

/**
 * Importe des articles et crée les chunks RAG
 */
export async function importArticles(
    artisanClient: SupabaseClient,
    tenantId: string,
    articles: Article[]
): Promise<ImportResult> {
    const startTime = Date.now();
    const errors: Array<{ line: number; code: string; error: string }> = [];
    let articlesCreated = 0;

    logger.info(`Starting articles import for tenant ${tenantId}`, {
        count: articles.length,
    });

    // Créer log d'ingestion
    const { data: ingestionLog } = await artisanClient
        .from('ingestion_logs')
        .insert({
            tenant_id: tenantId,
            source_type: 'article',
            status: 'started',
            metadata: { totalArticles: articles.length },
        })
        .select()
        .single();

    try {
        // 1. Insérer/Mettre à jour les articles
        const validArticles: any[] = [];

        for (let i = 0; i < articles.length; i++) {
            const article = articles[i];

            try {
                // Validation basique
                if (!article.code || !article.label || !article.unit || article.unitPrice == null) {
                    errors.push({
                        line: i + 1,
                        code: article.code || 'UNKNOWN',
                        error: 'Champs obligatoires manquants (code, label, unit, unitPrice)',
                    });
                    continue;
                }

                validArticles.push({
                    tenant_id: tenantId,
                    code: article.code,
                    label: article.label,
                    description: article.description,
                    unit: article.unit,
                    unit_price: article.unitPrice,
                    family: article.family,
                    tags: article.tags,
                    supplier: article.supplier,
                    stock_quantity: article.stockQuantity || 0,
                });
            } catch (error: any) {
                errors.push({
                    line: i + 1,
                    code: article.code,
                    error: error.message,
                });
            }
        }

        logger.info(`Validated ${validArticles.length} articles`);

        // Upsert en batch
        const { data: upsertedArticles, error: upsertError } = await artisanClient
            .from('articles')
            .upsert(validArticles, {
                onConflict: 'tenant_id,code',
            })
            .select();

        if (upsertError) {
            throw new Error(`Failed to upsert articles: ${upsertError.message}`);
        }

        articlesCreated = upsertedArticles?.length || 0;

        logger.info(`Upserted ${articlesCreated} articles`);

        // 2. Générer les chunks RAG
        const chunks = validArticles.map((article, index) => ({
            text: formatArticleText(articles[index]),
            metadata: {
                family: article.family,
                tags: article.tags,
                unitPrice: article.unit_price,
                unit: article.unit,
            },
            articleCode: article.code,
        }));

        // 3. Générer les embeddings
        logger.info('Generating embeddings...');
        const embeddings = await generateEmbeddingsBatch(chunks.map(c => c.text));

        logger.info(`Generated ${embeddings.length} embeddings`);

        // 4. Récupérer les IDs des articles insérés
        const { data: insertedArticles } = await artisanClient
            .from('articles')
            .select('id, code')
            .eq('tenant_id', tenantId)
            .in('code', validArticles.map(a => a.code));

        const articleIdMap = new Map(
            insertedArticles?.map(a => [a.code, a.id]) || []
        );

        // 5. Supprimer les anciens chunks de ces articles
        const articleIds = Array.from(articleIdMap.values());
        if (articleIds.length > 0) {
            await artisanClient
                .from('rag_chunks')
                .delete()
                .eq('tenant_id', tenantId)
                .eq('source_type', 'article')
                .in('source_id', articleIds);

            logger.info(`Deleted old chunks for ${articleIds.length} articles`);
        }

        // 6. Créer les nouveaux chunks
        const ragChunks = chunks
            .map((chunk, index) => {
                const articleId = articleIdMap.get(chunk.articleCode);
                if (!articleId) return null;

                return {
                    tenant_id: tenantId,
                    source_type: 'article',
                    source_id: articleId,
                    chunk_index: 0,
                    text: chunk.text,
                    embedding: embeddings[index],
                    metadata: chunk.metadata,
                };
            })
            .filter(Boolean);

        const { data: insertedChunks, error: chunksError } = await artisanClient
            .from('rag_chunks')
            .insert(ragChunks)
            .select();

        if (chunksError) {
            throw new Error(`Failed to insert chunks: ${chunksError.message}`);
        }

        const chunksCreated = insertedChunks?.length || 0;

        logger.info(`Created ${chunksCreated} RAG chunks`);

        // 7. Marquer les articles comme indexés
        await artisanClient
            .from('articles')
            .update({
                is_indexed: true,
                last_indexed_at: new Date().toISOString(),
            })
            .eq('tenant_id', tenantId)
            .in('id', articleIds);

        const duration = Date.now() - startTime;

        // Mettre à jour le log d'ingestion
        if (ingestionLog) {
            await artisanClient
                .from('ingestion_logs')
                .update({
                    status: 'completed',
                    chunks_created: chunksCreated,
                    duration_ms: duration,
                    errors: errors,
                })
                .eq('id', ingestionLog.id);
        }

        logger.info('Articles import completed', {
            articlesCreated,
            chunksCreated,
            errors: errors.length,
            duration: `${duration}ms`,
        });

        return {
            status: errors.length === 0 ? 'success' : 'partial',
            articlesCreated,
            articlesUpdated: 0,
            chunksCreated,
            errors,
            duration,
        };
    } catch (error: any) {
        const duration = Date.now() - startTime;

        // Marquer comme failed
        if (ingestionLog) {
            await artisanClient
                .from('ingestion_logs')
                .update({
                    status: 'failed',
                    duration_ms: duration,
                    errors: [{ message: error.message }],
                })
                .eq('id', ingestionLog.id);
        }

        logger.error('Articles import failed', { error: error.message });

        throw error;
    }
}
