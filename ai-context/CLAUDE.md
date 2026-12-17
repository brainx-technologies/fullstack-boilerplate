<!-- context-keeper:start -->
## {{name}}: project context (kept by aiflow)

**Stack:** React 19 + Vite 8 + TypeScript (frontend/) and NestJS 12 (backend/) on <!-- backend-mongo -->MongoDB (Mongoose 9)<!-- /backend-mongo --><!-- backend-postgres -->PostgreSQL (Prisma 7)<!-- /backend-postgres -->. Two independent git repos: `frontend/` and `backend/`. Local databases: `{{db_name}}` (development), `{{test_db_name}}` (tests).

**Verified commands** (run inside each repo; no root scripts):
- backend: `npm install` · `npm run start:dev` (port <!-- backend-mongo -->4000<!-- /backend-mongo --><!-- backend-postgres -->4001<!-- /backend-postgres -->) · `npm test` · `npm run test:e2e` · `npm run lint` · `npm run typecheck` · `npm run build`
- frontend: `npm install` · `npm run dev` (5173, proxies `/api`) · `npm test` · `npm run lint` · `npm run typecheck` · `npm run build`

**Folder map:** `backend/src/<feature>/` one NestJS module per feature (controller, service, DTOs, repository) · `backend/src/common/` guards, decorators, filters · `backend/src/config/` validated env · `frontend/src/features/<feature>/` api, hooks, schemas, pages · `frontend/src/components/` shared UI and guards · `frontend/src/lib/` axios and query clients.

**Where to look:** a new API endpoint: STACK.md "Backend" and the closest module (`backend/src/users/`) · a new page: STACK.md "Frontend" and `frontend/src/features/auth/` · how they connect: ARCHITECTURE.md · what exists: FEATURES.md.

**Top rules:** DTOs validate every input (global whitelist) · services depend on the repository port, never on the database client · every route is protected unless marked `@Public()` · the frontend calls only `/api/v1` through `lib/api-client.ts` · no `console.log`, no `any`.

**Context files** (docs/ai-context/): STACK.md (read when you change code or add a dependency) · ARCHITECTURE.md (read when a change crosses frontend and backend or touches shared code) · FEATURES.md (read to find where a feature lives) · DEPLOYMENT.md (read for env vars and builds) · LESSONS.md (read before a task in an area that has entries).

Before a task: read only the matching section of docs/ai-context/STACK.md, the feature's row in FEATURES.md, the nearest CLAUDE.md, and matching LESSONS.md entries. Grep before reading files. Feature: plan first, including every caller of the code you will change. Bug: reproduce, state the root cause, write a failing test, then fix.
After any feature, bug fix, or merge, or when I say "sync context": follow docs/ai-context/MAINTENANCE.md. Existing human rules win over it.
<!-- context-keeper:end -->
