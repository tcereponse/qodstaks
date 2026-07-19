/**
 * Service de génération d'embeddings avec Gemini
 */

import { genAI, MODELS } from '../../config/gemini';
import { logger } from '../../utils/logger';

/**
 * Génère un embedding pour un texte unique
 */
export async function generateEmbedding(text: string): Promise<number[]> {
    try {
        const model = genAI.getGenerativeModel({ model: MODELS.EMBEDDINGS });
        const result = await model.embedContent(text);
        return result.embedding.values;
    } catch (error: any) {
        logger.error('Failed to generate embedding', { error: error.message });
        throw new Error(`Embedding generation failed: ${error.message}`);
    }
}

/**
 * Génère des embeddings en batch (optimisé)
 */
export async function generateEmbeddingsBatch(
    texts: string[],
    batchSize: number = 100
): Promise<number[][]> {
    const allEmbeddings: number[][] = [];

    // Découper en batches
    for (let i = 0; i < texts.length; i += batchSize) {
        const batch = texts.slice(i, i + batchSize);

        logger.info(`Processing embedding batch ${i / batchSize + 1}`, {
            size: batch.length,
            progress: `${Math.min(i + batchSize, texts.length)}/${texts.length}`,
        });

        try {
            // Générer embeddings en parallèle dans le batch
            const batchEmbeddings = await Promise.all(
                batch.map(text => generateEmbedding(text))
            );

            allEmbeddings.push(...batchEmbeddings);

            // Rate limiting : pause de 100ms entre les batches
            if (i + batchSize < texts.length) {
                await sleep(100);
            }
        } catch (error: any) {
            logger.error(`Batch embedding failed at index ${i}`, {
                error: error.message,
            });
            throw error;
        }
    }

    logger.info('All embeddings generated', { total: allEmbeddings.length });

    return allEmbeddings;
}

/**
 * Utilitaire sleep
 */
function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}
