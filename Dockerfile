# Base image: node:24-slim, pinned by digest for reproducible builds.
FROM node@sha256:57701ab7c5e907b8a28c043c4ae5dad66156fc2016bc05602f07d688cf2c0202 AS builder

WORKDIR /app

COPY package.json package-lock.json .npmrc ./
RUN npm ci --ignore-scripts --no-audit --no-fund

COPY tsconfig.json vite.config.ts ./
COPY public/ ./public/
COPY src/ ./src/

# Vite writes these into the browser code. They are public values, never secrets.
ARG VITE_API_BASE_URL
ARG VITE_FIREBASE_API_KEY
ARG VITE_FIREBASE_AUTH_DOMAIN
ARG VITE_FIREBASE_PROJECT_ID
ARG VITE_FIREBASE_APP_ID
RUN npm run build


# Base image: distroless/nodejs24-debian13:nonroot. It has Node.js, but no shell or npm.
FROM gcr.io/distroless/nodejs24-debian13@sha256:5fdb66b60fd1637afb585b529db7d4a3c58df77d6deecae93e6fb918844497fe AS runtime

WORKDIR /app

ENV NODE_ENV=production PORT=8080

# The build output contains the packages it needs, so there is no node_modules to copy.
COPY --from=builder /app/.output ./

USER nonroot

EXPOSE 8080

CMD ["server/index.mjs"]
