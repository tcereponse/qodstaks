import { Hono } from 'hono';
import { Context } from 'hono';

type RouteHandler = (c: Context) => Promise<Response> | Response;

type ServiceRoute = {
  path: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  handler: RouteHandler;
  requiresAuth?: boolean;
};

export class APIGateway {
  private static services: Map<string, ServiceRoute[]> = new Map();

  static registerService(name: string, routes: ServiceRoute[]) {
    this.services.set(name, routes);
  }

  static registerRoutes(app: Hono) {
    // Register API version prefix
    const api = app.basePath('/api/v1');

    // Dynamically register all service routes
    for (const [serviceName, routes] of this.services) {
      for (const route of routes) {
        const handler = async (c: Context) => {
          if (route.requiresAuth && !c.get('user')) {
            return c.json({ error: 'Authentication required' }, 401);
          }
          return route.handler(c);
        };

        switch (route.method) {
          case 'GET': api.get(route.path, handler); break;
          case 'POST': api.post(route.path, handler); break;
          case 'PUT': api.put(route.path, handler); break;
          case 'DELETE': api.delete(route.path, handler); break;
          case 'PATCH': api.patch(route.path, handler); break;
        }
      }
    }

    // Fallback 404 for API routes
    api.all('*', (c) => c.json({ error: 'API endpoint not found' }, 404));
  }
}
