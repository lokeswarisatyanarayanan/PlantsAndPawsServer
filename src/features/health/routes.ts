import type { App } from '../../http/request-log.ts';
import { checkHealth } from './schemas.ts';

export function addHealthRoutes(app: App) {
  app.openapi(checkHealth, (context) => context.json({ status: 'ok' }, 200));
}
