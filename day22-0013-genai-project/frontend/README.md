# Downboot AI frontend

The React frontend communicates with the Express backend through the `/api` proxy configured in Vite. Start the backend with its environment configured and MongoDB running, then run `npm run dev` from this directory.

## Authentication

Registration and login use `POST /api/auth/register` and `POST /api/auth/login`. The backend sets the `downboot_token` HttpOnly cookie and returns a public user object; the frontend never reads or stores the JWT. On application startup, the frontend calls `GET /api/auth/me` to restore the current session. Logout calls `POST /api/auth/logout`.

The Axios client sends credentialed requests. Browser POST requests must include an `Origin` matching the backend's `FRONTEND_ORIGIN` setting. Missing or expired sessions receive `401` from the backend and are treated as unauthenticated; other session-check failures keep protected pages blocked and offer a retry.

The chat shell is protected by authentication. Conversation and message screens are not yet connected to their backend APIs.

## Development checks

- `npm run test` runs the frontend authentication integration tests.
- `npm run lint` runs Oxlint.
- `npm run build` creates the production frontend bundle.
