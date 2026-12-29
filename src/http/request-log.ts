import type { Hono } from 'hono';
import { requestId, type RequestIdVariables } from 'hono/request-id';
import type { Logger } from 'pino';

export type App = Hono<{ Variables: RequestIdVariables }>;

export function logRequests(app: App, log: Logger) {
  app.use(requestId({ headerName: '' }));

  app.use(async (context, next) => {
    const startedAt = performance.now();
    await next();
    const milliseconds = Math.round(performance.now() - startedAt);

    log.info({
      requestId: context.get('requestId'),
      request: `${context.req.method} ${context.req.path}`,
      status: context.res.status,
      milliseconds,
    });
  });
}
