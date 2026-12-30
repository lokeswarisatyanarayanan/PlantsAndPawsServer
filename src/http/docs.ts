import { swaggerUI } from '@hono/swagger-ui';
import type { App } from './request-log.ts';

const title = 'Plants and Paws';

export function showDocs(app: App) {
  app.get('/docs', swaggerUI({ url: '/openapi.json', title }));
  app.doc31('/openapi.json', { openapi: '3.1.0', info: { title, version: '1' } });
}
