import React, { useState } from 'react';

const CSS = `
.qt { max-width: 640px; }
.qt-top { display: inline-flex; align-items: center; gap: 10px; padding: 6px 0; border: 0; background: none; color: inherit; font: inherit; font-size: 14px; opacity: .75; cursor: pointer; }
.qt-dot { width: 10px; height: 10px; border-radius: 50%; background: #4d8dff; }
.qt.on .qt-dot { animation: qtBreathe 1.4s ease-in-out infinite alternate; }
.qt-top small { opacity: .6; }
.qt ul { list-style: none; margin: 4px 0 8px 4px; padding: 0 0 0 16px; border-left: 2px solid rgba(127,127,127,.25); font-size: 13px; line-height: 1.9; opacity: .7; }
.gs-line { display: none; }
@keyframes qtBreathe { from { opacity: .25; transform: scale(.7); } to { opacity: 1; transform: scale(1.1); } }
@media (prefers-reduced-motion: reduce) { .qt.on .qt-dot { animation: none; } }`;

export default function QuietThinking({ steps, running, elapsed }) {
  const [open, setOpen] = useState(false);
  const list = (steps || []).filter((s) => s.kind !== 'note' && s.label);
  const active = running && list.length ? list[list.length - 1].label : '';
  return (
    <div className={running ? 'qt on' : 'qt'}>
      <style>{CSS}</style>
      <button type="button" className="qt-top" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span className="qt-dot" />
        <span>{running ? (active ? 'Thinking · ' + active : 'Thinking') : 'Thought for ' + elapsed + 's'}</span>
        <small>{open ? 'Hide' : 'Show'}</small>
      </button>
      {open ? <ul>{list.map((s, i) => <li key={s.id || i}>{s.label}</li>)}</ul> : null}
    </div>
  );
}