/**
 * Service de génération LLM avec Gemini
 */

import { genAI, MODELS, DEFAULT_GENERATION_CONFIG, QUOTE_GENERATION_CONFIG } from '../../config/gemini';
import { logger } from '../../utils/logger';
import { RagChunk } from '../rag/search.service';

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export interface GenerationResult {
    response: string;
    tokensPrompt: number;
    tokensCompletion: number;
}

/**
 * Construit le prompt système pour RAG
 */
function buildSystemPrompt(): string {
    return `Tu es un assistant spécialisé pour les artisans du bâtiment en France.
Tu aides à répondre aux questions techniques, juridiques et commerciales en te basant UNIQUEMENT sur les informations fournies dans le contexte.

Règles importantes :
- Réponds UNIQUEMENT avec les informations du contexte fourni
- Si l'information n'est pas dans le contexte, dis "Je n'ai pas cette information dans ma base de connaissances"
- Sois précis, concis et professionnel
- Utilise un français clair et accessible
- Structure ta réponse avec des listes si pertinent
- Cite les sources quand c'est utile (ex: "D'après l'article X...")`;
}

/**
 * Génère une réponse RAG avec contexte
 */
export async function generateRagResponse(
    query: string,
    chunks: RagChunk[],
    history: ChatMessage[] = []
): Promise<GenerationResult> {
    logger.info('Generating RAG response', {
        query: query.substring(0, 50),
        chunksCount: chunks.length,
    });

    try {
        const model = genAI.getGenerativeModel({
            model: MODELS.GENERATION,
            generationConfig: DEFAULT_GENERATION_CONFIG,
        });

        // Construire le contexte depuis les chunks
        const context = chunks
            .map((chunk, i) => `[Source ${i + 1}]\n${chunk.text}`)
            .join('\n\n---\n\n');

        // Construire le prompt complet
        const promptParts = [
            buildSystemPrompt(),
            '\n\n## CONTEXTE DISPONIBLE\n\n',
            context,
            '\n\n## HISTORIQUE CONVERSATION\n\n',
            ...history.map(msg => `${msg.role === 'user' ? 'Utilisateur' : 'Assistant'}: ${msg.content}`),
            '\n\n## QUESTION ACTUELLE\n\n',
            `Utilisateur: ${query}`,
            '\n\nAssistant:',
        ];

        const prompt = promptParts.join('');

        // Générer la réponse
        const result = await model.generateContent(prompt);
        const response = result.response.text();

        // Estimer les tokens (approximatif)
        const tokensPrompt = Math.ceil(prompt.length / 4);
        const tokensCompletion = Math.ceil(response.length / 4);

        logger.info('RAG response generated', {
            tokensPrompt,
            tokensCompletion,
            responseLength: response.length,
        });

        return {
            response,
            tokensPrompt,
            tokensCompletion,
        };
    } catch (error: any) {
        logger.error('RAG generation failed', { error: error.message });
        throw new Error(`Failed to generate response: ${error.message}`);
    }
}

/**
 * Génère un devis structuré avec RAG
 */
export async function generateQuote(
    description: string,
    chunks: RagChunk[],
    options: {
        templateHeader?: string;
        templateFooter?: string;
        margin?: number;
    } = {}
): Promise<any> {
    const { templateHeader, templateFooter, margin = 20 } = options;

    logger.info('Generating quote', {
        description: description.substring(0, 50),
        chunksCount: chunks.length,
    });

    try {
        const model = genAI.getGenerativeModel({
            model: MODELS.GENERATION,
            generationConfig: QUOTE_GENERATION_CONFIG,
        });

        // Construire le contexte articles
        const articlesContext = chunks
            .filter(c => c.source.type === 'article')
            .map((chunk, i) => `[Article ${i + 1}]\n${chunk.text}`)
            .join('\n\n');

        const prompt = `Tu es un assistant qui génère des devis professionnels pour artisans.

DESCRIPTION DU CHANTIER :
${description}

ARTICLES DISPONIBLES :
${articlesContext}

CONSIGNES :
1. Analyse la description et identifie les travaux nécessaires
2. Sélectionne les articles pertinents du catalogue
3. Estime les quantités réalistes
4. Applique une marge de ${margin}%
5. Génère un JSON structuré exactement comme ci-dessous

FORMAT JSON ATTENDU :
{
  "title": "Titre concis du devis",
  "items": [
    {
      "section": "Nom de la section (ex: Travaux préparatoires)",
      "description": "Description de la ligne",
      "quantity": 10.5,
      "unit": "m2",
      "unitPrice": 35.50,
      "tvaRate": 10
    }
  ]
}

RÈGLES :
- Groupe les lignes par sections logiques
- TVA : 10% pour rénovation, 20% pour neuf
- Prix HT uniquement dans le JSON
- Sois précis sur les quantités
- N'invente PAS d'articles qui ne sont pas dans le catalogue

Génère maintenant le JSON :`;

        const result = await model.generateContent(prompt);
        let responseText = result.response.text();

        // Extraire le JSON de la réponse
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (!jsonMatch) {
            throw new Error('Failed to extract valid JSON from response');
        }

        const quoteData = JSON.parse(jsonMatch[0]);

        // Calculer les totaux
        const items = quoteData.items.map((item: any) => ({
            ...item,
            totalHT: item.quantity * item.unitPrice,
            totalTVA: (item.quantity * item.unitPrice * item.tvaRate) / 100,
            totalTTC:
                item.quantity * item.unitPrice * (1 + item.tvaRate / 100),
        }));

        const totalHT = items.reduce((sum: number, item: any) => sum + item.totalHT, 0);
        const totalTVA = items.reduce((sum: number, item: any) => sum + item.totalTVA, 0);
        const totalTTC = totalHT + totalTVA;

        const quote = {
            ...quoteData,
            items,
            totals: {
                totalHT: Math.round(totalHT * 100) / 100,
                totalTVA: Math.round(totalTVA * 100) / 100,
                totalTTC: Math.round(totalTTC * 100) / 100,
            },
            texts: {
                header: templateHeader || '',
                footer: templateFooter || '',
            },
        };

        logger.info('Quote generated', {
            itemsCount: items.length,
            totalTTC: quote.totals.totalTTC,
        });

        return quote;
    } catch (error: any) {
        logger.error('Quote generation failed', { error: error.message });
        throw new Error(`Failed to generate quote: ${error.message}`);
    }
}
