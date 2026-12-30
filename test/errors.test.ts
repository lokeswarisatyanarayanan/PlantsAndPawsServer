import { pino } from 'pino';
import { expect, test } from 'vitest';
import { z } from 'zod';
import { buildApp } from '../src/app.ts';
import { AppError } from '../src/http/errors.ts';

function buildAppWithLog() {
  const lines: string[] = [];
  const log = pino({ base: null }, { write: (line) => lines.push(line) });
  return { app: buildApp(log), lines };
}

test('answers an unknown address with not_found', async () => {
  const { app } = buildAppWithLog();

  const response = await app.request('/nowhere');

  expect(response.status).toBe(404);
  expect(await response.json()).toMatchObject({
    code: 'not_found',
    message: "We couldn't find that.",
  });
});

test('answers with the error a rule throws', async () => {
  const { app } = buildAppWithLog();
  app.get('/missing-pet', () => {
    throw new AppError('not_found');
  });

  const response = await app.request('/missing-pet');

  expect(response.status).toBe(404);
  expect(await response.json()).toMatchObject({ code: 'not_found' });
});

test('hides a bug from the reply and logs it in full', async () => {
  const { app, lines } = buildAppWithLog();
  app.get('/broken', () => {
    throw new Error('the cat sat on the keyboard');
  });

  const response = await app.request('/broken');
  const reply = await response.text();

  expect(response.status).toBe(500);
  expect(reply).toContain('server_error');
  expect(reply).not.toContain('keyboard');
  expect(lines[0]).toContain('the cat sat on the keyboard');
});

test('logs the same request id as the reply, and nothing after the question mark', async () => {
  const { app, lines } = buildAppWithLog();

  const response = await app.request('/nowhere?email=georgie@example.com');
  const reply = z.object({ requestId: z.uuid() }).parse(await response.json());

  expect(lines).toHaveLength(1);
  expect(lines[0]).toContain(reply.requestId);
  expect(lines[0]).toContain('"request":"GET /nowhere","status":404');
  expect(lines[0]).not.toContain('georgie');
});

test('makes its own request id and ignores one sent from outside', async () => {
  const { app, lines } = buildAppWithLog();

  const response = await app.request('/nowhere', { headers: { 'X-Request-Id': 'from-outside' } });
  const reply = await response.text();

  expect(reply).not.toContain('from-outside');
  expect(lines[0]).not.toContain('from-outside');
});
