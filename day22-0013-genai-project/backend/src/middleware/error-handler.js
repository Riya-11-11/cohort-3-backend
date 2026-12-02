import { NODE_ENV } from '../config/env.js';

export function errorHandler(error, request, response, next) {
  if (response.headersSent) {
    return next(error);
  }

  const errorStatusCode = error.statusCode ?? error.status;
  const statusCode =
    Number.isInteger(errorStatusCode) && errorStatusCode >= 400 && errorStatusCode < 600
      ? errorStatusCode
      : 500;
  const message =
    statusCode >= 500 && NODE_ENV === 'production'
      ? 'Internal server error'
      : error.message || 'Internal server error';

  if (statusCode >= 500) {
    console.error(error);
  }

  response.status(statusCode).json({
    success: false,
    message,
  });
}
