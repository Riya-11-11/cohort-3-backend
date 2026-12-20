import assert from "node:assert/strict";
import { once } from "node:events";
import { after, before, test } from "node:test";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-secret-that-is-at-least-32-characters";
process.env.COOKIE_SECURE = "false";
process.env.COOKIE_SAME_SITE = "lax";
process.env.FRONTEND_ORIGIN = "http://localhost:5173";

const [
  { createApp },
  { default: Conversation },
  { default: Message },
  { default: User },
  { createAuthToken },
] = await Promise.all([
  import("../src/app/app.js"),
  import("../src/models/conversation.model.js"),
  import("../src/models/message.model.js"),
  import("../src/models/user.model.js"),
  import("../src/services/auth.service.js"),
]);

const userId = "507f1f77bcf86cd799439011";
const conversationId = "507f1f77bcf86cd799439013";
const authCookie = `downboot_token=${createAuthToken(userId)}`;
const trustedOrigin = "http://localhost:5173";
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

before(async () => {
  User.findById = async (id) =>
    id === userId
      ? {
          id: userId,
          name: "Ada Lovelace",
          email: "ada@example.com",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }
      : null;
  server = createApp().listen(0);
  await once(server, "listening");
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  User.findById = originalUserFindById;
  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

test("message schema defines references, constrained roles, timestamps, and chronological index", () => {
  const message = new Message({
    conversation: conversationId,
    user: userId,
    role: "user",
    content: "  Hello  ",
  });
  const index = Message.schema
    .indexes()
    .find(
      ([fields]) =>
        fields.conversation === 1 && fields.createdAt === 1 && fields._id === 1,
    );

  assert.equal(message.content, "Hello");
  assert.equal(Message.schema.path("conversation").options.ref, "Conversation");
  assert.equal(Message.schema.path("user").options.ref, "User");
  assert.deepEqual(Message.schema.path("role").enumValues, [
    "user",
    "assistant",
  ]);
  assert.equal(Message.schema.options.timestamps.createdAt, true);
  assert.equal(Message.schema.options.timestamps.updatedAt, false);
  assert.ok(index);
});

test("message creation assigns the authenticated owner and user role and updates activity", async () => {
  const originalFindOne = Conversation.findOne;
  const originalUpdateOne = Conversation.updateOne;
  const originalSave = Message.prototype.save;
  const originalFind = Message.find;
  Conversation.findOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return { _id: conversationId };
  };
  Conversation.updateOne = async (filter, update) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    assert.ok(update.$set.updatedAt instanceof Date);
    return { matchedCount: 1 };
  };
  Message.prototype.save = async function saveWithoutDatabase() {
    this.createdAt = new Date("2026-01-01T00:00:00.000Z");
    return this;
  };
  Message.find = () => ({
    sort() {
      return this;
    },
    limit() {
      return this;
    },
    lean() {
      return Promise.resolve([]);
    },
  });

  try {
    const response = await fetch(
      `${baseUrl}/api/conversations/${conversationId}/messages`,
      {
        method: "POST",
        headers: {
          ...requestHeaders(trustedOrigin),
          "content-type": "application/json",
        },
        body: JSON.stringify({ content: "  Hello assistant  " }),
      },
    );
    const body = await response.json();

    assert.equal(response.status, 201);
    assert.equal(body.message.content, "Hello assistant");
    assert.equal(body.message.role, "user");
    assert.equal(body.message.user, userId);
    assert.equal(body.message.conversation, conversationId);
  } finally {
    Conversation.findOne = originalFindOne;
    Conversation.updateOne = originalUpdateOne;
    Message.prototype.save = originalSave;
    Message.find = originalFind;
  }
});

test("message retrieval verifies ownership, sorts chronologically, and paginates", async () => {
  const originalFindOne = Conversation.findOne;
  const originalFind = Message.find;
  const originalCountDocuments = Message.countDocuments;
  const messages = [{ _id: "first-message", role: "user", content: "Hello" }];
  Conversation.findOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return { _id: conversationId };
  };
  Message.find = (filter) => {
    assert.deepEqual(filter, { conversation: conversationId });
    return {
      sort(value) {
        assert.deepEqual(value, { createdAt: 1, _id: 1 });
        return this;
      },
      skip(value) {
        assert.equal(value, 2);
        return this;
      },
      limit(value) {
        assert.equal(value, 2);
        return Promise.resolve(messages);
      },
    };
  };
  Message.countDocuments = async (filter) => {
    assert.deepEqual(filter, { conversation: conversationId });
    return 5;
  };

  try {
    const response = await fetch(
      `${baseUrl}/api/conversations/${conversationId}/messages?page=2&limit=2`,
      { headers: requestHeaders() },
    );
    const body = await response.json();

    assert.equal(response.status, 200);
    assert.deepEqual(body.messages, messages);
    assert.deepEqual(body.pagination, {
      page: 2,
      limit: 2,
      total: 5,
      totalPages: 3,
    });
  } finally {
    Conversation.findOne = originalFindOne;
    Message.find = originalFind;
    Message.countDocuments = originalCountDocuments;
  }
});

