import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';
import { JWT_EXPIRES_IN_SECONDS, JWT_SECRET } from '../config/env.js';

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

export function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function createAuthToken(userId) {
  return jwt.sign({ sub: userId }, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: JWT_EXPIRES_IN_SECONDS,
  });
}

export async function registerUser({ name, email, password }) {
  const user = new User({ name, email, password });

  try {
    await user.save();
  } catch (error) {
    if (error.code === 11000 && (error.keyPattern?.email || error.keyValue?.email)) {
      throw createError('An account with this email already exists.', 409);
    }
    throw error;
  }

  return {
    user: toPublicUser(user),
    token: createAuthToken(user.id),
  };
}

export async function loginUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    throw createError('Invalid email or password.', 401);
  }

  return {
    user: toPublicUser(user),
    token: createAuthToken(user.id),
  };
}

export async function getUserById(id) {
  const user = await User.findById(id);
  return user ? toPublicUser(user) : null;
}
