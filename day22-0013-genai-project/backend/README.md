# Downboot AI backend

## Environment

Copy `.env.example` to `.env` and set values for your environment. Never commit `.env`.

| Variable | Required | Description |
| --- | --- | --- |
| `NODE_ENV` | No | Runtime mode; defaults to `development`. Cookies are secure by default in production. |
| `PORT` | No | HTTP port; defaults to `5000`. |
| `MONGODB_URI` | Yes | MongoDB connection string. |
| `JWT_SECRET` | Yes | Random signing secret of at least 32 characters. Keep it private. |
| `JWT_EXPIRES_IN_SECONDS` | No | JWT lifetime, from 300 to 2,592,000 seconds; defaults to 604,800 (7 days). |
| `FRONTEND_ORIGIN` | No | Exact frontend origin allowed by credentialed CORS; defaults to `http://localhost:5173`. |
| `COOKIE_SECURE` | No | Set `true` when serving over HTTPS; required in production and with `COOKIE_SAME_SITE=none`. |
| `COOKIE_SAME_SITE` | No | `lax`, `strict`, or `none`; defaults to `lax`. Cross-site cookies require `none` and HTTPS. |

Use a unique, cryptographically random `JWT_SECRET` in each deployed environment. When deploying behind a reverse proxy, configure Express to trust only that proxy so IP-based rate limiting receives the correct client address.

## Authentication API

All endpoints are prefixed with `/api/auth`. Authentication uses the `downboot_token` HttpOnly cookie; send requests from the configured frontend with credentials enabled. Register and login set the cookie, while logout clears it.

### `POST /api/auth/register`

Creates an account and starts a session.

```json
{ "name": "Ada Lovelace", "email": "ada@example.com", "password": "a-strong-password" }
```

Returns `201` with `{ "success": true, "user": { "id", "name", "email", "createdAt", "updatedAt" } }`. Duplicate email returns `409`; invalid input returns `400`.

### `POST /api/auth/login`

```json
{ "email": "ada@example.com", "password": "a-strong-password" }
```

Returns `200` with the public user object and sets the session cookie. Invalid credentials return `401`.

### `POST /api/auth/logout`

Clears the session cookie and returns `200`. The endpoint is safe to call when already logged out.

### `GET /api/auth/me`

Requires the session cookie. Returns `200` with the authenticated public user or `401` when the session is missing, invalid, expired, or its account no longer exists.

Authentication routes are limited to 10 requests per IP in a 15-minute window. Passwords and JWTs are never returned in API response bodies.

## Conversation API

All conversation endpoints are prefixed with `/api/conversations` and require the authenticated `downboot_token` cookie. Registration, login, logout, and state-changing conversation requests must include an `Origin` header exactly matching `FRONTEND_ORIGIN`; missing or untrusted origins receive `403`. This origin check is CSRF protection in addition to CORS, not a replacement for it.

Conversation objects contain `_id`, `user`, `title`, `createdAt`, and `updatedAt`. Titles are trimmed and must contain 1–120 characters.

### `POST /api/conversations`

Creates an empty conversation. The title is optional and defaults to `New chat`.
The request body may be omitted entirely.

```json
{ "title": "Project ideas" }
```

Returns `201` with `{ "success": true, "conversation": { "_id", "user", "title", "createdAt", "updatedAt" } }`.

### `GET /api/conversations`

Returns only the current user's conversations, ordered by most recently updated. `page` defaults to `1`; `limit` defaults to `20` and must be between `1` and `50`.

```text
GET /api/conversations?page=1&limit=20
```

Returns `200` with `{ "success": true, "conversations": [...], "pagination": { "page", "limit", "total", "totalPages" } }`.

### `GET /api/conversations/:conversationId`

Returns the requested owned conversation with `200` and `{ "success": true, "conversation": { ... } }`. Invalid IDs return `400`; missing or non-owned conversations return `404`.

### `PATCH /api/conversations/:conversationId`

Updates a conversation title. The body must contain only `title`.

```json
{ "title": "Updated title" }
```

Returns `200` with `{ "success": true, "conversation": { ... } }`. Invalid IDs or titles return `400`; missing or non-owned conversations return `404`.

### `DELETE /api/conversations/:conversationId`

Deletes only a conversation owned by the authenticated user and its messages. Returns `200` with `{ "success": true, "message": "Conversation deleted successfully." }`. Invalid IDs return `400`; missing or non-owned conversations return `404`.

Unauthenticated conversation requests return `401`; invalid pagination parameters return `400`. Errors use `{ "success": false, "message": "..." }`.

## Message API

Message endpoints are nested under `/api/conversations/:conversationId` and require the authenticated `downboot_token` cookie. Creating a message also requires an `Origin` header exactly matching `FRONTEND_ORIGIN`. Message content is trimmed and must contain 1–10,000 characters. Clients may create only user messages; the server assigns the role and authenticated user.

### `POST /api/conversations/:conversationId/messages`

Creates a user message in a conversation owned by the authenticated user.

```json
{ "content": "What is the difference between HTTP and HTTPS?" }
```

Returns `201` with:

```json
{
  "success": true,
  "message": {
    "_id": "507f1f77bcf86cd799439014",
    "conversation": "507f1f77bcf86cd799439013",
    "user": "507f1f77bcf86cd799439011",
    "role": "user",
    "content": "What is the difference between HTTP and HTTPS?",
    "createdAt": "2026-01-01T00:00:00.000Z"
  }
}
```

The conversation activity timestamp is updated after message creation, so the conversation appears among recently active conversations.

### `GET /api/conversations/:conversationId/messages`

Returns messages for an owned conversation in chronological order. `page` defaults to `1`; `limit` defaults to `20` and must be between `1` and `50`.

```text
GET /api/conversations/507f1f77bcf86cd799439013/messages?page=1&limit=20
```

Returns `200` with `{ "success": true, "messages": [...], "pagination": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 } }`.

Unauthenticated requests return `401`; missing or non-owned conversations return `404`; invalid conversation IDs, content, or pagination return `400`. Untrusted or missing origins on message creation return `403`. Errors use `{ "success": false, "message": "..." }`.

## Development

Run `npm test` for the focused model, request validation, CORS, authentication, conversation, pagination, and origin-protection tests. Conversation HTTP tests mock Mongoose model operations; they do not connect to MongoDB. Start the server with `npm run dev` after setting the environment values and starting MongoDB.
