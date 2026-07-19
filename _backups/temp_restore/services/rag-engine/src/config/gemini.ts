/**
 * Configuration et client Gemini AI
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from './env';

/**
 * Client Gemini AI
 */
export const genAI = new GoogleGenerativeAI(env.geminiApiKey);

/**
 * Modèles disponibles
 */
export const MODELS = {
    EMBEDDINGS: 'text-embedding-004',
    GENERATION: 'gemini-2.0-flash-exp',
} as const;

/**
 * Configuration par défaut pour la génération
 */
export const DEFAULT_GENERATION_CONFIG = {
    temperature: 0.7,
    topP: 0.95,
    topK: 40,
    maxOutputTokens: 1024,
};

/**
 * Configuration optimisée pour génération de devis
 */
export const QUOTE_GENERATION_CONFIG = {
    temperature: 0.3, // Plus déterministe pour les devis
    topP: 0.9,
    topK: 20,
    maxOutputTokens: 2048,
    responseMimeType: 'application/json', // Force format JSON
};

/**
 * Pricing Gemini (en USD par 1K tokens)
 * Source: https://ai.google.dev/pricing
 */
export const GEMINI_PRICING = {
    'gemini-2.0-flash-exp': {
        input: 0.0, // Gratuit pendant phase exp
        output: 0.0,
    },
    'text-embedding-004': {
        input: 0.00001,
        output: 0.0, // Pas de coût output pour embeddings
    },
} as const;

/**
 * Calcule le coût estimé d'une requête
 */
export function calculateCost(
    model: keyof typeof GEMINI_PRICING,
    inputTokens: number,
    outputTokens: number = 0
): number {
    const pricing = GEMINI_PRICING[model];
    return (
        (inputTokens / 1000) * pricing.input +
        (outputTokens / 1000) * pricing.output
    );
}
