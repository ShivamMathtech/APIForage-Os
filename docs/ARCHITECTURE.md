# APIForge OS Architecture

## Process model

```text
React Renderer (unprivileged)
        |
        | contextBridge / IPC
        v
Electron Main Process
   |         |          |
   |         |          +--> JSON workspace persistence
   |         +-------------> Embedded Express mock server
   +-----------------------> Node fetch HTTP execution
```

The renderer never receives direct Node.js access. `contextIsolation` is enabled and `nodeIntegration` is disabled. Only a narrow preload API is exposed.

## Modules

- **Request engine**: method, URL, environment substitution, params, headers, raw body, timeout, response timing and size.
- **Workspace store**: collections, requests, environments, history and mocks persisted under Electron `userData`.
- **OpenAPI importer**: reads JSON/YAML, extracts operations from `paths`, and creates request definitions.
- **Mock engine**: starts an Express server on loopback only (`127.0.0.1`) with user-defined method/path/status/delay/body.
- **Web preview**: localStorage + browser fetch fallback for UI development. Some targets will fail due to browser CORS; desktop mode is the intended product mode.

## Security boundaries

- `contextIsolation: true`
- `nodeIntegration: false`
- `sandbox: true`
- external window creation denied
- mock server binds loopback only
- response bodies treated as text, never executed
- no automatic execution of scripts from imported workspaces/OpenAPI files

## Next production steps

1. Credential vault backed by OS keychain.
2. Certificate controls and mTLS.
3. OAuth 2.0 / PKCE helper.
4. Multipart and binary response viewer.
5. GraphQL, SSE, WebSocket and gRPC transports.
6. Request test scripts in a hardened sandbox.
7. Team sync and encrypted cloud workspaces.
