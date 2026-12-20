import assert from 'node:assert/strict';
import { once } from 'node:events';
import { after, before, test } from 'node:test';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters';
process.env.COOKIE_SECURE = 'false';
process.env.COOKIE_SAME_SITE = 'lax';
process.env.FRONTEND_ORIGIN = 'http://localhost:5173';

const [
  { createApp },
  { default: Conversation },
  { default: Message },
  { default: User },
  { createAuthToken },
] = await Promise.all([
  import('../src/app/app.js'),
  import('../src/models/conversation.model.js'),
  import('../src/models/message.model.js'),
  import('../src/models/user.model.js'),
  import('../src/services/auth.service.js'),
]);

const userId = '507f1f77bcf86cd799439011';
const conversationId = '507f1f77bcf86cd799439013';
const authCookie = `downboot_token=${createAuthToken(userId)}`;
const trustedOrigin = 'http://localhost:5173';
const originalUserFindById = User.findById;
let server;
let baseUrl;

function requestHeaders(origin) {
  const headers = { cookie: authCookie };
  if (origin !== undefined) {
    headers.origin = origin;
  }
  return headers;
}

function savedConversation(document) {
  document.createdAt = new Date('2026-01-01T00:00:00.000Z');
  document.updatedAt = document.createdAt;
  return document;
}

