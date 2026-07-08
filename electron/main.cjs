const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs/promises');
const express = require('express');
const http = require('http');
const YAML = require('yaml');

let mainWindow;
let mockServer = null;
let mockStatus = { running: false, port: null, endpointCount: 0 };

const defaultWorkspace = () => ({
  version: 1,
  activeEnvironmentId: 'env-local',
  environments: [
    { id: 'env-local', name: 'Local', variables: [{ key: 'baseUrl', value: 'https://jsonplaceholder.typicode.com', enabled: true }] }
  ],
  collections: [
    {
      id: 'col-starter', name: 'Starter Collection',
      requests: [
        { id: 'req-starter', name: 'Get Todo', method: 'GET', url: '{{baseUrl}}/todos/1', params: [], headers: [], bodyType: 'none', body: '' }
      ]
    }
  ],
  history: [],
  mocks: [
    { id: 'mock-hello', method: 'GET', path: '/hello', status: 200, delayMs: 0, headers: [{ key: 'x-powered-by', value: 'APIForge OS', enabled: true }], body: '{\n  "message": "Hello from APIForge OS"\n}' }
  ]
});

function workspacePath() {
  return path.join(app.getPath('userData'), 'workspace.json');
}

async function readWorkspace() {
  try {
    const raw = await fs.readFile(workspacePath(), 'utf8');
    return JSON.parse(raw);
  } catch {
    return defaultWorkspace();
  }
}

async function writeWorkspace(workspace) {
  const safe = JSON.stringify(workspace, null, 2);
  await fs.mkdir(path.dirname(workspacePath()), { recursive: true });
  await fs.writeFile(workspacePath(), safe, 'utf8');
  return { ok: true };
}

function toHeaderObject(headers = []) {
  const out = {};
  for (const h of headers) {
    if (h && h.enabled !== false && h.key?.trim()) out[h.key.trim()] = String(h.value ?? '');
  }
  return out;
}

async function sendHttpRequest(request) {
  const controller = new AbortController();
  const timeoutMs = Math.max(1000, Math.min(Number(request.timeoutMs || 30000), 120000));
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  const started = performance.now();
  try {
    const init = {
      method: request.method || 'GET',
      headers: toHeaderObject(request.headers),
      signal: controller.signal,
      redirect: 'follow'
    };
    if (!['GET', 'HEAD'].includes(init.method.toUpperCase()) && request.body != null && request.body !== '') {
      init.body = String(request.body);
    }
    const response = await fetch(request.url, init);
    const arrayBuffer = await response.arrayBuffer();
    const bytes = Buffer.from(arrayBuffer);
    const contentType = response.headers.get('content-type') || '';
    const body = bytes.toString('utf8');
    return {
      ok: true,
      status: response.status,
      statusText: response.statusText,
      timeMs: Math.round(performance.now() - started),
      sizeBytes: bytes.length,
      contentType,
      headers: Array.from(response.headers.entries()).map(([key, value]) => ({ key, value })),
      body
    };
  } catch (error) {
    return {
      ok: false,
      error: error.name === 'AbortError' ? `Request timed out after ${timeoutMs} ms` : String(error.message || error),
      timeMs: Math.round(performance.now() - started)
    };
  } finally {
    clearTimeout(timeout);
  }
}

function normalizeMockPath(value) {
  const p = String(value || '/').trim();
  return p.startsWith('/') ? p : `/${p}`;
}

async function stopMockServer() {
  if (!mockServer) return mockStatus;
  await new Promise((resolve) => mockServer.close(resolve));
  mockServer = null;
  mockStatus = { running: false, port: null, endpointCount: 0 };
  return mockStatus;
}

