import { pino } from 'pino';
import { expect, test } from 'vitest';
import { z } from 'zod';
import { buildApp } from '../src/app.ts';

const docsPages = ['/docs', '/openapi.json'];

const describedRequest = z.object({
  summary: z.string().min(1),
  responses: z.record(z.string(), z.unknown()),
});

const apiDescription = z.object({
  paths: z.record(z.string(), z.record(z.string(), describedRequest)),
});

async function readDocs() {
  const app = buildApp(pino({ enabled: false }));
  const response = await app.request('/openapi.json');
  const { paths } = apiDescription.parse(await response.json());
  return { app, paths };
}

test('shows every route in the docs', async () => {
  const { app, paths } = await readDocs();

  const routes = app.routes.filter(
    (route) => route.method !== 'ALL' && !docsPages.includes(route.path),
  );

  expect(routes.length).toBeGreaterThan(0);
  for (const route of routes) {
    const pathInDocs = route.path.replaceAll(/:(\w+)/g, '{$1}');
    const request = paths[pathInDocs]?.[route.method.toLowerCase()];
    expect(request, `${route.method} ${route.path} is not in the docs`).toBeDefined();
  }
});

test('gives every request an example and the errors it can send back', async () => {
  const { paths } = await readDocs();

  for (const request of Object.values(paths).flatMap((path) => Object.values(path))) {
    expect(JSON.stringify(request.responses)).toContain('"example"');
    expect(request.responses).toHaveProperty('500');
  }
});

test('opens the docs page', async () => {
  const { app } = await readDocs();

  const response = await app.request('/docs');

  expect(response.status).toBe(200);
  expect(await response.text()).toContain('/openapi.json');
});
