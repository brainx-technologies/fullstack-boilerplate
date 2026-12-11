# backend-postgres

NestJS 12 REST API with PostgreSQL (Prisma 7). It exposes the same API as `backend-mongo`, so the frontend works with either.

## Stack

| Concern         | Choice                                                                                 |
| --------------- | -------------------------------------------------------------------------------------- |
| Framework       | NestJS 12 (ESM, Express 5 adapter)                                                     |
| Database        | PostgreSQL via Prisma 7 (`@prisma/adapter-pg` driver adapter), migrations in `prisma/` |
| Auth            | JWT bearer tokens (`@nestjs/jwt`, `passport-jwt`), bcrypt password hashing             |
| Validation      | `class-validator` DTOs + global `ValidationPipe` (unknown fields rejected)             |
| Config          | `@nestjs/config` with a Zod schema (`src/config/env.validation.ts`)                    |
| API docs        | Swagger UI at `/api/docs` (`@nestjs/swagger` CLI plugin reads DTOs/comments)           |
| Health          | `@nestjs/terminus` at `/api/v1/health` (pings the database)                            |
| Security        | `helmet`, CORS allow-list, global rate limiting (`@nestjs/throttler`)                  |
| Tests           | Vitest (unit) + Supertest against a separate `<DB_NAME>_test` database (e2e)           |
| Lint and format | ESLint 10 flat config (typescript-eslint, sonarjs, security), Prettier                 |

## 1. Create the database

Any PostgreSQL 14+ works: local, Docker, or hosted (RDS, Neon, Supabase).

Create a login role and a database it owns, in `psql` as a superuser (`psql -d postgres`):

```sql
CREATE ROLE app_user WITH LOGIN CREATEDB PASSWORD 'choose-a-strong-password';
CREATE DATABASE app_db OWNER app_user;
```

`CREATEDB` lets `prisma migrate dev` create its temporary shadow database and lets the e2e tests create `app_db_test`. Production roles do not need it.

Then in `.env`: `DB_NAME=app_db`, `DB_USER=app_user`, `DB_PASSWORD=...`.

**Hosted databases:** set `DATABASE_URL` to the provider's connection string (it overrides the `DB_*` parts), or keep the parts and set `DB_SSL=true`.

## 2. Configure

```bash
cp .env.example .env   # or run `npm run setup` from the repo root
```

| Variable                                     | Purpose                                                    |
| -------------------------------------------- | ---------------------------------------------------------- |
| `NODE_ENV` | Required: `development`, `test` or `production` |
| `PORT`                                       | HTTP port (default `4001`)                                 |
| `API_PREFIX`                                 | Route prefix (default `api/v1`)                            |
| `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_SCHEMA` | Where the database is                                      |
| `DB_USER`, `DB_PASSWORD`                     | Credentials                                                |
| `DB_SSL`                                     | `true` to require TLS                                      |
| `DATABASE_URL`                               | Full connection string; overrides the parts above          |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD`    | Admin account created by `npm run db:seed`                 |
| `JWT_SECRET`                                 | Token signing secret; at least 32 characters in production |
| `JWT_EXPIRES_IN`                             | Token lifetime, e.g. `7d`, `12h`                           |
| `PASSWORD_RESET_EXPIRES_MINUTES`             | Reset link lifetime                                        |
| `FRONTEND_URL`                               | Used to build the reset link                               |
| `CORS_ORIGINS`                               | Comma-separated allowed origins                            |
| `TRUST_PROXY` | Number of reverse proxies in front of the API (`0` when exposed directly). Set it behind a load balancer so rate limits apply per client |
| `SWAGGER_ENABLED`                            | `true` to serve `/api/docs`                                |
| `THROTTLE_TTL_MS`, `THROTTLE_LIMIT`          | Global rate limit                                          |

The app validates these at startup and exits with a list of what is wrong. `.env.local` (git-ignored) overrides `.env`. The Prisma CLI reads the same files through `prisma.config.ts`, so migrations and the app always use the same database.

## 3. Migrate, seed and run

```bash
npm run prisma:migrate   # apply migrations (creates the tables)
npm run db:seed          # optional: create the admin from SEED_ADMIN_* in .env
npm run start:dev        # watch mode on http://localhost:4001
```

From the repo root the same commands are `npm run db:migrate`, `npm run db:seed`, and `npm run dev:postgres` (this API together with the frontend).

- API: `http://localhost:4001/api/v1`
- Swagger: `http://localhost:4001/api/docs`
- Health: `http://localhost:4001/api/v1/health`

