import React, { useMemo, useState } from 'react';
import { bytesLabel, prettyBody } from '../lib/workspace.js';

export default function ResponsePanel({ response }) {
  const [tab,setTab]=useState('body');
  const formatted = useMemo(()=>response?.ok ? prettyBody(response.body,response.contentType) : '',[response]);
  if (!response) return <section className="response-panel response-empty"><p>Response will appear here.</p></section>;
  if (!response.ok) return <section className="response-panel"><div className="response-error"><strong>Request failed</strong><p>{response.error}</p><small>{response.timeMs} ms</small></div></section>;
  return <section className="response-panel">
    <div className="response-meta"><strong className={response.status < 400 ? 'ok' : 'bad'}>{response.status} {response.statusText}</strong><span>{response.timeMs} ms</span><span>{bytesLabel(response.sizeBytes)}</span><span>{response.contentType || 'unknown content type'}</span></div>
    <div className="tabs compact"><button className={tab==='body'?'active':''} onClick={()=>setTab('body')}>BODY</button><button className={tab==='headers'?'active':''} onClick={()=>setTab('headers')}>HEADERS ({response.headers?.length || 0})</button></div>
    {tab==='body' ? <pre className="response-body">{formatted}</pre> : <div className="headers-list">{(response.headers||[]).map((h)=><div key={`${h.key}-${h.value}`}><strong>{h.key}</strong><span>{h.value}</span></div>)}</div>}
  </section>;
}
