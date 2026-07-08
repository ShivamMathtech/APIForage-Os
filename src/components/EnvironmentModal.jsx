import React, { useState } from 'react';
import KeyValueEditor from './KeyValueEditor.jsx';
import { uid } from '../lib/workspace.js';

export default function EnvironmentModal({ workspace, onChange, onClose }) {
  const [selected,setSelected]=useState(workspace.activeEnvironmentId || workspace.environments?.[0]?.id);
  const env=workspace.environments.find((e)=>e.id===selected);
  const updateEnv=(patch)=>onChange({...workspace,environments:workspace.environments.map((e)=>e.id===selected?{...e,...patch}:e)});
  const add=()=>{const e={id:uid('env'),name:'New Environment',variables:[]};onChange({...workspace,environments:[...workspace.environments,e],activeEnvironmentId:e.id});setSelected(e.id)};
  return <div className="modal-backdrop"><div className="modal wide"><div className="modal-head"><h3>Environments</h3><button className="icon" onClick={onClose}>×</button></div><div className="env-layout"><div className="env-list">{workspace.environments.map((e)=><button className={e.id===selected?'active':''} key={e.id} onClick={()=>setSelected(e.id)}>{e.name}</button>)}<button className="ghost" onClick={add}>+ Add</button></div><div className="env-editor">{env && <><input className="title-input" value={env.name} onChange={(e)=>updateEnv({name:e.target.value})}/><label className="radio-line"><input type="radio" checked={workspace.activeEnvironmentId===env.id} onChange={()=>onChange({...workspace,activeEnvironmentId:env.id})}/> Active environment</label><KeyValueEditor rows={env.variables||[]} onChange={(rows)=>updateEnv({variables:rows})} keyLabel="Variable" valueLabel="Value" /></>}</div></div></div></div>;
}
