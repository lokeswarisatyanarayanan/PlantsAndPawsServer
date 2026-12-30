import { createRoute, z } from '@hono/zod-openapi';
import { describeError } from '../../http/errors.ts';

const health = z.object({ status: z.string() }).openapi({ example: { status: 'ok' } });

export const checkHealth = createRoute({
  method: 'get',
  path: '/health',
  summary: 'Is the server up',
  description: 'Says ok when the server is running. It never touches the database.',
  responses: {
    200: {
      description: 'The server is up',
      content: { 'application/json': { schema: health } },
    },
    500: describeError('server_error'),
  },
});
