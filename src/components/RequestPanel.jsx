import React, { useMemo, useState } from 'react';
import KeyValueEditor from './KeyValueEditor.jsx';
import { activeEnvironment, variableMap, interpolate } from '../lib/workspace.js';

export default function RequestPanel({ request, workspace, onPatch, onSend, sending, onSaveAs }) {
  const [tab, setTab] = useState('params');
  const vars = useMemo(() => variableMap(activeEnvironment(workspace)), [workspace]);
  if (!request) return <main className="empty-state"><div className="empty-card"><h2>Forge your next API request</h2><p>Create or select a request from the left sidebar.</p></div></main>;
  const tabs = ['params','headers','body'];
  const patchRows = (field, rows) => onPatch({ [field]: rows });
  return <section className="request-panel">
    <div className="request-titlebar">
      <input className="request-name" value={request.name} onChange={(e) => onPatch({ name: e.target.value })} />
      <button className="ghost small" onClick={onSaveAs}>Save as copy</button>
    </div>
    <div className="request-line">
      <select className={`method-select method-${request.method.toLowerCase()}`} value={request.method} onChange={(e) => onPatch({ method: e.target.value })}>
        {['GET','POST','PUT','PATCH','DELETE','HEAD','OPTIONS'].map((m) => <option key={m}>{m}</option>)}
      </select>
      <input className="url-input" value={request.url} onChange={(e) => onPatch({ url: e.target.value })} placeholder="https://api.example.com/users" />
      <button className="send-btn" onClick={onSend} disabled={sending}>{sending ? 'Sending…' : 'Send'}</button>
    </div>
    <div className="resolved-url">Resolved: {interpolate(request.url, vars)}</div>
    <div className="tabs">
      {tabs.map((t) => <button key={t} className={tab===t?'active':''} onClick={()=>setTab(t)}>{t.toUpperCase()}</button>)}
    </div>
    <div className="tab-content">
      {tab === 'params' && <KeyValueEditor rows={request.params || []} onChange={(r)=>patchRows('params',r)} keyLabel="Parameter" valueLabel="Value" />}
      {tab === 'headers' && <KeyValueEditor rows={request.headers || []} onChange={(r)=>patchRows('headers',r)} keyLabel="Header" valueLabel="Value" />}
      {tab === 'body' && <div className="body-editor">
        <div className="body-toolbar"><select value={request.bodyType || 'json'} onChange={(e)=>onPatch({bodyType:e.target.value})}><option value="json">JSON</option><option value="text">Text</option><option value="none">None</option></select></div>
        <textarea className="code-editor" value={request.body || ''} disabled={request.bodyType==='none'} onChange={(e)=>onPatch({body:e.target.value})} spellCheck="false" placeholder={'{\n  "name": "Ada"\n}'} />
      </div>}
    </div>
  </section>;
}
