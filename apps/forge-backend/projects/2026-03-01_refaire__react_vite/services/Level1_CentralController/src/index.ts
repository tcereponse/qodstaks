import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { logger } from 'hono/logger';
import { System } from './System.js';
import { AuthGateway } from './AuthGateway.js';
import { APIGateway } from './APIGateway.js';
import { RateLimiter } from './RateLimiter.js';

export const app = new Hono();

// Middleware
app.use('*', logger());
app.use('*', cors({
  origin: ['http://localhost:5173', 'http://localhost:3000'],
  credentials: true,
}));
app.use('*', RateLimiter.middleware());
app.use('*', AuthGateway.middleware());

// Health check
app.get('/health', (c) => c.json({ status: 'ok', timestamp: new Date().toISOString() }));

// API Gateway routes
APIGateway.registerRoutes(app);

// System initialization
System.initialize();

const port = process.env.PORT ? parseInt(process.env.PORT) : 3000;
console.log(`🚀 Level 1 - Central Controller running on port ${port}`);

export default {
  port,
  fetch: app.fetch,
};
