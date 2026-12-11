---
diff_hash: 5713e2c6d8b5e9a1b02809c144aaf9dcfa1ce6b6cfbd5639b0943c27e699d7bd
reviewed_at: 2026-12-11T20:11:12Z
---

## Summary

Initial commit of the fullstack boilerplate: a Vite + React 19 + TypeScript frontend and two NestJS 12 backends with the same API (backend-mongo with Mongoose 9, backend-postgres with Prisma 7), plus root scripts that run the frontend against either backend. Stacks detected: NestJS (both backends, reviewed with nestjs.md) and React (frontend, reviewed with react.md). The repo root has no stack marker of its own; its scripts and config were reviewed with the general criteria.

Cross-app contract: the frontend types in frontend/src/types/api.ts (User, AuthResponse, MessageResponse, ApiError) match the response DTOs and the global exception filter shape in both backends. Both backends expose identical routes under /api/v1.

Four issues were found during this review and fixed before staging (listed as fixed below). One design trade-off remains open for a developer decision.

Verified after the fixes: `npm run check` (format, lint, typecheck, unit tests, build for all three apps) exits 0; e2e 7/7 for backend-mongo (in-memory MongoDB) and 7/7 for backend-postgres (local Postgres), including a new test that an old token is rejected after a password change. `npm audit` reports 0 vulnerabilities in every app.

Lock files, the generated SQL migrations and favicon.svg were skimmed only.

## Findings

### Critical (0)

### High (0)

### Medium (4)
- **backend-*/src/auth/strategies/jwt.strategy.ts:27** — Changing or resetting a password did not invalidate existing JWTs, so a stolen token kept working until expiry (default 7 days) even after the owner reset their password. *(security)*
  - status: fixed
  - dev_reasoning: N/A
  - ai_reasoning: Added passwordChangedAt (Mongo schema field; Postgres column via migration 20261211201023_add_password_changed_at). updatePassword sets it, and JwtStrategy rejects tokens whose iat is earlier than it. Covered by the new e2e test in both backends.
- **backend-*/src/config/env.validation.ts:14** — NODE_ENV defaulted to development. A production deploy that forgot to set it would skip the production JWT_SECRET length rule and write password reset links (live tokens) to the logs. *(security)*
  - status: fixed
  - dev_reasoning: N/A
  - ai_reasoning: NODE_ENV is now required and the app fails at boot when it is missing. .env.example already sets it, and vitest and the e2e helpers set NODE_ENV=test.
- **backend-*/src/setup-app.ts:12** — No trust proxy setting. Behind a load balancer every request has the proxy's IP, so the throttler (including the strict 10/min auth limit) would put all users in one bucket. *(correctness)*
  - status: fixed
  - dev_reasoning: N/A
  - ai_reasoning: Added a TRUST_PROXY env value (default 0) that sets Express "trust proxy". It is documented in .env.example and the README.
- **frontend/src/features/auth/session.ts:15** — The access token is kept in localStorage, so any XSS on the frontend origin can read it. An httpOnly cookie with CSRF protection would avoid this but changes the auth model of both backends. *(security)*
  - status: skipped
  - reason: Documented trade-off; httpOnly cookies listed as not included in the README. Accepted by the developer on 2026-12-12.
  - dev_reasoning: Documented trade-off; httpOnly cookies listed as not included in the README.
  - ai_reasoning: This is a deliberate trade-off and is documented in the root README (Conventions section), with httpOnly cookies listed under "not included". It is still a real exposure, so the developer must either accept it (skip with a reason) or change the token storage.

### Low (1)
- **backend-*/src/auth/auth.service.ts:41** — Login skipped bcrypt when the email didn't exist, so response time revealed whether an email was registered. *(security)*
  - status: fixed
  - dev_reasoning: N/A
  - ai_reasoning: Added verifyAgainstDummy (bcrypt compare against a fixed hash) for unknown emails, so both paths cost the same. Note that signup's 409 still reveals registered emails; that is normal for open signup.

