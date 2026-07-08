const STORAGE_KEY = 'apiforge.workspace.v1';

const fallbackWorkspace = {
  version: 1,
  activeEnvironmentId: 'env-local',
  environments: [{ id: 'env-local', name: 'Local', variables: [{ key: 'baseUrl', value: 'https://jsonplaceholder.typicode.com', enabled: true }] }],
  collections: [{ id: 'col-starter', name: 'Starter Collection', requests: [{ id: 'req-starter', name: 'Get Todo', method: 'GET', url: '{{baseUrl}}/todos/1', params: [], headers: [], bodyType: 'none', body: '' }] }],
  history: [],
  mocks: []
};

export function getBridge() {
  if (window.apiForge) return window.apiForge;
  return {
    isDesktop: false,
    async loadWorkspace() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || fallbackWorkspace; } catch { return fallbackWorkspace; } },
    async saveWorkspace(ws) { localStorage.setItem(STORAGE_KEY, JSON.stringify(ws)); return { ok: true }; },
    async sendRequest(req) {
      const started = performance.now();
      try {
        const res = await fetch(req.url, { method: req.method, headers: Object.fromEntries((req.headers || []).filter((h) => h.enabled !== false && h.key).map((h) => [h.key, h.value])), body: ['GET','HEAD'].includes(req.method) ? undefined : (req.body || undefined) });
        const body = await res.text();
        return { ok: true, status: res.status, statusText: res.statusText, timeMs: Math.round(performance.now()-started), sizeBytes: new TextEncoder().encode(body).length, contentType: res.headers.get('content-type') || '', headers: Array.from(res.headers.entries()).map(([key,value])=>({key,value})), body };
      } catch (e) { return { ok: false, error: `${e.message}. Browser preview may be blocked by CORS; use Electron desktop mode.`, timeMs: Math.round(performance.now()-started) }; }
    },
    async exportWorkspace(ws) { const blob = new Blob([JSON.stringify(ws,null,2)], {type:'application/json'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download='apiforge-workspace.json'; a.click(); URL.revokeObjectURL(a.href); return {ok:true}; },
    async importWorkspace(){ return null; }, async importOpenApi(){ return null; },
    async startMockServer(){ return {running:false,error:'Mock server requires Electron desktop mode'}; }, async stopMockServer(){ return {running:false}; }, async getMockStatus(){ return {running:false}; }
  };
}
