# DEPLOYMENT: {{name}}

No deployment is set up yet. This is what any deployment needs.

## Environment variable names (values stay in `.env` or the host's secret store)

- Backend (`backend/.env.example`): `NODE_ENV`, `PORT`, `API_PREFIX`, <!-- backend-postgres -->`DATABASE_URL` or `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SCHEMA`, `DB_SSL`, `TEST_DATABASE_URL`<!-- /backend-postgres --><!-- backend-mongo -->`MONGO_URI` or `MONGO_HOST`, `MONGO_PORT`, `MONGO_DB_NAME`, `MONGO_USER`, `MONGO_PASSWORD`, `MONGO_AUTH_SOURCE`<!-- /backend-mongo -->, `JWT_SECRET` (at least 32 characters in production), `JWT_EXPIRES_IN`, `PASSWORD_RESET_EXPIRES_MINUTES`, `FRONTEND_URL`, `CORS_ORIGINS`, `TRUST_PROXY`, `SWAGGER_ENABLED`, `THROTTLE_TTL_MS`, `THROTTLE_LIMIT`.
- Frontend (`frontend/.env.example`): `VITE_APP_NAME`, `VITE_API_BASE_URL`, `VITE_API_PROXY_TARGET`.

## Build and run

- Backend: `npm run build` then `npm run start:prod` (`node dist/main`).<!-- backend-postgres --> Apply migrations first: `npm run prisma:deploy`.<!-- /backend-postgres -->
- Frontend: `npm run build` produces static files in `dist/`; serve them from any static host.
- Set `VITE_API_BASE_URL` to the deployed API URL and put the frontend's origin in the backend's `CORS_ORIGINS`.

## Before production

- Strong `JWT_SECRET`, `SWAGGER_ENABLED=false` unless needed, `TRUST_PROXY` set when behind a load balancer, TLS to the database for hosted databases (`DB_SSL=true`).
