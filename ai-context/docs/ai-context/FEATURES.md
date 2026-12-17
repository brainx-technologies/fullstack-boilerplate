# FEATURES: {{name}}

One row per feature. Paths are from the project folder. Add a row when a feature ships; keep it to one line each.

| Feature | Entry points | Main files | Tests | Shared deps touched |
|---|---|---|---|---|
| Sign up, log in, current user | `POST /auth/signup`, `POST /auth/login`, `GET /auth/me`; pages `/signup`, `/login` | `backend/src/auth/`, `frontend/src/features/auth/` | `backend/src/auth/auth.service.spec.ts`, `frontend/src/features/auth/pages/LoginPage.test.tsx`, backend e2e | users repository, `session.ts`, api client |
| Change and reset password | `PATCH /auth/change-password`, `POST /auth/forgot-password`, `POST /auth/reset-password`; pages `/forgot-password`, `/reset-password` | `backend/src/auth/`, `backend/src/common/security/`, `frontend/src/features/auth/` | auth service spec, backend e2e | users repository, `tokens.ts`, `password.ts` |
| Users (admin and self) | `GET /users` (admin), `GET /users/:id`, `PATCH /users/:id`, `DELETE /users/:id` (admin) | `backend/src/users/` | backend e2e | `RolesGuard`, users repository |
| Health check | `GET /health` (public, no rate limit) | `backend/src/health/` | backend e2e | database connection |
| Hello API | `GET /hello` (public) returns `{ "message": "Hello World from {{name}}" }` | `backend/src/hello/` | its unit and e2e tests | none |
| Landing page | `/` shows "Welcome to {{name}}" and the hello message | `frontend/src/pages/` | its component test | api client |

Not built yet: anything specific to {{name}}. The first features are added here.
