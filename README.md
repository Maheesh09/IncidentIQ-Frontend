# IncidentIQ

IncidentIQ correlates production alerts, logs, and deploys to help SRE teams identify root causes quickly.

## Development

```sh
npm install
npm run dev
```

Build for production with `npm run build`, then serve the result with `npm start`. Merging to `master` deploys to Cloud Run, see [docs/deploy.md](docs/deploy.md).

## API types

`src/lib/api-types.ts` is generated from the backend's OpenAPI schema. After a backend change, start the backend on port 8000 and run `npm run gen:api`, then `npm run typecheck` to see what the change breaks. Import types from `src/lib/api-models.ts`, which gives them short names.

## End-to-end test

One Playwright test signs up a user, verifies the email address, creates an organisation, and creates and revokes an API key. It starts the frontend, the backend and the Firebase Auth emulator by itself, and runs every night in CI.

To run it locally:

1. Clone the backend next to this folder, or set `BACKEND_DIR` to its path. Activate the Python environment it uses.
2. In the backend folder, start the test database: `docker compose --profile test up -d postgres-test`.
3. Once: `npx playwright install chromium`.
4. `npm run test:e2e`. Ports 3000 and 8000 must be free.
