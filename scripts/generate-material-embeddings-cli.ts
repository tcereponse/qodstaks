import { generateEmbeddingsBatch } from '../backend/src/services/rag/embedding.service';
import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, '../backend/.env') });

interface Article {
    code: string;
    label: string;
    description: string;
    unit: string;
    unitPrice: number;
    family: string;
    category: string;
    subCategory: string;
    tags: string[];
    metadata: {
        hierarchy: string[];
        originalId: string;
    };
    embedding?: number[]; // Optional field for the generated embedding
}

async function generateMaterialEmbeddings() {
    const articlesPath = path.join(__dirname, '../articles_import.json');
    const outputPath = path.join(__dirname, '../articles_with_embeddings.json');

    try {
        const articlesData = JSON.parse(fs.readFileSync(articlesPath, 'utf-8'));
        const articles: Article[] = articlesData.articles;

        if (!articles || articles.length === 0) {
            console.log('No articles found in articles_import.json.');
            return;
        }

        console.log(`Generating embeddings for ${articles.length} articles...`);

        const textsToEmbed = articles.map(article => `${article.label}. ${article.description}`);
        const embeddings = await generateEmbeddingsBatch(textsToEmbed);

        const articlesWithEmbeddings = articles.map((article, index) => ({
            ...article,
            embedding: embeddings[index],
        }));

        fs.writeFileSync(outputPath, JSON.stringify({ articles: articlesWithEmbeddings }, null, 2), 'utf-8');
        console.log(`Embeddings generated and saved to ${outputPath}`);
    } catch (error) {
        console.error('Error generating material embeddings:', error);
    }
}

generateMaterialEmbeddings();