async function startMockServer(config = {}) {
  await stopMockServer();
  const port = Math.max(1024, Math.min(Number(config.port || 5055), 65535));
  const endpoints = Array.isArray(config.endpoints) ? config.endpoints : [];
  const mockApp = express();
  mockApp.use(express.json({ limit: '1mb' }));
  mockApp.use(express.text({ type: '*/*', limit: '1mb' }));

  for (const endpoint of endpoints) {
    const method = String(endpoint.method || 'GET').toLowerCase();
    const routePath = normalizeMockPath(endpoint.path);
    if (typeof mockApp[method] !== 'function') continue;
    mockApp[method](routePath, async (req, res) => {
      const delay = Math.max(0, Math.min(Number(endpoint.delayMs || 0), 10000));
      if (delay) await new Promise((r) => setTimeout(r, delay));
      for (const h of endpoint.headers || []) {
        if (h.enabled !== false && h.key?.trim()) res.setHeader(h.key.trim(), String(h.value ?? ''));
      }
      res.status(Math.max(100, Math.min(Number(endpoint.status || 200), 599)));
      const raw = String(endpoint.body ?? '');
      try { res.json(JSON.parse(raw)); } catch { res.send(raw); }
    });
  }

  mockApp.use((req, res) => res.status(404).json({ error: 'No APIForge mock matched this route', method: req.method, path: req.path }));
  const server = http.createServer(mockApp);
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  mockServer = server;
  mockStatus = { running: true, port, endpointCount: endpoints.length, baseUrl: `http://127.0.0.1:${port}` };
  return mockStatus;
}

function requestsFromOpenApi(doc) {
  const baseUrl = doc?.servers?.[0]?.url || '';
  const items = [];
  const methods = ['get', 'post', 'put', 'patch', 'delete', 'head', 'options'];
  for (const [apiPath, pathItem] of Object.entries(doc?.paths || {})) {
    for (const method of methods) {
      const op = pathItem?.[method];
      if (!op) continue;
      items.push({
        id: `req-${Date.now()}-${items.length}`,
        name: op.summary || op.operationId || `${method.toUpperCase()} ${apiPath}`,
        method: method.toUpperCase(),
        url: `${baseUrl}${apiPath}`,
        params: [],
        headers: [{ key: 'Accept', value: 'application/json', enabled: true }],
        bodyType: 'json',
        body: method === 'get' || method === 'head' ? '' : '{\n  \n}'
      });
    }
  }
  return items;
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1520,
    height: 960,
    minWidth: 1100,
    minHeight: 700,
    backgroundColor: '#090d14',
    title: 'APIForge OS',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://') || url.startsWith('http://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  const devUrl = process.env.VITE_DEV_SERVER_URL;
  if (devUrl) mainWindow.loadURL(devUrl);
  else mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
}

app.whenReady().then(() => {
  ipcMain.handle('request:send', (_, req) => sendHttpRequest(req));
  ipcMain.handle('workspace:load', () => readWorkspace());
  ipcMain.handle('workspace:save', (_, ws) => writeWorkspace(ws));
  ipcMain.handle('workspace:export', async (_, ws) => {
    const result = await dialog.showSaveDialog({ title: 'Export APIForge Workspace', defaultPath: 'apiforge-workspace.json', filters: [{ name: 'JSON', extensions: ['json'] }] });
    if (result.canceled || !result.filePath) return { ok: false, canceled: true };
    await fs.writeFile(result.filePath, JSON.stringify(ws, null, 2), 'utf8');
    return { ok: true, filePath: result.filePath };
  });
  ipcMain.handle('workspace:import', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'JSON', extensions: ['json'] }] });
    if (result.canceled || !result.filePaths[0]) return null;
    return JSON.parse(await fs.readFile(result.filePaths[0], 'utf8'));
  });
  ipcMain.handle('openapi:import', async () => {
    const result = await dialog.showOpenDialog({ properties: ['openFile'], filters: [{ name: 'OpenAPI', extensions: ['json', 'yaml', 'yml'] }] });
    if (result.canceled || !result.filePaths[0]) return null;
    const filePath = result.filePaths[0];
    const raw = await fs.readFile(filePath, 'utf8');
    const doc = filePath.endsWith('.json') ? JSON.parse(raw) : YAML.parse(raw);
    return { title: doc?.info?.title || path.basename(filePath), requests: requestsFromOpenApi(doc) };
  });
  ipcMain.handle('mock:start', (_, cfg) => startMockServer(cfg));
  ipcMain.handle('mock:stop', () => stopMockServer());
  ipcMain.handle('mock:status', () => mockStatus);
  createWindow();
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});

app.on('window-all-closed', async () => {
  await stopMockServer();
  if (process.platform !== 'darwin') app.quit();
});
