import { AUTH_COOKIE_NAME } from '../config/auth.js';
import { AUTH_COOKIE_OPTIONS } from '../config/env.js';
import { loginUser, registerUser } from '../services/auth.service.js';

function setAuthCookie(response, token) {
  response.cookie(AUTH_COOKIE_NAME, token, AUTH_COOKIE_OPTIONS);
}

export async function register(request, response) {
  const result = await registerUser(request.validatedAuth);
  setAuthCookie(response, result.token);
  response.status(201).json({ success: true, user: result.user });
}

export async function login(request, response) {
  const result = await loginUser(request.validatedAuth);
  setAuthCookie(response, result.token);
  response.status(200).json({ success: true, user: result.user });
}

export function logout(request, response) {
  const { maxAge, ...clearOptions } = AUTH_COOKIE_OPTIONS;
  response.clearCookie(AUTH_COOKIE_NAME, clearOptions);
  response.status(200).json({ success: true, message: 'Logged out successfully.' });
}

export function currentUser(request, response) {
  response.status(200).json({ success: true, user: request.user });
}
