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
