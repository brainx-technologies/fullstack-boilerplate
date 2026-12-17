# ARCHITECTURE: {{name}}

## Components

| Part | Folder | Runs on | Job |
|---|---|---|---|
| Frontend | `frontend/` | Vite dev server, port 5173 | React single-page app; the browser only ever talks to this server in development |
| Backend | `backend/` | <!-- backend-mongo -->port 4000<!-- /backend-mongo --><!-- backend-postgres -->port 4001<!-- /backend-postgres --> | REST API under `/api/v1`, JWT auth, Swagger at `/api/docs` |
| Database | local | <!-- backend-mongo -->MongoDB, database `{{db_name}}`<!-- /backend-mongo --><!-- backend-postgres -->PostgreSQL, databases `{{db_name}}` and `{{test_db_name}}`<!-- /backend-postgres --> | Users (and whatever features add) |

The two repos share nothing but the HTTP contract below. Each has its own `package.json`, lock file and `.env`.

## Request flow (login, end to end)

1. `LoginPage` validates the form with Zod and calls `useLogin` (`frontend/src/features/auth/hooks.ts`), which calls `login` in `api.ts`.
2. `lib/api-client.ts` sends `POST /api/v1/auth/login`. In development the Vite proxy forwards `/api` to the backend (`VITE_API_PROXY_TARGET`, default the backend's port); in production `VITE_API_BASE_URL` is the deployed API URL and the backend's `CORS_ORIGINS` must list the frontend origin.
3. Backend: Throttler, then `JwtAuthGuard` (skipped by `@Public()`), then the global `ValidationPipe` and `LoginDto`, then `AuthController` -> `AuthService` -> `UsersRepository` (the port) -> the database implementation.
4. The answer is `{ user, accessToken }`. The frontend stores it in `localStorage` (`<app>.session`, key from `VITE_APP_NAME`) and sends `Authorization: Bearer <token>` on every request. A 401 on any other endpoint clears the session and goes to `/login`.

## Frontend/backend contract

- Base path `/api/v1`. JSON in and out. Errors: `{ statusCode, message (string or string[]), error }`; the frontend turns them into text with `getErrorMessage` in `lib/api-client.ts`.
- Types live in `frontend/src/types/api.ts` (`User`, `Role`, `AuthResponse`, `MessageResponse`, `ApiError`) and must match the backend DTOs and entities. Change both sides together.
- Endpoints: see FEATURES.md.

## Domain model

`User`: `id`, `name`, `email` (unique, stored lowercased), password hash (never returned), `role` (`user` or `admin`), `isActive`, `lastLoginAt`, reset-token fields (hashed), `passwordChangedAt` (tokens issued before it are rejected), `createdAt`, `updatedAt`.
<!-- backend-postgres -->
Table `users` in `prisma/schema.prisma` (uuid ids, snake_case columns, index on `created_at`). Migrations in `prisma/migrations/`.
<!-- /backend-postgres -->
<!-- backend-mongo -->
Collection `users` in `src/users/schemas/user.schema.ts` (ObjectId ids exposed as strings; secret fields use `select: false`).
<!-- /backend-mongo -->

## Auth and roles

JWT access token only (no refresh token). Roles `user` and `admin`. Public signup always creates a `user`. Admins list, change role or active status of, and delete users; a user can read and edit only their own profile. Passwords are hashed in `src/common/security/password.ts`; reset tokens are random and stored hashed (`tokens.ts`).

## Ripple map (what breaks when it changes)

| Module | Used by | Risk when changed |
|---|---|---|
| `backend/src/users/users.repository.ts` (port) | `UsersService`, `AuthService`, the database implementation, unit test mocks | High: every implementation and mock must change with it |
| `backend/src/common/guards/*` and `decorators/*` | every controller | High: access control for all routes |
| `backend/src/config/env.validation.ts` | app start, `database.config.ts`, e2e setup | High: the app refuses to start on a bad schema |
| `backend/src/setup-app.ts` | `main.ts` and the e2e tests | Medium: prefix, validation and headers for all routes |
| `frontend/src/lib/api-client.ts` | every `features/*/api.ts` | High: auth header, 401 handling, error text |
| `frontend/src/features/auth/session.ts` | api client, route guards, hooks | High: sign-in state |
| `frontend/src/types/api.ts` | all features | Medium: must match the backend |
| `frontend/src/app/router.tsx` | all pages | Low: add routes only |

## Tests

Backend: unit tests beside the code (`*.spec.ts`, repository mocked) and `test/app.e2e-spec.ts` against the real app and a test database. Frontend: Vitest and Testing Library beside the component, rendered with `src/test/render.tsx`.
