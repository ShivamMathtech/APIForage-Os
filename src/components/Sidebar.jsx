import React from 'react';

export default function Sidebar({ workspace, activeRequestId, onSelectRequest, onAddRequest, onAddCollection, onOpenEnvironments, onOpenMocks, onImportOpenApi }) {
  return <aside className="sidebar">
    <div className="brand"><div className="logo">AF</div><div><strong>APIForge OS</strong><small>Day 2 · API Workspace</small></div></div>
    <div className="side-actions">
      <button className="primary" onClick={onAddRequest}>+ New Request</button>
      <button className="ghost" onClick={onAddCollection}>+ Collection</button>
    </div>
    <div className="side-menu">
      <button onClick={onOpenEnvironments}>◉ Environments <span>{workspace.environments?.length || 0}</span></button>
      <button onClick={onOpenMocks}>⚡ Mock Server <span>{workspace.mocks?.length || 0}</span></button>
      <button onClick={onImportOpenApi}>⇩ Import OpenAPI</button>
    </div>
    <div className="section-title">COLLECTIONS</div>
    <div className="collections">
      {(workspace.collections || []).map((c) => <div className="collection" key={c.id}>
        <div className="collection-title">▾ {c.name}</div>
        {(c.requests || []).map((r) => <button key={r.id} className={`request-item ${r.id === activeRequestId ? 'active' : ''}`} onClick={() => onSelectRequest(r.id)}>
          <span className={`method method-${r.method.toLowerCase()}`}>{r.method}</span><span>{r.name}</span>
        </button>)}
      </div>)}
    </div>
  </aside>;
}
