$ErrorActionPreference = "Stop"
Write-Host "[APIForge OS] Checking Node.js..." -ForegroundColor Cyan
node --version
npm --version
if (-not (Test-Path "node_modules")) {
  Write-Host "[APIForge OS] Installing dependencies..." -ForegroundColor Yellow
  npm install
}
Write-Host "[APIForge OS] Launching Vite + Electron..." -ForegroundColor Green
npm run dev
