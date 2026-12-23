import { defineConfig } from "vitest/config";

// Separate from vite.config.ts: unit tests do not need the TanStack Start server.
export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.{ts,tsx}"],
    env: { VITE_API_BASE_URL: "https://api.example.test" },
    unstubEnvs: true,
    unstubGlobals: true,
  },
});
