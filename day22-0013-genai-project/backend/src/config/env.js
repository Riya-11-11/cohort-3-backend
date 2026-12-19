import dotenv from 'dotenv';
import { fileURLToPath } from 'node:url';

const envPath = fileURLToPath(new URL('../../.env', import.meta.url)); // Load environment variables from the .env file located in the backend root directory
dotenv.config({ path: envPath }); // Load environment variables from the .env file located in the backend root directory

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
  parsedFrontendOrigin = new URL(frontendOrigin); // Parse the FRONTEND_ORIGIN environment variable to ensure it's a valid URL
} catch {
  throw new Error('FRONTEND_ORIGIN must be a valid origin URL.');
}

if (
  !['http:', 'https:'].includes(parsedFrontendOrigin.protocol) || // Check if the protocol is either http or https
  parsedFrontendOrigin.origin !== frontendOrigin // Check if the origin matches the provided FRONTEND_ORIGIN
) {
  throw new Error('FRONTEND_ORIGIN must contain only an http(s) origin, without a path.');
}

if (NODE_ENV === 'production' && parsedFrontendOrigin.protocol !== 'https:') {
  // In production, ensure that the FRONTEND_ORIGIN uses HTTPS for security reasons
  throw new Error('FRONTEND_ORIGIN must use HTTPS in production.');
}

export const FRONTEND_ORIGIN = frontendOrigin;

// Cookie configuration
const cookieSameSite = (process.env.COOKIE_SAME_SITE || 'lax').toLowerCase();
// Validate the COOKIE_SAME_SITE environment variable to ensure it's one of the allowed values: 'strict', 'lax', or 'none'.

if (!['strict', 'lax', 'none'].includes(cookieSameSite)) {
  throw new Error('COOKIE_SAME_SITE must be strict, lax, or none.');
}

const cookieSecureValue = process.env.COOKIE_SECURE; // Validate the COOKIE_SECURE environment variable to ensure it's either 'true' or 'false' if provided. This variable determines whether cookies should be marked as secure (only sent over HTTPS).
let cookieSecure = NODE_ENV === 'production'; // Default to true in production, false otherwise

if (cookieSecureValue !== undefined) {
  if (!['true', 'false'].includes(cookieSecureValue.toLowerCase())) { // Validate the COOKIE_SECURE environment variable to ensure it's either 'true' or 'false' if provided. This variable determines whether cookies should be marked as secure (only sent over HTTPS).
    throw new Error('COOKIE_SECURE must be true or false.');
  }
  cookieSecure = cookieSecureValue.toLowerCase() === 'true';
}

if (cookieSameSite === 'none' && !cookieSecure) { 
  // If COOKIE_SAME_SITE is set to 'none', then COOKIE_SECURE must be true to ensure that cookies are only sent over secure connections. This is a security requirement for cross-site cookies.
  throw new Error('COOKIE_SECURE must be true when COOKIE_SAME_SITE is none.');
}

if (NODE_ENV === 'production' && !cookieSecure) {
  throw new Error('COOKIE_SECURE must be true in production.');
}

// Ye object authentication cookie ke rules define karta hai.
export const AUTH_COOKIE_OPTIONS = Object.freeze({
  httpOnly: true, // The cookie is not accessible via JavaScript, enhancing security against XSS attacks
  secure: cookieSecure, // The cookie is only sent over HTTPS connections, enhancing security
  sameSite: cookieSameSite, // Controls whether the cookie is sent with cross-site requests, enhancing security against CSRF attacks
  path: '/', // The cookie is accessible to all paths on the domain
  maxAge: jwtExpiresInSeconds * 1000, // The cookie will expire after the specified duration (in milliseconds), based on the JWT expiration time
});

// Function to get the MongoDB URI from environment variables
export function getMongoUri() {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is required. Add it to backend/.env.');
  }

  return mongoUri;
}

const groqApiKey = process.env.GROQ_API_KEY;

if (!groqApiKey) {
  throw new Error('GROQ_API_KEY is required. Add it to your .env file.');
}

export const GROQ_API_KEY = groqApiKey;