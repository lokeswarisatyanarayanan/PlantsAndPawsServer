import type { OpenAPIHono } from '@hono/zod-openapi';
import type { Context } from 'hono';
import type { Logger } from 'pino';

type RequestParts = { Variables: { requestId: string } };

export type App = OpenAPIHono<RequestParts>;
export type RequestContext = Context<RequestParts>;

export function logRequests(app: App, log: Logger) {
  app.use(async (context, next) => {
    const requestId = crypto.randomUUID();
    context.set('requestId', requestId);

    const startedAt = performance.now();
    await next();
    const milliseconds = Math.round(performance.now() - startedAt);

    log.info({
      requestId,
      request: `${context.req.method} ${context.req.path}`,
      status: context.res.status,
      milliseconds,
    });
  });
}
