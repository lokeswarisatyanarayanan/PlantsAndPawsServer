import { pino } from 'pino';
import { expect, test } from 'vitest';
import { buildApp } from '../src/app.ts';

test('says the server is up', async () => {
  const app = buildApp(pino({ enabled: false }));

  const response = await app.request('/health');

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: 'ok' });
});
