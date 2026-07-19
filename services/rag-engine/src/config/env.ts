/**
 * Variables d'environnement typées
 */

import dotenv from 'dotenv';

dotenv.config();

export const env = {
    // Master Supabase
    masterSupabaseUrl: process.env.MASTER_SUPABASE_URL || '',
    masterSupabaseKey: process.env.MASTER_SUPABASE_SERVICE_KEY || '',

    // Gemini AI
    geminiApiKey: process.env.GEMINI_API_KEY || '',

    // JWT
    jwtSecret: process.env.JWT_SECRET || 'dev-secret-change-me',
    jwtExpire: process.env.JWT_EXPIRE || '7d',

    // Server
    port: parseInt(process.env.PORT || '3000', 10),
    nodeEnv: process.env.NODE_ENV || 'development',

    // Logging
    logLevel: process.env.LOG_LEVEL || 'info',

    // Rate Limiting
    rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '60000', 10),
    rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),

    // CORS
    corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:8081',
};

/**
 * Validation des variables critiques
 */
export function validateEnv(): void {
    const required = [
        'MASTER_SUPABASE_URL',
        'MASTER_SUPABASE_SERVICE_KEY',
        'GEMINI_API_KEY',
    ];

    const missing = required.filter((key) => !process.env[key]);

    if (missing.length > 0 && env.nodeEnv === 'production') {
        throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
    }

    if (missing.length > 0) {
        console.warn(`⚠️  Warning: Missing env variables: ${missing.join(', ')}`);
    }
}