## Reviewed files
- .editorconfig
- .gitattributes
- .gitignore
- .nvmrc
- .vscode/extensions.json
- .vscode/settings.json
- README.md
- backend-mongo/.env.example
- backend-mongo/.gitignore
- backend-mongo/.prettierignore
- backend-mongo/.prettierrc
- backend-mongo/README.md
- backend-mongo/eslint.config.mjs
- backend-mongo/nest-cli.json
- backend-mongo/package-lock.json
- backend-mongo/package.json
- backend-mongo/src/app.module.ts
- backend-mongo/src/auth/auth.controller.ts
- backend-mongo/src/auth/auth.module.ts
- backend-mongo/src/auth/auth.service.spec.ts
- backend-mongo/src/auth/auth.service.ts
- backend-mongo/src/auth/dto/auth-response.dto.ts
- backend-mongo/src/auth/dto/change-password.dto.ts
- backend-mongo/src/auth/dto/forgot-password.dto.ts
- backend-mongo/src/auth/dto/login.dto.ts
- backend-mongo/src/auth/dto/reset-password.dto.ts
- backend-mongo/src/auth/dto/signup.dto.ts
- backend-mongo/src/auth/strategies/jwt.strategy.ts
- backend-mongo/src/common/decorators/current-user.decorator.ts
- backend-mongo/src/common/decorators/public.decorator.ts
- backend-mongo/src/common/decorators/roles.decorator.ts
- backend-mongo/src/common/enums/role.enum.ts
- backend-mongo/src/common/filters/all-exceptions.filter.ts
- backend-mongo/src/common/guards/jwt-auth.guard.ts
- backend-mongo/src/common/guards/roles.guard.ts
- backend-mongo/src/common/middleware/request-logger.middleware.ts
- backend-mongo/src/common/security/password.ts
- backend-mongo/src/common/security/tokens.ts
- backend-mongo/src/common/types/authenticated-user.ts
- backend-mongo/src/config/database.config.ts
- backend-mongo/src/config/env.validation.ts
- backend-mongo/src/database/database.module.ts
- backend-mongo/src/health/health.controller.ts
- backend-mongo/src/health/health.module.ts
- backend-mongo/src/main.ts
- backend-mongo/src/setup-app.ts
- backend-mongo/src/users/dto/list-users-query.dto.ts
- backend-mongo/src/users/dto/update-user.dto.ts
- backend-mongo/src/users/entities/user.entity.ts
- backend-mongo/src/users/mongo-users.repository.ts
- backend-mongo/src/users/schemas/user.schema.ts
- backend-mongo/src/users/users.controller.ts
- backend-mongo/src/users/users.module.ts
- backend-mongo/src/users/users.repository.ts
- backend-mongo/src/users/users.service.ts
- backend-mongo/test/app.e2e-spec.ts
- backend-mongo/tsconfig.build.json
- backend-mongo/tsconfig.json
- backend-mongo/vitest.config.e2e.ts
- backend-mongo/vitest.config.ts
- backend-postgres/.env.example
- backend-postgres/.gitignore
- backend-postgres/.prettierignore
- backend-postgres/.prettierrc
- backend-postgres/README.md
- backend-postgres/eslint.config.mjs
- backend-postgres/nest-cli.json
- backend-postgres/package-lock.json
- backend-postgres/package.json
- backend-postgres/prisma.config.ts
- backend-postgres/prisma/migrations/20261211190426_init/migration.sql
- backend-postgres/prisma/migrations/20261211201023_add_password_changed_at/migration.sql
- backend-postgres/prisma/migrations/migration_lock.toml
- backend-postgres/prisma/schema.prisma
- backend-postgres/prisma/seed.ts
- backend-postgres/src/app.module.ts
- backend-postgres/src/auth/auth.controller.ts
- backend-postgres/src/auth/auth.module.ts
- backend-postgres/src/auth/auth.service.spec.ts
- backend-postgres/src/auth/auth.service.ts
- backend-postgres/src/auth/dto/auth-response.dto.ts
- backend-postgres/src/auth/dto/change-password.dto.ts
- backend-postgres/src/auth/dto/forgot-password.dto.ts
- backend-postgres/src/auth/dto/login.dto.ts
- backend-postgres/src/auth/dto/reset-password.dto.ts
- backend-postgres/src/auth/dto/signup.dto.ts
- backend-postgres/src/auth/strategies/jwt.strategy.ts
- backend-postgres/src/common/decorators/current-user.decorator.ts
- backend-postgres/src/common/decorators/public.decorator.ts
- backend-postgres/src/common/decorators/roles.decorator.ts
- backend-postgres/src/common/enums/role.enum.ts
- backend-postgres/src/common/filters/all-exceptions.filter.ts
- backend-postgres/src/common/guards/jwt-auth.guard.ts
- backend-postgres/src/common/guards/roles.guard.ts
- backend-postgres/src/common/middleware/request-logger.middleware.ts
- backend-postgres/src/common/security/password.ts
- backend-postgres/src/common/security/tokens.ts
- backend-postgres/src/common/types/authenticated-user.ts
- backend-postgres/src/config/database.config.ts
- backend-postgres/src/config/env.validation.ts
- backend-postgres/src/health/health.controller.ts
- backend-postgres/src/health/health.module.ts
- backend-postgres/src/main.ts
- backend-postgres/src/prisma/prisma.module.ts
- backend-postgres/src/prisma/prisma.service.ts
- backend-postgres/src/setup-app.ts
- backend-postgres/src/users/dto/list-users-query.dto.ts
- backend-postgres/src/users/dto/update-user.dto.ts
- backend-postgres/src/users/entities/user.entity.ts
- backend-postgres/src/users/prisma-users.repository.ts
- backend-postgres/src/users/users.controller.ts
- backend-postgres/src/users/users.module.ts
- backend-postgres/src/users/users.repository.ts
- backend-postgres/src/users/users.service.ts
- backend-postgres/test/app.e2e-spec.ts
- backend-postgres/test/global-setup.ts
- backend-postgres/test/test-env.ts
- backend-postgres/tsconfig.build.json
- backend-postgres/tsconfig.json
- backend-postgres/vitest.config.e2e.ts
- backend-postgres/vitest.config.ts
- docs/backend-best-practices.md
- docs/pr-compliance-checklist.yaml
- frontend/.env.example
- frontend/.gitignore
- frontend/.prettierignore
- frontend/.prettierrc
- frontend/README.md
- frontend/eslint.config.js
- frontend/index.html
- frontend/package-lock.json
- frontend/package.json
- frontend/public/favicon.svg
- frontend/src/app/providers.tsx
- frontend/src/app/router.tsx
- frontend/src/components/ErrorBoundary.tsx
- frontend/src/components/guards/GuestRoute.tsx
- frontend/src/components/guards/ProtectedRoute.tsx
- frontend/src/components/layout/AppLayout.tsx
- frontend/src/components/layout/Header.tsx
- frontend/src/components/ui/FormField.tsx
- frontend/src/config/env.ts
- frontend/src/features/auth/api.ts
- frontend/src/features/auth/components/AuthCard.tsx
- frontend/src/features/auth/hooks.ts
- frontend/src/features/auth/pages/ForgotPasswordPage.tsx
- frontend/src/features/auth/pages/LoginPage.test.tsx
- frontend/src/features/auth/pages/LoginPage.tsx
- frontend/src/features/auth/pages/ResetPasswordPage.tsx
- frontend/src/features/auth/pages/SignupPage.tsx
- frontend/src/features/auth/schemas.ts
- frontend/src/features/auth/session.ts
- frontend/src/index.css
- frontend/src/lib/api-client.ts
- frontend/src/lib/query-client.ts
- frontend/src/main.tsx
- frontend/src/pages/DashboardPage.tsx
- frontend/src/pages/NotFoundPage.tsx
- frontend/src/test/render.tsx
- frontend/src/test/setup.ts
- frontend/src/types/api.ts
- frontend/src/vite-env.d.ts
- frontend/tsconfig.app.json
- frontend/tsconfig.json
- frontend/tsconfig.node.json
- frontend/vite.config.ts
- package-lock.json
- package.json
- scripts/setup.mjs
