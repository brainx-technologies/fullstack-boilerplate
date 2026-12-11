# backend-mongo

NestJS 12 REST API with MongoDB (Mongoose 9). It exposes the same API as `backend-postgres`, so the frontend works with either.

## Stack

| Concern         | Choice                                                                       |
| --------------- | ---------------------------------------------------------------------------- |
| Framework       | NestJS 12 (ESM, Express 5 adapter)                                           |
| Database        | MongoDB via Mongoose 9 (`@nestjs/mongoose`)                                  |
| Auth            | JWT bearer tokens (`@nestjs/jwt`, `passport-jwt`), bcrypt password hashing   |
| Validation      | `class-validator` DTOs + global `ValidationPipe` (unknown fields rejected)   |
| Config          | `@nestjs/config` with a Zod schema (`src/config/env.validation.ts`)          |
| API docs        | Swagger UI at `/api/docs` (`@nestjs/swagger` CLI plugin reads DTOs/comments) |
| Health          | `@nestjs/terminus` at `/api/v1/health` (pings the database)                  |
| Security        | `helmet`, CORS allow-list, global rate limiting (`@nestjs/throttler`)        |
| Tests           | Vitest (unit) + Supertest with `mongodb-memory-server` (e2e)                 |
| Lint and format | ESLint 10 flat config (typescript-eslint, sonarjs, security), Prettier       |

## 1. Create the database

Any MongoDB 6+ works: local, Docker, or MongoDB Atlas.

**Local MongoDB without auth:** nothing to create. Leave `MONGO_USER` and `MONGO_PASSWORD` empty; the database is created on first write.

**Local MongoDB with a dedicated user** (recommended), in `mongosh`:

```js
use app_db
db.createUser({
  user: "app_user",
  pwd: "choose-a-strong-password",
  roles: [{ role: "readWrite", db: "app_db" }]
})
```

Then in `.env`: `MONGO_DB_NAME=app_db`, `MONGO_USER=app_user`, `MONGO_PASSWORD=...`, `MONGO_AUTH_SOURCE=app_db` (the database the user was created in).

**MongoDB Atlas:** create a database user in Atlas and set `MONGO_URI` to the `mongodb+srv://...` connection string. `MONGO_URI` overrides the individual `MONGO_*` parts; `MONGO_DB_NAME` still selects the database.

## 2. Configure

```bash
cp .env.example .env   # or run `npm run setup` from the repo root
```

| Variable                                            | Purpose                                                    |
| --------------------------------------------------- | ---------------------------------------------------------- |
| `NODE_ENV` | Required: `development`, `test` or `production` |
| `PORT`                                              | HTTP port (default `4000`)                                 |
| `API_PREFIX`                                        | Route prefix (default `api/v1`)                            |
| `MONGO_HOST`, `MONGO_PORT`, `MONGO_DB_NAME`         | Where the database is                                      |
| `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_AUTH_SOURCE` | Credentials (optional for a local DB without auth)         |
| `MONGO_URI`                                         | Full connection string; overrides the parts above          |
| `JWT_SECRET`                                        | Token signing secret; at least 32 characters in production |
| `JWT_EXPIRES_IN`                                    | Token lifetime, e.g. `7d`, `12h`                           |
| `PASSWORD_RESET_EXPIRES_MINUTES`                    | Reset link lifetime                                        |
| `FRONTEND_URL`                                      | Used to build the reset link                               |
| `CORS_ORIGINS`                                      | Comma-separated allowed origins                            |
| `TRUST_PROXY` | Number of reverse proxies in front of the API (`0` when exposed directly). Set it behind a load balancer so rate limits apply per client |
| `SWAGGER_ENABLED`                                   | `true` to serve `/api/docs`                                |
| `THROTTLE_TTL_MS`, `THROTTLE_LIMIT`                 | Global rate limit                                          |

The app validates these at startup and exits with a list of what is wrong. `.env.local` (git-ignored) overrides `.env`.

## 3. Run

```bash
npm run start:dev   # watch mode on http://localhost:4000
```

From the repo root, `npm run dev:mongo` starts this API together with the frontend.

- API: `http://localhost:4000/api/v1`
- Swagger: `http://localhost:4000/api/docs`
- Health: `http://localhost:4000/api/v1/health`

## Scripts

| Script                   | What it does                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------- |
| `start:dev`              | Run with watch mode                                                                         |
| `build` / `start:prod`   | Compile to `dist/` / run the compiled app                                                   |
| `lint`, `lint:fix`       | ESLint                                                                                      |
| `format`, `format:check` | Prettier                                                                                    |
| `typecheck`              | `tsc --noEmit`                                                                              |
| `test`                   | Unit tests (`src/**/*.spec.ts`)                                                             |
| `test:e2e`               | API tests against an in-memory MongoDB (`test/`). The first run downloads a MongoDB binary. |

## API

All routes are under `/api/v1`. Every route needs `Authorization: Bearer <token>` unless marked public.

| Method and path              | Access        | Notes                                                       |
| ---------------------------- | ------------- | ----------------------------------------------------------- |
| `POST auth/signup`           | public        | `{ name, email, password }`; always creates a `user`        |
| `POST auth/login`            | public        | Returns `{ user, accessToken }`                             |
| `GET auth/me`                | logged in     | Current user                                                |
| `PATCH auth/change-password` | logged in     | `{ currentPassword, newPassword }`                          |
| `POST auth/forgot-password`  | public        | Always the same response, so emails can't be probed         |
| `POST auth/reset-password`   | public        | `{ token, password }`; a token works once                   |
| `GET users`                  | admin         | `?page=1&limit=20`, returns `{ items, total, page, limit }` |
| `GET users/:id`              | self or admin |                                                             |
| `PATCH users/:id`            | self or admin | Only admins can change `role` or `isActive`                 |
| `DELETE users/:id`           | admin         |                                                             |
| `GET health`                 | public        | 503 when the database is down                               |

Errors always have the shape `{ statusCode, message, error, path, timestamp }`.

To make the first admin, sign up normally and then set `role: "admin"` on that user in the database (for example in `mongosh`: `db.users.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })`).

## Project structure

```
src/
  main.ts                 bootstrap
  setup-app.ts            prefix, helmet, CORS, validation, Swagger (shared with e2e tests)
  app.module.ts           config, rate limiting, global guards and error filter
  config/                 env schema and connection string builder
  database/               Mongoose connection
  common/                 decorators (@Public, @Roles, @CurrentUser), guards, filter, middleware, security helpers
  auth/                   signup, login, password reset, JWT strategy
  users/                  users API; UsersRepository (port) + MongoUsersRepository (Mongoose)
  health/                 health check
test/                     e2e tests
```

**Adding a feature:** `npx nest g resource <name>` generates a module, controller and service. Routes are protected by default; add `@Public()` for open routes and `@Roles(Role.ADMIN)` for admin-only ones.

**Why a repository class:** services depend on the abstract `UsersRepository`, not on Mongoose. `backend-postgres` has the same services, controllers and DTOs, and only swaps the repository. Follow the same pattern for new entities if you want to keep the two backends in sync.

## Before production

- Set a long random `JWT_SECRET`, `NODE_ENV=production`, and real `CORS_ORIGINS`; consider `SWAGGER_ENABLED=false`.
- Password reset links are only written to the log in development. Wire up an email provider in `AuthService.forgotPassword`.
- Tokens are stateless JWTs with no refresh or revoke list. Deactivating a user (`isActive: false`) blocks them on their next request.
