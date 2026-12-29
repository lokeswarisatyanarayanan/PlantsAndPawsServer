import type { Context } from 'hono';
import type { Logger } from 'pino';
import type { App } from './request-log.ts';

const statuses = {
  not_found: 404,
  server_error: 500,
} as const;

type ErrorCode = keyof typeof statuses;

export function answerErrors(app: App, log: Logger) {
  app.notFound((context) => sendError(context, notFound()));

  app.onError((error, context) => {
    if (error instanceof AppError) {
      return sendError(context, error);
    }

    log.child({ requestId: context.get('requestId') }).error(error);
    return sendError(context, new AppError('server_error', 'Something went wrong on our side.'));
  });
}

export function notFound() {
  return new AppError('not_found', "We couldn't find that.");
}

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: (typeof statuses)[ErrorCode];

  constructor(code: ErrorCode, message: string) {
    super(message);
    this.code = code;
    this.status = statuses[code];
  }
}

function sendError(context: Context, error: AppError) {
  const requestId: unknown = context.get('requestId');
  return context.json({ code: error.code, message: error.message, requestId }, error.status);
}
