# Troubleshooting

## `'vite' is not recognized`

Run commands from the project root where `package.json` exists:

```powershell
npm ci
npm run dev
```

If dependencies are damaged:

```powershell
Remove-Item -Recurse -Force node_modules -ErrorAction SilentlyContinue
npm cache verify
npm ci
npm run dev
```

Do not install Vite globally. This project declares Vite locally and `npm run` resolves the local binary.

## Electron runtime download fails

The first desktop launch can require downloading the Electron runtime. Check proxy/firewall access, then run:

```powershell
Remove-Item -Recurse -Force node_modules\electron -ErrorAction SilentlyContinue
npm ci
npm run dev
```

## Browser preview request fails with CORS

This is expected for APIs that do not allow browser origins. Use desktop mode:

```powershell
npm run dev
```

The Electron main process performs the request instead of the browser renderer.

## Port 5173 already in use

Close the existing Vite process or identify it on Windows:

```powershell
netstat -ano | findstr :5173
```

Then terminate the relevant PID if appropriate:

```powershell
taskkill /PID <PID> /F
```

## Mock server port 5055 already in use

Open the Mock Server panel and choose another port such as `5056`.
