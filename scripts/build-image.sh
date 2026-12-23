#!/usr/bin/env bash
# Usage: scripts/build-image.sh <image tag>
# Builds the production image with the VITE_* values from the environment.
set -euo pipefail

build_args=()
for name in VITE_API_BASE_URL VITE_FIREBASE_API_KEY VITE_FIREBASE_AUTH_DOMAIN \
  VITE_FIREBASE_PROJECT_ID VITE_FIREBASE_APP_ID; do
  # An empty value would build fine and then break sign-in for every user.
  if [[ -z "${!name:-}" ]]; then
    echo "$name is not set. Add it to the GitHub Actions variables." >&2
    exit 1
  fi
  build_args+=(--build-arg "$name")
done

docker build "${build_args[@]}" --tag "$1" .
