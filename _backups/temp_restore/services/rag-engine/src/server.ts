/**
 * Serveur Express principal
 */

import express, { Application } from 'express';
import cors from 'cors';
import { env, validateEnv } from './config/env';
import { logger } from './utils/logger';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';
import ragRoutes from './routes/rag.routes';
import chatRoutes from './routes/chat.routes';
import quotesRoutes from './routes/quotes.routes';
import projectsRoutes from './routes/projects.routes';

// Validation environnement
validateEnv();

const app: Application = express();

/**
 * Middleware globaux
 */
app.use(cors({
    origin: env.corsOrigin,
    credentials: true,
}));

app.use(express.json({ limit: '100mb' }));
app.use(express.urlencoded({ extended: true, limit: '100mb' }));

/**
 * Logging des requêtes
 */
app.use((req, _res, next) => {
    logger.http(`${req.method} ${req.path}`);
    next();
});

/**
 * Health check
 */
app.get('/health', (_req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: env.nodeEnv,
    });
});

/**
 * Routes API
 */
app.get('/api', (_req, res) => {
    res.json({
        message: 'RAG Devis Artisans API',
        version: '1.0.0',
        endpoints: {
            health: '/health',
            chat: '/api/chat/*',
            quotes: '/api/quotes/*',
            rag: '/api/rag/*',
        },
    });
});

// Monter les routes
app.use('/api/rag', ragRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/quotes', quotesRoutes);
app.use('/api/projects', projectsRoutes);

/**
 * Middleware de gestion d'erreurs (doit être en dernier)
 */
app.use(notFoundHandler);
app.use(errorHandler);

/**
 * Démarrage serveur
 */
const PORT = env.port;

app.listen(PORT, () => {
    logger.info(`🚀 Server started on port ${PORT}`);
    logger.info(`📦 Environment: ${env.nodeEnv}`);
    logger.info(`🔗 Health check: http://localhost:${PORT}/health`);

    if (env.nodeEnv === 'development') {
        logger.warn('⚠️  Running in development mode');
        logger.warn('⚠️  Make sure to configure .env file with your API keys');
    }
});

export default app;
