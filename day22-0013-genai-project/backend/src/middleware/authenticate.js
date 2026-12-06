import jwt from 'jsonwebtoken';
import { getUserById } from '../services/auth.service.js';
import { AUTH_COOKIE_NAME } from '../config/auth.js';
import { JWT_SECRET } from '../config/env.js';

const { JsonWebTokenError, TokenExpiredError } = jwt;

function unauthorized(response) {
  response.status(401).json({ success: false, message: 'Authentication required.' });
}

export async function authenticate(request, response, next) {
  const token = request.cookies?.[AUTH_COOKIE_NAME];

  if (!token) {
    return unauthorized(response);
  }

  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
  } catch (error) {
    if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
      return unauthorized(response);
    }
    throw error;
  }

  if (typeof payload === 'string' || typeof payload.sub !== 'string') {
    return unauthorized(response);
  }

  const user = await getUserById(payload.sub);
  if (!user) {
    return unauthorized(response);
  }

  request.user = user;
  next();
}
