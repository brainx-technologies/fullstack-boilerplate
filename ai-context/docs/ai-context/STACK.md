# STACK: {{name}}

Two independent repos in one folder. Run every command inside the repo it belongs to (`cd backend && ...`). Node 24 (`.nvmrc`), npm.

## Frontend (frontend/)

- Vite 8, React 19, TypeScript 6 strict, React Router 8 (data router, lazy routes), TanStack Query 5, Axios, React Hook Form + Zod 4, Tailwind CSS 4 (tokens in `src/index.css`), React Toastify.
- Commands: `npm run dev` (5173) · `npm test` (Vitest, jsdom) · `npx vitest run <file>` · `npm run lint` · `npm run typecheck` (`tsc -b`) · `npm run format:check` · `npm run build`.
- Imports use the `@/` alias for `src/`.
- Layout: `src/features/<feature>/` holds `api.ts` (Axios calls), `hooks.ts` (TanStack Query hooks and a `<feature>Keys` object), `schemas.ts` (Zod), `components/`, `pages/`. Shared: `src/components/{layout,guards,ui}`, `src/lib/api-client.ts`, `src/lib/query-client.ts`, `src/config/env.ts`, `src/types/api.ts`.
- Pages are lazy routes in `src/app/router.tsx`: guests under `GuestRoute`, the rest under `ProtectedRoute` then `AppLayout`. Add a route there the same way as the existing ones.
- Env: `VITE_APP_NAME` (header and local storage key), `VITE_API_BASE_URL` (default `/api/v1`), `VITE_API_PROXY_TARGET` (dev proxy). Everything `VITE_` ships to the browser: no secrets.
- Tests sit next to the file (`LoginPage.test.tsx`); helpers in `src/test/render.tsx` (providers) and `src/test/setup.ts`.

## Backend (backend/)

- NestJS 12 on Express, TypeScript ESM: relative imports end in `.js`. JWT auth (Passport), `class-validator` DTOs, Swagger at `/api/docs`, Helmet, Throttler (rate limit), env validated with Zod in `src/config/env.validation.ts`.
- Commands: `npm run start:dev` · `npm test` (unit: `src/**/*.spec.ts`) · `npx vitest run <file>` · `npm run test:e2e` · `npm run lint` (ESLint with sonarjs and security) · `npm run typecheck` · `npm run format:check` · `npm run build`.
- API prefix `/api/v1`. Global `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`). Global guards: `ThrottlerGuard` then `JwtAuthGuard`, so a route is protected unless it has `@Public()`; `@Roles(Role.ADMIN)` limits it to admins. `@CurrentUser()` gives the signed-in user. Errors go through `AllExceptionsFilter`.
- Layout: `src/<feature>/` with `<feature>.module.ts`, `.controller.ts`, `.service.ts`, `dto/`, `entities/`, and a repository: an abstract `<feature>.repository.ts` (the port, used by services) plus the database implementation. `src/common/` (decorators, guards, filters, security helpers), `src/config/`.
- Test seams: unit tests mock the repository port; e2e (`test/app.e2e-spec.ts`) boots the real app with `setupApp` (same prefix, pipes and headers as production).
<!-- backend-mongo -->
- Database: MongoDB through Mongoose 9. Schemas in `src/<feature>/schemas/`, implementation `mongo-users.repository.ts`, connection in `src/database/database.module.ts`. Env: `MONGO_URI` (wins) or `MONGO_HOST/PORT/USER/PASSWORD/MONGO_DB_NAME`. Development database `{{db_name}}`.
- E2E tests use `mongodb-memory-server` (downloads a MongoDB binary on the first run), so they need no database and never touch `{{db_name}}`.
<!-- /backend-mongo -->
<!-- backend-postgres -->
- Database: PostgreSQL through Prisma 7 (`prisma/schema.prisma`, migrations in `prisma/migrations/`). The client is generated into `src/generated/prisma` (git-ignored; `npm install` and `npm run build` run `prisma generate`). Implementation `prisma-users.repository.ts`, service `src/prisma/prisma.service.ts`. Env: `DATABASE_URL` (wins) or `DB_HOST/PORT/USER/PASSWORD/DB_NAME/DB_SCHEMA`. Development database `{{db_name}}`, tests `{{test_db_name}}`.
- E2E tests (`test/global-setup.ts`, `test/test-env.ts`) run `prisma migrate deploy` on the test database, taken from `TEST_DATABASE_URL`, else `{{test_db_name}}`. They never use `{{db_name}}`.
- Prisma commands: `npm run prisma:migrate -- --name <change>` (create and apply) · `npm run prisma:deploy` (apply) · `npm run prisma:generate` · `npm run prisma:studio` · `npm run db:seed` (creates an admin from `SEED_ADMIN_EMAIL`/`SEED_ADMIN_PASSWORD`; empty = skip).
<!-- /backend-postgres -->

## Rules for changes

- New endpoint: add or extend a module in `src/<feature>/`; write the DTO with `class-validator` decorators; keep the controller thin and the rules in the service; mark it `@Public()` only when it must be open; add it to the module's `controllers`/`providers`; add a unit test and an e2e case.
- New data access: add the method to the abstract repository first, then to the database implementation. Services never import the database client (<!-- backend-mongo -->Mongoose<!-- /backend-mongo --><!-- backend-postgres -->Prisma<!-- /backend-postgres -->) directly.
<!-- backend-postgres -->
- After editing `prisma/schema.prisma`: `npm run prisma:migrate -- --name <change>` (writes a migration), commit the migration, `npm run prisma:generate`. Prisma has no rollback: make a change additive first (a new column with a default or allowed to be empty); never edit an applied migration.
<!-- /backend-postgres -->
<!-- backend-mongo -->
- After editing a Mongoose schema: there are no migrations. Keep changes backward compatible with documents already saved (new fields optional or defaulted), and add an index in the schema when a field is filtered or sorted on.
<!-- /backend-mongo -->
- New env var: add it to `src/config/env.validation.ts` and `.env.example` with a safe example value; never read `process.env` outside `src/config/`.
- New page: add it under `src/features/<feature>/pages/`, register a lazy route, call the API only through `src/lib/api-client.ts` from `api.ts`, wrap calls in TanStack Query hooks, validate forms with Zod, show loading, empty and error states.
- Changing a response shape: update the backend DTO or entity and `frontend/src/types/api.ts` together (see ARCHITECTURE.md, contract).
- No `any`, no `console.log` (ESLint errors), no secrets in code, logs or the frontend bundle. Run `lint`, `typecheck` and `test` in each repo you changed before you finish.

## Golden examples (copy these)

- A backend module: `backend/src/users/` (module, controller, service, DTOs, repository port and implementation).
- A DTO with validation: `backend/src/auth/dto/signup.dto.ts`.
- A public route and a protected route: `backend/src/auth/auth.controller.ts`.
- A frontend feature: `frontend/src/features/auth/` (api, hooks, schemas, pages, a test).
- A form with validation: `frontend/src/features/auth/pages/LoginPage.tsx`.
