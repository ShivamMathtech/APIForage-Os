export const uid = (prefix = 'id') => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export function activeEnvironment(workspace) {
  return workspace.environments?.find((e) => e.id === workspace.activeEnvironmentId) || workspace.environments?.[0] || null;
}

export function variableMap(environment) {
  return Object.fromEntries((environment?.variables || []).filter((v) => v.enabled !== false && v.key).map((v) => [v.key, String(v.value ?? '')]));
}

export function interpolate(input, vars = {}) {
  return String(input ?? '').replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (m, key) => Object.prototype.hasOwnProperty.call(vars, key) ? vars[key] : m);
}

export function prepareUrl(rawUrl, params = [], vars = {}) {
  const urlText = interpolate(rawUrl, vars);
  const enabled = params.filter((p) => p.enabled !== false && p.key);
  if (!enabled.length) return urlText;
  const url = new URL(urlText);
  for (const p of enabled) url.searchParams.set(interpolate(p.key, vars), interpolate(p.value, vars));
  return url.toString();
}

export function prepareHeaders(headers = [], vars = {}) {
  return headers.filter((h) => h.enabled !== false && h.key).map((h) => ({ ...h, key: interpolate(h.key, vars), value: interpolate(h.value, vars) }));
}

export function prettyBody(body, contentType = '') {
  const text = String(body ?? '');
  if (!text) return '';
  if (contentType.includes('json') || /^[\s]*[\[{]/.test(text)) {
    try { return JSON.stringify(JSON.parse(text), null, 2); } catch { return text; }
  }
  return text;
}

export function bytesLabel(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
