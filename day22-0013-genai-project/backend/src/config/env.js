import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url));
dotenv.config({ path: envPath });

const port = Number(process.env.PORT || 5000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be an integer between 1 and 65535.');
}

export const PORT = port;
export const NODE_ENV = process.env.NODE_ENV || 'development';

const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret || jwtSecret.length < 32) {
  throw new Error('JWT_SECRET must be set and contain at least 32 characters.');
}

export const JWT_SECRET = jwtSecret;

const jwtExpiresInSeconds = Number(process.env.JWT_EXPIRES_IN_SECONDS || 604800);

if (
  !Number.isInteger(jwtExpiresInSeconds) ||
  jwtExpiresInSeconds < 300 ||
  jwtExpiresInSeconds > 2592000
) {
  throw new Error('JWT_EXPIRES_IN_SECONDS must be an integer between 300 and 2592000.');
}

export const JWT_EXPIRES_IN_SECONDS = jwtExpiresInSeconds;

const frontendOrigin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173';
let parsedFrontendOrigin;

try {
  parsedFrontendOrigin = new URL(frontendOrigin);
} catch {
  throw new Error('FRONTEND_ORIGIN must be a valid origin URL.');
}

if (
  !['http:', 'https:'].includes(parsedFrontendOrigin.protocol) ||
  parsedFrontendOrigin.origin !== frontendOrigin
) {
  throw new Error('FRONTEND_ORIGIN must contain only an http(s) origin, without a path.');
}

if (NODE_ENV === 'production' && parsedFrontendOrigin.protocol !== 'https:') {
  throw new Error('FRONTEND_ORIGIN must use HTTPS in production.');
}

export const FRONTEND_ORIGIN = frontendOrigin;

const cookieSameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();

if (!['strict', 'lax', 'none'].includes(cookieSameSite)) {
  throw new Error('COOKIE_SAME_SITE must be strict, lax, or none.');
}

const cookieSecureValue = process.env.COOKIE_SECURE;
let cookieSecure = NODE_ENV === 'production';

if (cookieSecureValue !== undefined) {
  if (!['true', 'false'].includes(cookieSecureValue.toLowerCase())) {
    throw new Error('COOKIE_SECURE must be true or false.');
  }
  cookieSecure = cookieSecureValue.toLowerCase() === 'true';
}

if (cookieSameSite === 'none' && !cookieSecure) {
  throw new Error('COOKIE_SECURE must be true when COOKIE_SAME_SITE is none.');
}

if (NODE_ENV === 'production' && !cookieSecure) {
  throw new Error('COOKIE_SECURE must be true in production.');
}

export const AUTH_COOKIE_OPTIONS = Object.freeze({
  httpOnly: true,
  secure: cookieSecure,
  sameSite: cookieSameSite,
  path: '/',
  maxAge: jwtExpiresInSeconds * 1000,
});

export function getMongoUri() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is required. Add it to backend/.env.');
  }

  return mongoUri;
}
