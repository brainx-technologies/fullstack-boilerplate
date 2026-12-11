# Frontend

React single-page app for the fullstack boilerplate. It talks to either backend (`backend-mongo` or `backend-postgres`); both expose the same API under `/api/v1`.

## Stack

| Concern              | Library                                                         |
| -------------------- | --------------------------------------------------------------- |
| Build and dev server | Vite 8                                                          |
| UI                   | React 19, TypeScript 6 (strict)                                 |
| Routing              | React Router 8 (data router, lazy-loaded routes)                |
| Server state         | TanStack Query 5 (+ devtools in development)                    |
| HTTP                 | Axios (one shared client)                                       |
| Forms and validation | React Hook Form + Zod 4                                         |
| Styling              | Tailwind CSS 4 (`@tailwindcss/vite`, tokens in `src/index.css`) |
| Notifications        | React Toastify                                                  |
| Tests                | Vitest + Testing Library + jsdom                                |
| Lint and format      | ESLint 10 (flat config, typescript-eslint), Prettier            |

## Requirements

Node.js 22.22 or newer (the repo pins Node 24 in the root `.nvmrc`).

## Getting started

From the repo root, `npm run setup` installs every app and creates `.env` files from the examples. To work on the frontend alone:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev        # http://localhost:5173
```

## Choosing the backend

The app always calls the relative path `/api/v1`. In development, the Vite dev server proxies `/api` to a backend, so there is no CORS setup to worry about.

The proxy target is picked in this order:

1. `API_PROXY_TARGET`, set by the root scripts:
   - `npm run dev:mongo` uses `http://localhost:4000` (backend-mongo)
   - `npm run dev:postgres` uses `http://localhost:4001` (backend-postgres)
2. `VITE_API_PROXY_TARGET` in `frontend/.env`
3. `http://localhost:4000`

For a production build, set `VITE_API_BASE_URL` to the deployed API URL (for example `https://api.example.com/api/v1`) and make sure the backend's `CORS_ORIGINS` includes the frontend's domain.

## Environment variables

| Variable                | Default                 | Purpose                                                 |
| ----------------------- | ----------------------- | ------------------------------------------------------- |
| `VITE_APP_NAME`         | `App`                   | Shown in the header and used to namespace local storage |
| `VITE_API_BASE_URL`     | `/api/v1`               | Base path or full URL of the API                        |
| `VITE_API_PROXY_TARGET` | `http://localhost:4000` | Dev proxy target when running the frontend on its own   |

Everything prefixed with `VITE_` ends up in the browser bundle. Never put secrets in these variables.

## Scripts

| Script                            | What it does                         |
| --------------------------------- | ------------------------------------ |
| `npm run dev`                     | Start the dev server with hot reload |
| `npm run build`                   | Typecheck, then build to `dist/`     |
| `npm run preview`                 | Serve the production build locally   |
| `npm run lint` / `lint:fix`       | ESLint                               |
| `npm run format` / `format:check` | Prettier                             |
| `npm run typecheck`               | TypeScript project build check       |
| `npm run test` / `test:watch`     | Vitest                               |

## Folder structure

```
src/
  app/            providers (query client, toasts, error boundary) and the router
  components/
    guards/       ProtectedRoute, GuestRoute
    layout/       AppLayout, Header
    ui/           small reusable building blocks (FormField, ...)
  config/env.ts   typed access to VITE_* variables
  features/       one folder per feature
    auth/
      api.ts      request functions (use apiClient)
      hooks.ts    TanStack Query hooks (useLogin, useMe, ...)
      schemas.ts  Zod schemas and form types
      session.ts  token storage
      components/ feature-only components
      pages/      route components (+ tests next to them)
  lib/            api-client (axios instance, error helper), query-client
  pages/          pages that do not belong to a feature (Dashboard, NotFound)
  test/           test setup and render helpers
  types/api.ts    API contract shared with the backends
```

Import from `src` with the `@/` alias, for example `import { apiClient } from '@/lib/api-client'`.

## Adding a feature

1. Create `src/features/<name>/`.
2. Add request functions in `api.ts` using `apiClient`. Add response types to `src/types/api.ts` if they are part of the shared contract.
3. Wrap them in hooks in `hooks.ts` with `useQuery` / `useMutation`. Keep query keys in one object (see `authKeys` in `features/auth/hooks.ts`).
4. Add route components in `pages/` and register them in `src/app/router.tsx` with `lazy`, inside `ProtectedRoute` if they need a signed-in user.
5. Put a test next to the page (`*.test.tsx`) and use `renderWithProviders` from `src/test/render.tsx`.

## Auth and API errors

- After login or signup, the access token and user are stored in `localStorage` under `<app-name>.session`. The API client then sends `Authorization: Bearer <token>` on every request.
- If any request other than login or signup returns 401, the client clears the session and redirects to `/login`.
- Use `getErrorMessage(error)` from `@/lib/api-client` to turn API errors into readable text. Both backends return `{ statusCode, message, error, path, timestamp }`.

Trade-off: a token in `localStorage` is simple and works across domains, but any script running on the page can read it. For apps that handle sensitive data (healthcare, finance), switch to httpOnly, secure cookies set by the backend, and add CSRF protection.