test("message endpoints reject unauthenticated requests", async () => {
  const response = await fetch(
    `${baseUrl}/api/conversations/${conversationId}/messages`,
  );

  assert.equal(response.status, 401);
});

test("message endpoints reject malformed conversation IDs before database lookup", async () => {
  const originalFindOne = Conversation.findOne;
  Conversation.findOne = () => {
    throw new Error("Database must not be queried for an invalid ID.");
  };

  try {
    const response = await fetch(
      `${baseUrl}/api/conversations/not-an-object-id/messages`,
      {
        headers: requestHeaders(),
      },
    );
    assert.equal(response.status, 400);
  } finally {
    Conversation.findOne = originalFindOne;
  }
});

test("message creation and retrieval return 404 for nonexistent or non-owned conversations", async () => {
  const originalFindOne = Conversation.findOne;
  const originalMessageFind = Message.find;
  Conversation.findOne = async (filter) => {
    assert.deepEqual(filter, { _id: conversationId, user: userId });
    return null;
  };
  Message.find = () => {
    throw new Error(
      "Messages must not be queried for an unowned conversation.",
    );
  };

  try {
    const getResponse = await fetch(
      `${baseUrl}/api/conversations/${conversationId}/messages`,
      {
        headers: requestHeaders(),
      },
    );
    const postResponse = await fetch(
      `${baseUrl}/api/conversations/${conversationId}/messages`,
      {
        method: "POST",
        headers: {
          ...requestHeaders(trustedOrigin),
          "content-type": "application/json",
        },
        body: JSON.stringify({ content: "Hello" }),
      },
    );

    assert.equal(getResponse.status, 404);
    assert.equal(postResponse.status, 404);
  } finally {
    Conversation.findOne = originalFindOne;
    Message.find = originalMessageFind;
  }
});

test("message creation rejects empty, invalid, overlong content, and role spoofing", async () => {
  const originalFindOne = Conversation.findOne;
  Conversation.findOne = () => {
    throw new Error(
      "Conversation must not be queried for invalid message input.",
    );
  };

  try {
    const responses = await Promise.all([
      fetch(`${baseUrl}/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: {
          ...requestHeaders(trustedOrigin),
          "content-type": "application/json",
        },
        body: JSON.stringify({ content: "   " }),
      }),
      fetch(`${baseUrl}/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: {
          ...requestHeaders(trustedOrigin),
          "content-type": "application/json",
        },
        body: JSON.stringify({ content: 42 }),
      }),
      fetch(`${baseUrl}/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: {
          ...requestHeaders(trustedOrigin),
          "content-type": "application/json",
        },
        body: JSON.stringify({ content: "x".repeat(10001) }),
      }),
      fetch(`${baseUrl}/api/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: {
          ...requestHeaders(trustedOrigin),
          "content-type": "application/json",
        },
        body: JSON.stringify({ content: "Spoof", role: "assistant" }),
      }),
    ]);

    for (const response of responses) {
      assert.equal(response.status, 400);
    }
    assert.match((await responses[1].json()).message, /must be a string/);
    assert.match((await responses[3].json()).message, /Only the content field/);
  } finally {
    Conversation.findOne = originalFindOne;
  }
});

test("message retrieval rejects invalid pagination parameters", async () => {
  for (const query of ["?page=0", "?page=1.5", "?limit=51", "?limit=0"]) {
    const response = await fetch(
      `${baseUrl}/api/conversations/${conversationId}/messages${query}`,
      { headers: requestHeaders() },
    );
    assert.equal(response.status, 400, query);
  }
});

test("message creation rejects missing and untrusted origins", async () => {
  for (const origin of [undefined, "https://attacker.example"]) {
    const headers = {
      ...requestHeaders(origin),
      "content-type": "application/json",
    };
    const response = await fetch(
      `${baseUrl}/api/conversations/${conversationId}/messages`,
      {
        method: "POST",
        headers,
        body: JSON.stringify({ content: "Hello" }),
      },
    );
    assert.equal(response.status, 403);
  }
});
