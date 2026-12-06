import { FRONTEND_ORIGIN } from '../config/env.js';

export function requireTrustedOrigin(request, response, next) {
  if (request.get('origin') !== FRONTEND_ORIGIN) {
    return response.status(403).json({
      success: false,
      message: 'Request origin is not allowed.',
    });
  }

  next();
}
