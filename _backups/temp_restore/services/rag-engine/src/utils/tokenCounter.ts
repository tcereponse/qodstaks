/**
 * Utilitaires de comptage de tokens
 */

/**
 * Estimation simple du nombre de tokens
 * Formule approximative : 1 token ≈ 4 caractères pour le français
 */
export function estimateTokens(text: string): number {
    if (!text) return 0;

    // Approximation : 1 token = 4 chars en moyenne
    const chars = text.length;
    const tokens = Math.ceil(chars / 4);

    return tokens;
}

/**
 * Compte les tokens pour un tableau de textes
 */
export function estimateTokensArray(texts: string[]): number {
    return texts.reduce((sum, text) => sum + estimateTokens(text), 0);
}

/**
 * Vérifie si un contexte dépasse la limite
 */
export function exceedsTokenLimit(text: string, limit: number): boolean {
    return estimateTokens(text) > limit;
}

/**
 * Tronque un texte pour respecter une limite de tokens
 */
export function truncateToTokenLimit(text: string, limit: number): string {
    const tokens = estimateTokens(text);

    if (tokens <= limit) {
        return text;
    }

    // Approximation : garder ~limit * 4 caractères
    const maxChars = limit * 4;
    return text.substring(0, maxChars) + '...';
}