before(async () => {
  User.findById = async (id) =>
    id === userId
      ? {
          id: userId,
          name: 'Ada Lovelace',
          email: 'ada@example.com',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      : null;
  server = createApp().listen(0);
  await once(server, 'listening');
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  User.findById = originalUserFindById;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test('conversation schema defines ownership, title defaults, timestamps, and recent-user index', () => {
  const conversation = new Conversation({ user: userId });
  const index = Conversation.schema.indexes().find(
    ([fields]) => fields.user === 1 && fields.updatedAt === -1,
  );

  assert.equal(conversation.title, 'New chat');
  assert.equal(Conversation.schema.path('user').options.ref, 'User');
  assert.equal(Conversation.schema.options.timestamps, true);
  assert.ok(index);
});

test('mocked conversation creation assigns the authenticated owner and default title', async () => {
  const originalSave = Conversation.prototype.save;
  Conversation.prototype.save = async function saveWithoutDatabase() {
    return savedConversation(this);
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations`, {
      method: 'POST',
      headers: requestHeaders(trustedOrigin),
    });
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.conversation.title, 'New chat');
    assert.equal(body.conversation.user, userId);
  } finally {
    Conversation.prototype.save = originalSave;
  }
});

test('mocked conversation creation accepts a trimmed custom title', async () => {
  const originalSave = Conversation.prototype.save;
  Conversation.prototype.save = async function saveWithoutDatabase() {
    return savedConversation(this);
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations`, {
      method: 'POST',
      headers: { ...requestHeaders(trustedOrigin), 'content-type': 'application/json' },
      body: JSON.stringify({ title: '  Project ideas  ' }),
    });

    assert.equal(response.status, 201);
    assert.equal((await response.json()).conversation.title, 'Project ideas');
  } finally {
    Conversation.prototype.save = originalSave;
  }
});

test('mocked conversation list scopes to owner, sorts by updatedAt, and paginates', async () => {
  const originalFind = Conversation.find;
  const originalCountDocuments = Conversation.countDocuments;
  const conversations = [{ _id: conversationId, title: 'Recent chat', user: userId }];
  Conversation.find = (filter) => {
    assert.deepEqual(filter, { user: userId });
    return {
      sort(value) {
        assert.deepEqual(value, { updatedAt: -1 });
        return this;
      },
      skip(value) {
        assert.equal(value, 2);
        return this;
      },
      limit(value) {
        assert.equal(value, 2);
        return Promise.resolve(conversations);
      },
    };
  };
  Conversation.countDocuments = async (filter) => {
    assert.deepEqual(filter, { user: userId });
    return 5;
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations?page=2&limit=2`, {
      headers: requestHeaders(),
    });

    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body.conversations, conversations);
    assert.deepEqual(body.pagination, { page: 2, limit: 2, total: 5, totalPages: 3 });
  } finally {
    Conversation.find = originalFind;
    Conversation.countDocuments = originalCountDocuments;
  }
});

test('conversation search ranks exact titles before partial matches and preserves pagination', async () => {
  const originalAggregate = Conversation.aggregate;
  const originalCountDocuments = Conversation.countDocuments;
  let pipeline;
  Conversation.aggregate = async (value) => {
    pipeline = value;
    return [{ _id: conversationId, title: 'Project ideas', user: userId }];
  };
  Conversation.countDocuments = async (filter) => {
    assert.equal(filter.user, userId);
    assert.equal(filter.title.$options, 'i');
    assert.equal(filter.title.$regex, 'Project');
    return 3;
  };

  try {
    const response = await fetch(
      `${baseUrl}/api/conversations?page=2&limit=2&search=Project`,
      { headers: requestHeaders() },
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.equal(body.conversations[0].title, 'Project ideas');
    assert.deepEqual(body.pagination, { page: 2, limit: 2, total: 3, totalPages: 2 });
    assert.deepEqual(pipeline[0].$match.title, {
      $regex: 'Project',
      $options: 'i',
    });
    assert.deepEqual(pipeline[1].$addFields.relevance.$cond[0].$eq, [
      { $toLower: '$title' },
      'project',
    ]);
    assert.deepEqual(pipeline[2].$sort, { relevance: 1, updatedAt: -1 });
    assert.deepEqual(pipeline[3], { $skip: 2 });
    assert.deepEqual(pipeline[4], { $limit: 2 });
  } finally {
    Conversation.aggregate = originalAggregate;
    Conversation.countDocuments = originalCountDocuments;
  }
});

test('mocked single-conversation retrieval scopes its query to the authenticated user', async () => {
  const originalFindOne = Conversation.findOne;
  const conversation = { _id: conversationId, title: 'My chat', user: userId };
  Conversation.findOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return conversation;
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      headers: requestHeaders(),
    });

    assert.equal(response.status, 200);
    assert.deepEqual((await response.json()).conversation, conversation);
  } finally {
    Conversation.findOne = originalFindOne;
  }
});

test('mocked update scopes ownership, validates updates, and returns the renamed conversation', async () => {
  const originalFindOneAndUpdate = Conversation.findOneAndUpdate;
  const conversation = { _id: conversationId, title: 'Renamed chat', user: userId };
  Conversation.findOneAndUpdate = async (filter, update, options) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    assert.deepEqual(update, { $set: { title: 'Renamed chat' } });
    assert.deepEqual(options, { new: true, runValidators: true });
    return conversation;
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      method: 'PATCH',
      headers: { ...requestHeaders(trustedOrigin), 'content-type': 'application/json' },
      body: JSON.stringify({ title: '  Renamed chat  ' }),
    });

    assert.equal(response.status, 200);
    assert.equal((await response.json()).conversation.title, 'Renamed chat');
  } finally {
    Conversation.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('mocked deletion removes only a conversation owned by the authenticated user', async () => {
  const originalDeleteOne = Conversation.deleteOne;
  const originalDeleteMany = Message.deleteMany;
  Conversation.deleteOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return { deletedCount: 1 };
  };
  Message.deleteMany = async (filter) => {
    assert.deepEqual(filter, { conversation: conversationId });
    return { deletedCount: 2 };
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      method: 'DELETE',
      headers: requestHeaders(trustedOrigin),
    });

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), {
      success: true,
      message: 'Conversation deleted successfully.',
    });
  } finally {
    Conversation.deleteOne = originalDeleteOne;
    Message.deleteMany = originalDeleteMany;
  }
});

test('conversation routes reject unauthenticated requests', async () => {
  const response = await fetch(`${baseUrl}/api/conversations`);

  assert.equal(response.status, 401);
});

test('conversation routes reject malformed ObjectIds before querying MongoDB', async () => {
  const originalFindOne = Conversation.findOne;
  Conversation.findOne = () => {
    throw new Error('Database must not be queried for an invalid ID.');
  };

  try {
    const response = await fetch(`${baseUrl}/api/conversations/not-an-object-id`, {
      headers: requestHeaders(),
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      success: false,
      message: 'A valid conversation ID is required.',
    });
  } finally {
    Conversation.findOne = originalFindOne;
  }
});

test('conversation routes reject empty, overlong, and otherwise invalid titles', async () => {
  const originalFindOneAndUpdate = Conversation.findOneAndUpdate;
  Conversation.findOneAndUpdate = () => {
    throw new Error('Database must not be queried for an invalid title.');
  };

  try {
    const emptyTitleResponse = await fetch(`${baseUrl}/api/conversations`, {
      method: 'POST',
      headers: { ...requestHeaders(trustedOrigin), 'content-type': 'application/json' },
      body: JSON.stringify({ title: '   ' }),
    });
    const overlongTitleResponse = await fetch(`${baseUrl}/api/conversations`, {
      method: 'POST',
      headers: { ...requestHeaders(trustedOrigin), 'content-type': 'application/json' },
      body: JSON.stringify({ title: ` ${'x'.repeat(121)} ` }),
    });
    const invalidUpdateResponse = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      method: 'PATCH',
      headers: { ...requestHeaders(trustedOrigin), 'content-type': 'application/json' },
      body: JSON.stringify({ title: '' }),
    });

    assert.equal(emptyTitleResponse.status, 400);
    assert.equal(overlongTitleResponse.status, 400);
    assert.equal(invalidUpdateResponse.status, 400);
    assert.equal(
      (await overlongTitleResponse.json()).message,
      'Title must be between 1 and 120 characters.',
    );
  } finally {
    Conversation.findOneAndUpdate = originalFindOneAndUpdate;
  }
});

test('conversation lookups and updates return 404 for conversations owned by another user', async () => {
  const originalFindOne = Conversation.findOne;
  const originalFindOneAndUpdate = Conversation.findOneAndUpdate;
  const originalDeleteOne = Conversation.deleteOne;
  const originalDeleteMany = Message.deleteMany;
  Conversation.findOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return null;
  };
  Conversation.findOneAndUpdate = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return null;
  };
  Conversation.deleteOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return { deletedCount: 0 };
  };
  Message.deleteMany = () => {
    throw new Error('Messages must not be deleted for a non-owned conversation.');
  };

  try {
    const getResponse = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      headers: requestHeaders(),
    });
    const updateResponse = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      method: 'PATCH',
      headers: { ...requestHeaders(trustedOrigin), 'content-type': 'application/json' },
      body: JSON.stringify({ title: 'Attempted change' }),
    });
    const deleteResponse = await fetch(`${baseUrl}/api/conversations/${conversationId}`, {
      method: 'DELETE',
      headers: requestHeaders(trustedOrigin),
    });

    assert.equal(getResponse.status, 404);
    assert.equal(updateResponse.status, 404);
    assert.equal(deleteResponse.status, 404);
  } finally {
    Conversation.findOne = originalFindOne;
    Conversation.findOneAndUpdate = originalFindOneAndUpdate;
    Conversation.deleteOne = originalDeleteOne;
    Message.deleteMany = originalDeleteMany;
  }
});

test('conversation pagination rejects invalid values and limits above 50', async () => {
  for (const query of ['?page=0', '?page=1.5', '?limit=51', '?limit=0']) {
    const response = await fetch(`${baseUrl}/api/conversations${query}`, {
      headers: requestHeaders(),
    });
    assert.equal(response.status, 400, query);
  }
});

test('conversation mutations and logout reject missing or untrusted origins', async () => {
  const createWithoutOrigin = await fetch(`${baseUrl}/api/conversations`, {
    method: 'POST',
    headers: { ...requestHeaders(), 'content-type': 'application/json' },
    body: JSON.stringify({}),
  });
  const createWithUntrustedOrigin = await fetch(`${baseUrl}/api/conversations`, {
    method: 'POST',
    headers: {
      ...requestHeaders('https://attacker.example'),
      'content-type': 'application/json',
    },
    body: JSON.stringify({}),
  });
  const logoutWithUntrustedOrigin = await fetch(`${baseUrl}/api/auth/logout`, {
    method: 'POST',
    headers: { origin: 'https://attacker.example' },
  });

  assert.equal(createWithoutOrigin.status, 403);
  assert.equal(createWithUntrustedOrigin.status, 403);
  assert.equal(logoutWithUntrustedOrigin.status, 403);
});

test('conversation list pagination rejects page values that overflow skip arithmetic', async () => {
  const response = await fetch(
    `${baseUrl}/api/conversations?page=9007199254740991&limit=50`,
    { headers: requestHeaders() },
  );

  assert.equal(response.status, 400);
});
