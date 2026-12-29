import { serve } from '@hono/node-server';
import { pino } from 'pino';
import { buildApp } from './app.ts';
import { readSettings } from './settings.ts';

const allAddresses = '0.0.0.0';

const settings = readSettings(process.env);
const log = pino();
const app = buildApp(log);

serve({ fetch: app.fetch, port: settings.port, hostname: allAddresses }, () => {
  log.info(`The server is listening on port ${String(settings.port)}`);
});
