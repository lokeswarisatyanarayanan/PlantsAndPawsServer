import { Hono } from 'hono';
import type { Logger } from 'pino';
import { answerErrors } from './http/errors.ts';
import { type App, logRequests } from './http/request-log.ts';

export function buildApp(log: Logger) {
  const app: App = new Hono();

  logRequests(app, log);
  answerErrors(app, log);

  app.get('/health', (context) => context.json({ status: 'ok' }));

  return app;
}
