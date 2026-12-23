import path from "node:path";

import { defineConfig, devices } from "@playwright/test";

import { BACKEND_URL, EMULATOR_URL, FIREBASE_PROJECT_ID, FRONTEND_URL } from "./e2e/settings";

const isCI = Boolean(process.env["CI"]);
const e2eDir = path.resolve("e2e");
const backendDir = path.resolve(process.env["BACKEND_DIR"] ?? "../IncidentIQ");
// By default the "postgres-test" service in the backend's docker-compose.yml.
const databaseUrl =
  process.env["E2E_DATABASE_URL"] ?? "postgresql+asyncpg://postgres@localhost:5434/incidentiq_test";

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  expect: { timeout: 10_000 },
  forbidOnly: isCI,
  reporter: isCI ? [["github"], ["list"]] : "list",
  use: { baseURL: FRONTEND_URL, trace: "retain-on-failure" },
  projects: [{ name: "chromium", use: devices["Desktop Chrome"] }],
  webServer: [
    {
      name: "Firebase emulator",
      command: `npx --yes firebase-tools@16.0.1 emulators:start --only auth --project ${FIREBASE_PROJECT_ID}`,
      cwd: e2eDir,
      url: EMULATOR_URL,
      timeout: 120_000,
      reuseExistingServer: !isCI,
    },
    {
      name: "Backend",
      command:
        "python -m alembic upgrade head && python -m uvicorn backend_for_tests:app --port 8000",
      cwd: backendDir,
      url: `${BACKEND_URL}/health`,
      // Never reuse one: it could be a backend that is connected to real services.
      reuseExistingServer: false,
      env: {
        PYTHONPATH: [backendDir, e2eDir].join(path.delimiter),
        DATABASE_URL: databaseUrl,
        FIREBASE_PROJECT_ID,
        CORS_ALLOWED_ORIGINS: JSON.stringify([FRONTEND_URL]),
        API_KEY_PEPPER: "only-for-local-end-to-end-tests-1",
        GEMINI_API_KEY: "unused",
      },
    },
    {
      name: "Frontend",
      command: "npm run dev -- --port 3000 --strictPort",
      url: `${FRONTEND_URL}/login`,
      reuseExistingServer: false,
      env: {
        VITE_API_BASE_URL: BACKEND_URL,
        VITE_FIREBASE_API_KEY: "unused",
        VITE_FIREBASE_AUTH_DOMAIN: "unused.example.invalid",
        VITE_FIREBASE_PROJECT_ID: FIREBASE_PROJECT_ID,
        VITE_FIREBASE_APP_ID: "unused",
      },
    },
  ],
});
