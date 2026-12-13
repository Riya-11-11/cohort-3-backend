import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters';
process.env.COOKIE_SECURE = 'false';
process.env.COOKIE_SAME_SITE = 'lax';
process.env.FRONTEND_ORIGIN = 'http://localhost:5173';

const [{ createApp }, { default: User }, { validateRegistration }, { createAuthToken }] =
  await Promise.all([
    import('../src/app/app.js'),
    import('../src/models/user.model.js'),
    import('../src/middleware/validate-auth.js'),
    import('../src/services/auth.service.js'),
  ]);

let server;
let baseUrl;

before(async () => {
  const app = createApp();
  server = app.listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('user schema normalizes email and excludes password from serialization', () => {
  const user = new User({
    name: ' Ada Lovelace ',
    email: ' ADA@EXAMPLE.COM ',
    password: 'a-strong-password',
  });

  assert.equal(user.name, 'Ada Lovelace');
  assert.equal(user.email, 'ada@example.com');
  assert.equal(User.schema.path('password').options.select, false);
  assert.equal(User.schema.path('email').options.unique, true);
  assert.equal('password' in user.toJSON(), false);
});

test('registration validation normalizes accepted input and rejects overlong UTF-8 passwords', () => {
  let nextCalled = false;
  const request = {
    body: { name: ' Ada ', email: ' ADA@EXAMPLE.COM ', password: 'password123' },
  };
  const response = {
    statusCode: null,
    body: null,
    status(statusCode) {
      this.statusCode = statusCode;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  validateRegistration(request, response, () => {
    nextCalled = true;
  });
  assert.equal(nextCalled, true);
  assert.deepEqual(request.validatedAuth, {
    name: 'Ada',
    email: 'ada@example.com',
    password: 'password123',
  });

  nextCalled = false;
  validateRegistration(
    { body: { name: 'Ada', email: 'ada@example.com', password: 'é'.repeat(37) } },
    response,
    () => {
      nextCalled = true;
    },
  );
  assert.equal(nextCalled, false);
  assert.equal(response.statusCode, 400);
});

test('protected current-user endpoint rejects requests without an auth cookie', async () => {
  const response = await fetch(`${baseUrl}/api/auth/me`);

  assert.equal(response.status, 401);
  assert.deepEqual(await response.json(), {
    success: false,
    message: 'Authentication required.',
  });
});

test('protected current-user endpoint returns the user identified by a valid cookie', async () => {
  const originalFindById = User.findById;
  const user = {
    id: '507f1f77bcf86cd799439011',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  User.findById = async (id) => {
    assert.equal(id, user.id);
    return user;
  };

  try {
    const response = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { cookie: `downboot_token=${createAuthToken(user.id)}` },
    });

    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).user, user);
  } finally {
    User.findById = originalFindById;
  }
});

test('auth routes reject invalid registration input and return credentialed CORS headers', async () => {
  const response = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'http://localhost:5173',
    },
    body: JSON.stringify({ name: '', email: 'invalid', password: 'short' }),
  });

  assert.equal(response.status, 400);
  assert.equal(response.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  assert.equal(response.headers.get('access-control-allow-credentials'), 'true');
});

test('registration starts a cookie session and returns only the public user', async () => {
  const originalSave = User.prototype.save;
  User.prototype.save = async function saveWithoutDatabase() {
    this.createdAt = new Date();
    this.updatedAt = this.createdAt;
    return this;
  };

  try {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5173',
      },
      body: JSON.stringify({
        name: 'Ada Lovelace',
        email: 'ada@example.com',
        password: 'a-strong-password',
      }),
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.deepEqual(
      Object.keys(body.user).sort(),
      ['createdAt', 'email', 'id', 'name', 'updatedAt'],
    );
    assert.match(response.headers.get('set-cookie'), /HttpOnly/i);
    assert.equal(JSON.stringify(body).includes('a-strong-password'), false);
  } finally {
    User.prototype.save = originalSave;
  }
});

test('login accepts valid credentials and rejects invalid credentials without returning a token', async () => {
  const originalFindOne = User.findOne;
  const user = {
    id: '507f1f77bcf86cd799439011',
    name: 'Ada Lovelace',
    email: 'ada@example.com',
    createdAt: new Date(),
    updatedAt: new Date(),
    comparePassword: async (password) => password === 'a-strong-password',
  };
  User.findOne = (filter) => ({
    select: async (selection) => {
      assert.deepEqual(filter, { email: 'ada@example.com' });
      assert.equal(selection, '+password');
      return user;
    },
  });

  try {
    const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5173',
      },
      body: JSON.stringify({ email: 'ADA@EXAMPLE.COM', password: 'a-strong-password' }),
    });
    const loginBody = await loginResponse.json();

    assert.equal(loginResponse.status, 200);
    assert.equal(loginBody.user.email, 'ada@example.com');
    assert.equal('token' in loginBody, false);
    assert.match(loginResponse.headers.get('set-cookie'), /HttpOnly/i);

    const invalidResponse = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5173',
      },
      body: JSON.stringify({ email: 'ada@example.com', password: 'wrong-password' }),
    });

    assert.equal(invalidResponse.status, 401);
    assert.deepEqual(await invalidResponse.json(), {
      success: false,
      message: 'Invalid email or password.',
    });
  } finally {
    User.findOne = originalFindOne;
  }
});

test('registration and login reject missing or untrusted origins', async () => {
  const registrationResponse = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      name: 'Ada Lovelace',
      email: 'ada@example.com',
      password: 'a-strong-password',
    }),
  });
  const loginResponse = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      origin: 'https://attacker.example',
    },
    body: JSON.stringify({ email: 'ada@example.com', password: 'a-strong-password' }),
  });

  assert.equal(registrationResponse.status, 403);
  assert.equal(loginResponse.status, 403);
});

test('logout clears the HttpOnly authentication cookie', async () => {
  const response = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { origin: 'http://localhost:5173' },
  });
  const cookie = response.headers.get('set-cookie');

  assert.equal(response.status, 200);
  assert.match(cookie, /downboot_token=;/);
  assert.match(cookie, /HttpOnly/i);
});

test('not-found responses do not reflect query-string secrets', async () => {
  const response = await fetch(`${baseUrl}/missing?password=do-not-reflect`);
  const body = await response.json();

  assert.equal(response.status, 404);
  assert.equal(body.message, 'Route not found.');
  assert.equal(JSON.stringify(body).includes('do-not-reflect'), false);
});

test('session checks do not use the auth mutation rate limit and mutation limits return JSON', async () => {
  for (let requestCount = 0; requestCount < 12; requestCount += 1) {
    const response = await fetch(`${baseUrl}/api/auth/me`);
    assert.equal(response.status, 401);
  }

  let limitedResponse;
  for (let requestCount = 0; requestCount < 12; requestCount += 1) {
    const response = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        origin: 'http://localhost:5173',
      },
      body: JSON.stringify({}),
    });

    if (response.status === 429) {
      limitedResponse = response;
      break;
    }

    assert.equal(response.status, 400);
  }

  assert.ok(limitedResponse, 'registration requests should eventually be rate limited');
  assert.deepEqual(await limitedResponse.json(), {
    success: false,
    message: 'Too many requests. Please try again later.',
  });
  assert.ok(Number(limitedResponse.headers.get('retry-after')) > 0);

  const sessionResponse = await fetch(`${baseUrl}/api/auth/me`);
  assert.equal(sessionResponse.status, 401);
});
