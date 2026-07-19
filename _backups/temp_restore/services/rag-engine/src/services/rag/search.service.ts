/**
 * Service de recherche vectorielle avec pgvector
 */

import { SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../../utils/logger';
import { generateEmbedding } from './embedding.service';

export interface RagChunk {
    id: string;
    text: string;
    similarity: number;
    source: {
        type: string;
        id: string;
        name?: string;
    };
    metadata: Record<string, any>;
}

export interface SearchOptions {
    maxChunks?: number;
    minSimilarity?: number;
    sourceTypes?: string[];
}

/**
 * Recherche vectorielle avec similitude cosinus
 */
export async function searchSimilarChunks(
    artisanClient: SupabaseClient,
    tenantId: string,
    query: string,
    options: SearchOptions = {}
): Promise<RagChunk[]> {
    const {
        maxChunks = 20,
        minSimilarity = 0.5,
        sourceTypes,
    } = options;

    logger.info('Performing vector search', { query, maxChunks, tenantId });

    try {
        // 1. Générer l'embedding de la requête
        const queryEmbedding = await generateEmbedding(query);

        // 2. Construire la requête RPC pour recherche vectorielle
        let rpcQuery = artisanClient.rpc('match_rag_chunks', {
            query_embedding: queryEmbedding,
            match_threshold: minSimilarity,
            match_count: maxChunks,
            p_tenant_id: tenantId,
        });

        // Filtrer par type de source si spécifié
        if (sourceTypes && sourceTypes.length > 0) {
            rpcQuery = rpcQuery.in('source_type', sourceTypes);
        }

        const { data, error } = await rpcQuery;

        if (error) {
            throw new Error(`Vector search failed: ${error.message}`);
        }

        logger.info('Vector search completed', {
            resultsCount: data?.length || 0,
        });

        // 3. Formater les résultats
        const chunks: RagChunk[] = (data || []).map((row: any) => ({
            id: row.id,
            text: row.text,
            similarity: row.similarity,
            source: {
                type: row.source_type,
                id: row.source_id,
                name: row.source_name,
            },
            metadata: row.metadata || {},
        }));

        return chunks;
    } catch (error: any) {
        logger.error('Vector search error', { error: error.message });
        throw error;
    }
}
