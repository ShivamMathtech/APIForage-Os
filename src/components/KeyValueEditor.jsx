import React from 'react';
import { uid } from '../lib/workspace.js';

export default function KeyValueEditor({ rows = [], onChange, keyLabel = 'Key', valueLabel = 'Value' }) {
  const update = (index, field, value) => onChange(rows.map((r, i) => i === index ? { ...r, id: r.id || uid('kv'), [field]: value } : r));
  const remove = (index) => onChange(rows.filter((_, i) => i !== index));
  const add = () => onChange([...rows, { id: uid('kv'), key: '', value: '', enabled: true }]);
  return <div className="kv-editor">
    <div className="kv-head"><span></span><span>{keyLabel}</span><span>{valueLabel}</span><span></span></div>
    {rows.map((r, index) => <div className="kv-row" key={r.id || `${r.key}-${index}`}>
      <input type="checkbox" checked={r.enabled !== false} onChange={(e) => update(index, 'enabled', e.target.checked)} />
      <input value={r.key || ''} placeholder={keyLabel} onChange={(e) => update(index, 'key', e.target.value)} />
      <input value={r.value || ''} placeholder={valueLabel} onChange={(e) => update(index, 'value', e.target.value)} />
      <button className="icon danger" onClick={() => remove(index)} title="Remove">×</button>
    </div>)}
    <button className="ghost small" onClick={add}>+ Add row</button>
  </div>;
}
