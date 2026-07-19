export const FEATURE_CATALOG = [
    {
        id: 'stripe',
        label: 'Stripe Payments',
        description: 'Checkout, subscriptions, invoices, webhooks',
        icon: '💳',
        category: 'Paiements',
        keywords: ['stripe', 'payment', 'paiement', 'billing', 'facturation', 'checkout', 'subscription', 'abonnement'],
        matrixIds: ['s1', 's2', 's3']
    },
    {
        id: 'auth',
        label: 'Auth / SSO',
        description: 'Login, register, OAuth, JWT, NextAuth',
        icon: '🔐',
        category: 'Auth',
        keywords: ['auth', 'authentication', 'authentification', 'login', 'connexion', 'oauth', 'google', 'github', 'jwt', 'clerk', 'supabase auth'],
        matrixIds: ['s1', 's2', 's3', 's4']
    },
    {
        id: 'database',
        label: 'Database / ORM',
        description: 'PostgreSQL, MySQL, Prisma, Drizzle',
        icon: '🗄️',
        category: 'Data',
        keywords: ['db', 'database', 'sql', 'postgres', 'mysql', 'prisma', 'drizzle', 'orm', 'supa', 'supabase', 'mongodb'],
        matrixIds: ['s1', 's2', 's3', 's4']
    },
    {
        id: 'ai',
        label: 'AI / LLM',
        description: 'OpenAI, Anthropic, Vector DB, RAG',
        icon: '🤖',
        category: 'Intelligence',
        keywords: ['ai', 'ia', 'openai', 'gpt', 'llm', 'claude', 'anthropic', 'langchain', 'vector', 'pinecone', 'rag', 'chat'],
        matrixIds: ['s1', 's3']
    },
    {
        id: 'ui',
        label: 'UI Components',
        description: 'Tailwind, Shadcn, Framer Motion',
        icon: '🎨',
        category: 'Design',
        keywords: ['ui', 'design', 'tailwind', 'shadcn', 'framer', 'animation', 'lucide', 'icons', 'component'],
        matrixIds: ['s1', 's2', 's3', 's4']
    },
    {
        id: 'mobile',
        label: 'Native Mobile',
        description: 'Expo, Push Notifications, Camera',
        icon: '📱',
        category: 'Mobile',
        keywords: ['mobile', 'native', 'expo', 'react native', 'ios', 'android', 'push', 'camera', 'gps'],
        matrixIds: ['s1']
    },
    {
        id: 'api',
        label: 'API Layer',
        description: 'tRPC, REST, GraphQL, Hono',
        icon: '⚡',
        category: 'Backend',
        keywords: ['api', 'trpc', 'rest', 'graphql', 'hono', 'server', 'backend', 'fastify', 'express'],
        matrixIds: ['s1', 's2', 's3', 's4']
    }
];

/**
 * Détecte les fonctionnalités à partir d'un prompt utilisateur
 * @param {string} prompt 
 * @returns {string[]} IDs des features détectées
 */
export function detectFeaturesFromPrompt(prompt) {
    if (!prompt) return [];
    const lower = prompt.toLowerCase();
    return FEATURE_CATALOG
        .filter(feature => feature.keywords.some(kw => lower.includes(kw)))
        .map(feature => feature.id);
}
