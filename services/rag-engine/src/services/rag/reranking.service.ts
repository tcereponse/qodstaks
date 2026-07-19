/**
 * Service de reranking hybride (cosine + BM25)
 */

import { RagChunk } from './search.service';
import { logger } from '../../utils/logger';
import { estimateTokens } from '../../utils/tokenCounter';

/**
 * Tokenize simplement un texte
 */
function tokenize(text: string): string[] {
    return text
        .toLowerCase()
        .replace(/[^\wéèêëàâäôöùûüçñ\s]/g, ' ')
        .split(/\s+/)
        .filter(t => t.length > 2);
}

/**
 * Calcule le score BM25 pour un document
 */
function calculateBM25(
    queryTerms: string[],
    docTerms: string[],
    avgDocLength: number,
    k1: number = 1.5,
    b: number = 0.75
): number {
    let score = 0;

    for (const term of queryTerms) {
        const tf = docTerms.filter(t => t === term).length;
        if (tf === 0) continue;

        const docLength = docTerms.length;
        const normDocLength = 1 - b + b * (docLength / avgDocLength);

        score += (tf * (k1 + 1)) / (tf + k1 * normDocLength);
    }

    return score;
}

/**
 * Reranking hybride des chunks
 */
export async function hybridReranking(
    query: string,
    chunks: RagChunk[],
    targetCount: number = 5,
    maxTokens: number = 1500
): Promise<RagChunk[]> {
    if (chunks.length === 0) {
        return [];
    }

    logger.info('Starting hybrid reranking', {
        initialChunks: chunks.length,
        targetCount,
    });

    // 1. Tokenize query
    const queryTerms = tokenize(query);

    // 2. Tokenize documents et calculer longueur moyenne
    const docTermsArray = chunks.map(c => tokenize(c.text));
    const avgDocLength =
        docTermsArray.reduce((sum, terms) => sum + terms.length, 0) /
        docTermsArray.length;

    // 3. Calculer scores BM25
    const bm25Scores = docTermsArray.map(docTerms =>
        calculateBM25(queryTerms, docTerms, avgDocLength)
    );

    // 4. Normaliser les scores (0-1)
    const maxBM25 = Math.max(...bm25Scores, 1);
    const maxCosine = Math.max(...chunks.map(c => c.similarity), 1);

    // 5. Score hybride pondéré
    const reranked = chunks
        .map((chunk, i) => ({
            ...chunk,
            bm25Score: bm25Scores[i] / maxBM25,
            cosineScore: chunk.similarity / maxCosine,
            finalScore:
                0.7 * (chunk.similarity / maxCosine) +
                0.3 * (bm25Scores[i] / maxBM25),
        }))
        .sort((a, b) => b.finalScore - a.finalScore);

    // 6. Sélection avec limite de tokens
    const selected: RagChunk[] = [];
    let totalTokens = 0;

    for (const chunk of reranked) {
        const chunkTokens = estimateTokens(chunk.text);

        if (
            totalTokens + chunkTokens <= maxTokens &&
            selected.length < targetCount
        ) {
            selected.push(chunk);
            totalTokens += chunkTokens;
        }
    }

    logger.info('Reranking completed', {
        selected: selected.length,
        totalTokens,
    });

    return selected;
}
