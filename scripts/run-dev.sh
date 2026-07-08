#!/usr/bin/env bash
set -euo pipefail
node --version
npm --version
if [[ ! -d node_modules ]]; then npm install; fi
npm run dev
