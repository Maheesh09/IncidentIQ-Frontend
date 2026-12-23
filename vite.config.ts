import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig } from "vite";
import tsconfigPaths from "vite-tsconfig-paths";

const SECURITY_HEADERS = {
  "content-security-policy":
    "base-uri 'self'; form-action 'self'; frame-ancestors 'none'; object-src 'none'",
  // Google sign-in opens a popup and must be able to talk to it.
  "cross-origin-opener-policy": "same-origin-allow-popups",
  "permissions-policy": "camera=(), geolocation=(), microphone=()",
  "referrer-policy": "strict-origin-when-cross-origin",
  "strict-transport-security": "max-age=31536000",
  "x-content-type-options": "nosniff",
  "x-frame-options": "DENY",
};

export default defineConfig({
  plugins: [
    tsconfigPaths(),
    tanstackStart({ server: { entry: "server" } }),
    nitro({
      preset: "node-server",
      routeRules: { "/**": { headers: SECURITY_HEADERS } },
    }),
    react(),
    tailwindcss(),
  ],
});
