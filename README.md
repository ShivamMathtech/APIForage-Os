# APIForge OS — Day 2 of 20 Days, 20 Major Projects

A desktop-first API engineering workspace combining a REST client, collections, environments, request history, OpenAPI import and an embedded mock server.

## What is included

- REST methods: GET, POST, PUT, PATCH, DELETE, HEAD, OPTIONS
- URL query-parameter editor
- header editor
- raw JSON/text body editor
- `{{variable}}` environment interpolation
- response status, latency, byte size, content type, headers and formatted JSON
- persistent collections and requests
- persistent last 100 history records
- OpenAPI JSON/YAML import
- embedded Express mock server with method/path/status/delay/body
- workspace JSON export/import
- Electron desktop mode for CORS-independent request execution
- browser preview fallback for UI development
- secure preload bridge with context isolation
- Vitest unit tests
- Electron Builder configuration for Windows and Linux

## Tech stack

- Electron
- React
- Vite
- Express
- YAML
- Vitest

## Requirements

- Node.js 20.19+ recommended
- npm 10+

## Run in desktop development mode

For a reproducible install:

```bash
npm ci
npm run dev
```

Windows PowerShell helper:

```powershell
.\scripts\run-dev.ps1
```

This starts Vite on `127.0.0.1:5173`, waits for it, and launches Electron.

## Run web preview only

```bash
npm install
npm run dev:web
```

Open `http://127.0.0.1:5173`.

> Browser preview is useful for UI development. Requests to APIs without permissive CORS headers may fail. Desktop Electron mode is the intended API-client mode.

## First demo

The starter request is:

```text
GET {{baseUrl}}/todos/1
```

The default Local environment defines:

```text
baseUrl = https://jsonplaceholder.typicode.com
```

Click **Send**.

## Mock server demo

1. Open **Mock Server**.
2. Keep port `5055`.
3. Click **Start**.
4. Create a request:

```text
GET http://127.0.0.1:5055/hello
```

5. Click **Send**.

## OpenAPI import demo

In desktop mode choose **Import OpenAPI** and select:

```text
examples/openapi-demo.yaml
```

A new collection is created from the API operations.

## Production build

```bash
npm run build
```

## Package desktop installers

```bash
npm run dist
```

Artifacts are written under `release/`.

## Test

```bash
npm test
```

## Full validation

```bash
npm run check
```

## Project structure

```text
APIForge_OS_Day2/
├── electron/
│   ├── main.cjs
│   └── preload.cjs
├── src/
│   ├── components/
│   ├── lib/
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── docs/
│   └── ARCHITECTURE.md
├── examples/
│   └── openapi-demo.yaml
├── package.json
├── vite.config.js
└── README.md
```

## Security note

This is a serious MVP, not a full replacement for mature API clients. Do not store production secrets in workspace variables yet. A production version should use the OS keychain and a credential vault.

## Troubleshooting

See `TROUBLESHOOTING.md`, including the Windows fix for `vite is not recognized`.

## License

MIT
