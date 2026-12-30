import { z } from '@hono/zod-openapi';
import type { Logger } from 'pino';
import type { App, RequestContext } from './request-log.ts';

const errors = {
  not_found: { status: 404, message: "We couldn't find that." },
  server_error: { status: 500, message: 'Something went wrong on our side.' },
} as const;

type ErrorCode = keyof typeof errors;

const errorReply = z.object({ code: z.string(), message: z.string(), requestId: z.uuid() });

export function answerErrors(app: App, log: Logger) {
  app.notFound((context) => sendError(context, new AppError('not_found')));

  app.onError((error, context) => {
    if (error instanceof AppError) {
      return sendError(context, error);
    }

    log.child({ requestId: context.get('requestId') }).error(error);
    return sendError(context, new AppError('server_error'));
  });
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: (typeof errors)[ErrorCode]['status'];

  constructor(code: ErrorCode) {
    super(errors[code].message);
    this.code = code;
    this.status = errors[code].status;
  }
}

export function describeError(code: ErrorCode) {
  const { message } = errors[code];
  const example = { code, message, requestId: 'c9b683d6-686d-4e00-8176-d843bfeb2c28' };

  return {
    description: message,
    content: { 'application/json': { schema: errorReply, example } },
  };
}

function sendError(context: RequestContext, error: AppError) {
  const requestId = context.get('requestId');
  return context.json({ code: error.code, message: error.message, requestId }, error.status);
}
