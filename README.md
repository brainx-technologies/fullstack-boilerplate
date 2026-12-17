# fullstack-boilerplate

Starting point for new projects: a React frontend and a choice of two NestJS backends with the same API.

| App                 | Stack                                                                          | Port |
| ------------------- | ------------------------------------------------------------------------------ | ---- |
| `frontend/`         | Vite 8, React 19, TypeScript, Tailwind CSS 4, TanStack Query 5, React Router 8 | 5173 |
| `backend-mongo/`    | NestJS 12, MongoDB (Mongoose 9), JWT auth, Swagger                             | 4000 |
| `backend-postgres/` | NestJS 12, PostgreSQL (Prisma 7), JWT auth, Swagger                            | 4001 |

Each app is self-contained: its own `package.json`, lock file, `node_modules`, `.env` and config. You can move any of them into its own repository without changes. The root only holds scripts that run them.

Both backends implement the same API under `/api/v1` (auth, users, health), so the frontend works with either. A root script decides which one it talks to.

## Requirements

- Node.js 22.22.1 or newer (`.nvmrc` pins 24: run `nvm use`)
- npm 10 or newer
- MongoDB 6+ for `backend-mongo`, and/or PostgreSQL 14+ for `backend-postgres`

## Quick start

```bash
npm run setup
```

This installs dependencies in the root and in every app, and creates each app's `.env` from its `.env.example` (existing `.env` files are left alone). To set up only some apps: `npm run setup -- frontend backend-postgres`.

Then:

1. Create a database and fill in its credentials in the backend's `.env`. The steps are in [backend-mongo/README.md](backend-mongo/README.md) and [backend-postgres/README.md](backend-postgres/README.md).
2. PostgreSQL only: `npm run db:migrate`, then optionally `npm run db:seed` to create an admin.
3. Start the frontend with the backend you want:

```bash
npm run dev:mongo      # frontend + backend-mongo
npm run dev:postgres   # frontend + backend-postgres
```

Open http://localhost:5173. Swagger is at http://localhost:4000/api/docs (Mongo) or http://localhost:4001/api/docs (Postgres).

## How the backend is chosen

The frontend always calls the relative path `/api/v1`. In development the Vite dev server proxies `/api` to a backend:

- `npm run dev:mongo` sets `API_PROXY_TARGET=http://localhost:4000`
- `npm run dev:postgres` sets `API_PROXY_TARGET=http://localhost:4001`
- `npm run dev:web` (frontend alone) uses `VITE_API_PROXY_TARGET` from `frontend/.env`, or `http://localhost:4000`

Because the browser only ever talks to the Vite server, there is no CORS setup in development. For a production build, set `VITE_API_BASE_URL` in `frontend/.env` to the deployed API URL (for example `https://api.example.com/api/v1`) and add the frontend's origin to the backend's `CORS_ORIGINS`.

**Starting a project:** most projects need only one backend. Delete the folder you don't use and remove its scripts from the root `package.json`.

## Project context for AI tools

`ai-context/` is the starting project context (stack, commands, architecture, features) that aiflow's "Start from scratch" adjusts to the new app and saves as the project's first context version, so no separate analysis is needed. See [ai-context/README.md](ai-context/README.md) for the placeholders and markers. It is not part of a generated project.

## Root scripts

| Script                                                           | What it does                                                                       |
| ---------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| `setup`                                                          | Install everything and create `.env` files                                         |
| `dev:mongo` / `dev:postgres`                                     | Frontend + the chosen backend, in watch mode                                       |
| `dev:web`, `dev:api:mongo`, `dev:api:postgres`                   | One app on its own                                                                 |
| `build`, `build:web`, `build:api:mongo`, `build:api:postgres`    | Production builds                                                                  |
| `start:api:mongo`, `start:api:postgres`                          | Run a built backend                                                                |
| `lint`, `format`, `format:check`, `typecheck`                    | Run in all three apps                                                              |
| `test`                                                           | Unit tests in all three apps                                                       |
| `test:e2e`, `test:e2e:mongo`, `test:e2e:postgres`                | Backend API tests (Mongo uses an in-memory server; Postgres uses `<DB_NAME>_test`) |
| `check`                                                          | format check, lint, typecheck, test and build: run before opening a PR             |
| `db:migrate`, `db:deploy`, `db:generate`, `db:studio`, `db:seed` | Prisma commands for `backend-postgres`                                             |
| `lint:staged`                                                    | Lint and format only staged files                                                  |

Inside an app folder, the usual `npm run dev`, `npm run start:dev`, `npm test` and so on work as well.

## Repository layout

```
frontend/            React app (see frontend/README.md)
backend-mongo/       NestJS + MongoDB (see backend-mongo/README.md)
backend-postgres/    NestJS + PostgreSQL (see backend-postgres/README.md)
docs/                Backend best practices and PR checklist
ai-context/          Starting project context for aiflow (see above)
scripts/setup.mjs    Install and .env bootstrap
.vscode/             Shared editor settings and recommended extensions
.editorconfig, .gitattributes, .nvmrc
```

## Conventions

- **Environment:** commit `.env.example` only. Each app validates its env at startup. `.env.local` overrides `.env` for machine-specific values.
- **Code style:** Prettier (single quotes, trailing commas, 100 columns) and ESLint flat configs in each app. `.vscode/settings.json` formats on save and runs ESLint in all three folders.
- **Git hooks:** this repo installs none, so organization-wide hooks (`core.hooksPath`) keep working. To lint staged files yourself, run `npm run lint:staged`, or call it from your own pre-commit hook.
- **API contract:** `frontend/src/types/api.ts` mirrors the backend DTOs. When you change a response shape, update both backends (if you keep both) and that file. Swagger at `/api/docs` is the reference.
- **Auth:** JWT bearer tokens stored in `localStorage` by the frontend. This is simple and fine for many apps; for higher-risk apps consider httpOnly cookies and refresh tokens.

## Not included yet

Docker and docker-compose, CI workflows, email sending (reset links are only logged in development), refresh tokens, and a generated API client. Add them per project as needed.
