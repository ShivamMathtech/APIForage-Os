import React, { useEffect, useMemo, useRef, useState } from 'react';
import Sidebar from './components/Sidebar.jsx';
import RequestPanel from './components/RequestPanel.jsx';
import ResponsePanel from './components/ResponsePanel.jsx';
import EnvironmentModal from './components/EnvironmentModal.jsx';
import MockModal from './components/MockModal.jsx';
import { getBridge } from './lib/browserBridge.js';
import { activeEnvironment, variableMap, interpolate, prepareHeaders, prepareUrl, uid } from './lib/workspace.js';

const bridge = getBridge();

export default function App() {
  const [workspace,setWorkspace]=useState(null); const [activeRequestId,setActiveRequestId]=useState(null); const [response,setResponse]=useState(null); const [sending,setSending]=useState(false); const [modal,setModal]=useState(null); const [toast,setToast]=useState('');
  const saveTimer=useRef(null);
  useEffect(()=>{bridge.loadWorkspace().then((ws)=>{setWorkspace(ws);setActiveRequestId(ws.collections?.[0]?.requests?.[0]?.id || null)})},[]);
  useEffect(()=>{if(!workspace)return;clearTimeout(saveTimer.current);saveTimer.current=setTimeout(()=>bridge.saveWorkspace(workspace),350);return()=>clearTimeout(saveTimer.current)},[workspace]);
  useEffect(()=>{if(!toast)return;const t=setTimeout(()=>setToast(''),2600);return()=>clearTimeout(t)},[toast]);
  const activeRequest=useMemo(()=>workspace?.collections.flatMap((c)=>c.requests||[]).find((r)=>r.id===activeRequestId)||null,[workspace,activeRequestId]);
  const patchRequest=(patch)=>setWorkspace((ws)=>({...ws,collections:ws.collections.map((c)=>({...c,requests:(c.requests||[]).map((r)=>r.id===activeRequestId?{...r,...patch}:r)}))}));
  const send=async()=>{if(!activeRequest)return;setSending(true);setResponse(null);try{const vars=variableMap(activeEnvironment(workspace));const url=prepareUrl(activeRequest.url,activeRequest.params,vars);const headers=prepareHeaders(activeRequest.headers,vars);let body=activeRequest.bodyType==='none'?'':interpolate(activeRequest.body,vars);if(activeRequest.bodyType==='json' && body && !headers.some((h)=>h.key.toLowerCase()==='content-type')) headers.push({key:'Content-Type',value:'application/json',enabled:true});const res=await bridge.sendRequest({method:activeRequest.method,url,headers,body,timeoutMs:30000});setResponse(res);const item={id:uid('hist'),at:new Date().toISOString(),name:activeRequest.name,method:activeRequest.method,url,status:res.status||0,timeMs:res.timeMs||0};setWorkspace((ws)=>({...ws,history:[item,...(ws.history||[])].slice(0,100)}));}catch(error){setResponse({ok:false,error:String(error.message||error),timeMs:0})}finally{setSending(false)}};
  const addRequest=()=>{const req={id:uid('req'),name:'Untitled Request',method:'GET',url:'https://jsonplaceholder.typicode.com/todos/1',params:[],headers:[],bodyType:'none',body:''};setWorkspace((ws)=>{const cols=ws.collections.length?ws.collections:[{id:uid('col'),name:'My Collection',requests:[]}];return{...ws,collections:cols.map((c,i)=>i===0?{...c,requests:[...(c.requests||[]),req]}:c)}});setActiveRequestId(req.id);setResponse(null)};
  const addCollection=()=>{const name=prompt('Collection name','New Collection');if(!name)return;setWorkspace((ws)=>({...ws,collections:[...ws.collections,{id:uid('col'),name,requests:[]}]}))};
  const saveAs=()=>{if(!activeRequest)return;const copy={...activeRequest,id:uid('req'),name:`${activeRequest.name} Copy`};setWorkspace((ws)=>({...ws,collections:ws.collections.map((c,i)=>i===0?{...c,requests:[...(c.requests||[]),copy]}:c)}));setActiveRequestId(copy.id)};
  const importOpenApi=async()=>{const data=await bridge.importOpenApi();if(!data){setToast(bridge.isDesktop?'Import canceled':'OpenAPI file import requires desktop mode');return}const c={id:uid('col'),name:data.title||'Imported API',requests:data.requests||[]};setWorkspace((ws)=>({...ws,collections:[...ws.collections,c]}));setToast(`Imported ${c.requests.length} requests`)};
  const exportWs=async()=>{await bridge.exportWorkspace(workspace);setToast('Workspace exported')};
  const importWs=async()=>{const ws=await bridge.importWorkspace();if(ws){setWorkspace(ws);setActiveRequestId(ws.collections?.[0]?.requests?.[0]?.id||null);setToast('Workspace imported')}};
  if(!workspace)return <div className="loading">Loading APIForge OS…</div>;
  return <div className="app-shell">
    <Sidebar workspace={workspace} activeRequestId={activeRequestId} onSelectRequest={(id)=>{setActiveRequestId(id);setResponse(null)}} onAddRequest={addRequest} onAddCollection={addCollection} onOpenEnvironments={()=>setModal('env')} onOpenMocks={()=>setModal('mock')} onImportOpenApi={importOpenApi}/>
    <div className="workspace-area">
      <header className="topbar"><div><span className="desktop-dot"></span>{bridge.isDesktop?'Desktop Mode':'Web Preview'}</div><div className="top-actions"><button className="ghost small" onClick={importWs}>Import Workspace</button><button className="ghost small" onClick={exportWs}>Export</button></div></header>
      <div className="main-grid"><RequestPanel request={activeRequest} workspace={workspace} onPatch={patchRequest} onSend={send} sending={sending} onSaveAs={saveAs}/><ResponsePanel response={response}/></div>
      <footer className="statusbar"><span>{workspace.collections.length} collections</span><span>{workspace.history?.length||0} history entries</span><span>Environment: {activeEnvironment(workspace)?.name||'None'}</span></footer>
    </div>
    {modal==='env'&&<EnvironmentModal workspace={workspace} onChange={setWorkspace} onClose={()=>setModal(null)}/>} {modal==='mock'&&<MockModal workspace={workspace} onChange={setWorkspace} onClose={()=>setModal(null)} bridge={bridge}/>} {toast&&<div className="toast">{toast}</div>}
  </div>;
}
