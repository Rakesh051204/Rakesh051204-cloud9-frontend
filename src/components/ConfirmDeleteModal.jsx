import React, { useEffect, useMemo, useRef } from 'react';
import { createRoot } from 'react-dom/client';

// The app's light theme inverts the page with a CSS filter. Copy that filter onto the
// popup so the two inversions cancel and the popup keeps its real colours.
function pageFilter() {
  const parts = [];
  [document.documentElement, document.body].forEach((el) => {
    try {
      const f = getComputedStyle(el).filter;
      if (f && f !== 'none' && /invert/.test(f)) parts.push(f);
    } catch (e) {}
  });
  return parts.join(' ');
}

function Modal({ title, body, confirmLabel, onResult }) {
  const delRef = useRef(null);
  const pf = useMemo(pageFilter, []);
  const dark = !pf;
  useEffect(() => {
    if (delRef.current) delRef.current.focus();
    const onKey = (e) => { if (e.key === 'Escape') { e.stopPropagation(); onResult(false); } };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onResult]);
  return (
    <div
      className={'cdm-overlay' + (dark ? ' cdm-dark' : '')}
      style={pf ? { filter: pf } : undefined}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onResult(false); }}
    >
      <style>{`
        .cdm-overlay{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;animation:cdmFade .15s ease-out both}
        .cdm-card{width:min(92vw,400px);background:#fff;color:#1f1e1d;border-radius:14px;padding:20px;box-shadow:0 12px 40px rgba(0,0,0,.35);animation:cdmPop .18s cubic-bezier(.22,1,.36,1) both;font-family:inherit}
        .cdm-title{font-size:16px;font-weight:600;margin:0 0 6px}
        .cdm-body{font-size:14px;color:#6b6963;margin:0 0 18px;line-height:1.45}
        .cdm-row{display:flex;justify-content:flex-end;gap:8px}
        .cdm-btn{font:inherit;font-size:14px;padding:7px 14px;border-radius:8px;cursor:pointer;border:1px solid #d8d5cf;background:#fff;color:#1f1e1d}
        .cdm-btn:hover{background:#f3f1ec}
        .cdm-del{background:#fbe9e7;color:#b3261e;border-color:#f0b8b2}
        .cdm-del:hover{background:#f7d6d2}
        .cdm-btn:focus-visible{outline:2px solid #b3261e;outline-offset:2px}
        .cdm-dark .cdm-card{background:#1c1c1b;color:#f2f2f0}
        .cdm-dark .cdm-body{color:rgba(242,242,240,.6)}
        .cdm-dark .cdm-btn{background:#262625;color:#f2f2f0;border-color:rgba(255,255,255,.12)}
        .cdm-dark .cdm-btn:hover{background:#30302f}
        .cdm-dark .cdm-del{background:#3a1d1b;color:#f2a29b;border-color:#6b2f2b}
        .cdm-dark .cdm-del:hover{background:#4a2421}
        @keyframes cdmFade{from{opacity:0}to{opacity:1}}
        @keyframes cdmPop{from{opacity:0;transform:scale(.96) translateY(6px)}to{opacity:1;transform:none}}
      `}</style>
      <div className="cdm-card" role="dialog" aria-modal="true" aria-label={title}>
        <h3 className="cdm-title">{title}</h3>
        <p className="cdm-body">{body}</p>
        <div className="cdm-row">
          <button className="cdm-btn" onClick={() => onResult(false)}>Cancel</button>
          <button className="cdm-btn cdm-del" ref={delRef} onClick={() => onResult(true)}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}

let pending = null;

export default function confirmDeleteChat(opts = {}) {
  if (pending) return pending;
  pending = new Promise((resolve) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const done = (v) => {
      pending = null;
      setTimeout(() => { try { root.unmount(); } catch (e) {} host.remove(); }, 0);
      resolve(v);
    };
    root.render(
      <Modal
        title={opts.title || 'Delete chat?'}
        body={opts.body || 'Are you sure you want to delete this chat?'}
        confirmLabel={opts.confirmLabel || 'Delete'}
        onResult={done}
      />
    );
  });
  return pending;
}