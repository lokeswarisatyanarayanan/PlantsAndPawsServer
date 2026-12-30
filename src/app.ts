import { OpenAPIHono } from '@hono/zod-openapi';
import type { Logger } from 'pino';
import { addHealthRoutes } from './features/health/routes.ts';
import { showDocs } from './http/docs.ts';
import { answerErrors } from './http/errors.ts';
import { type App, logRequests } from './http/request-log.ts';

export function buildApp(log: Logger) {
  const app: App = new OpenAPIHono();

  logRequests(app, log);
  answerErrors(app, log);
  showDocs(app);

  addHealthRoutes(app);

  return app;
}