## Scripts

| Script                   | What it does                                                                                                               |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------- |
| `start:dev`              | Run with watch mode                                                                                                        |
| `build` / `start:prod`   | Compile to `dist/` / run the compiled app                                                                                  |
| `lint`, `lint:fix`       | ESLint                                                                                                                     |
| `format`, `format:check` | Prettier                                                                                                                   |
| `typecheck`              | `tsc --noEmit`                                                                                                             |
| `test`                   | Unit tests (`src/**/*.spec.ts`)                                                                                            |
| `test:e2e`               | API tests against `<DB_NAME>_test` (created and migrated automatically). With `DATABASE_URL`, set `TEST_DATABASE_URL` too. |
| `prisma:migrate`         | Create and apply a migration after editing `prisma/schema.prisma` (`-- --name <change>`)                                   |
| `prisma:deploy`          | Apply existing migrations (CI and production)                                                                              |
| `prisma:generate`        | Regenerate the client (also runs on `npm install` and `build`)                                                             |
| `prisma:studio`          | Browse the data in Prisma Studio                                                                                           |
| `db:seed`                | Create or promote the admin from `SEED_ADMIN_*`                                                                            |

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

To make the first admin, set `SEED_ADMIN_EMAIL` and `SEED_ADMIN_PASSWORD` in `.env` and run `npm run db:seed`. It is safe to run again; it promotes an existing user with that email.

## Project structure

```
src/
  main.ts                 bootstrap
  setup-app.ts            prefix, helmet, CORS, validation, Swagger (shared with e2e tests)
  app.module.ts           config, rate limiting, global guards and error filter
  config/                 env schema and connection string builder (also used by prisma.config.ts)
  prisma/                 PrismaService (global, uses the pg driver adapter)
  generated/prisma/       generated Prisma client (git-ignored, created by `prisma generate`)
  common/                 decorators (@Public, @Roles, @CurrentUser), guards, filter, middleware, security helpers
  auth/                   signup, login, password reset, JWT strategy
  users/                  users API; UsersRepository (port) + PrismaUsersRepository
  health/                 health check
test/                     e2e tests
prisma/
  schema.prisma           data model
  migrations/             SQL migrations (commit these)
  seed.ts                 admin seed
prisma.config.ts          Prisma CLI config (schema path, migrations, connection URL)
```

**Changing the data model:** edit `prisma/schema.prisma`, run `npm run prisma:migrate -- --name <change>`, and commit the new folder in `prisma/migrations/`. In production, run `npm run prisma:deploy` before starting the new version.

**Adding a feature:** `npx nest g resource <name>` generates a module, controller and service. Routes are protected by default; add `@Public()` for open routes and `@Roles(Role.ADMIN)` for admin-only ones.

**Why a repository class:** services depend on the abstract `UsersRepository`, not on Prisma. `backend-mongo` has the same services, controllers and DTOs, and only swaps the repository. Follow the same pattern for new entities if you want to keep the two backends in sync.

## Before production

- Set a long random `JWT_SECRET`, `NODE_ENV=production`, and real `CORS_ORIGINS`; consider `SWAGGER_ENABLED=false`.
- Password reset links are only written to the log in development. Wire up an email provider in `AuthService.forgotPassword`.
- Tokens are stateless JWTs with no refresh or revoke list. Deactivating a user (`isActive: false`) blocks them on their next request.
