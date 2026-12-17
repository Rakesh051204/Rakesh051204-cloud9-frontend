import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import BuildActivity from './BuildActivity.jsx';
import BuildWorkspace from './BuildWorkspace.jsx';
import './build.css';

export default function BuildMessage({ build, done }) {
  const b = build || { steps: [], files: {}, t0: Date.now() };
  const isDone = !!done || !!b.done;
  const [now, setNow] = useState(Date.now());
  const [wsOpen, setWsOpen] = useState(false);
  const [openPath, setOpenPath] = useState('');
  const [tab, setTab] = useState('files');
  const endRef = useRef(0);
  useEffect(() => { if (b.autoOpen) { setTab('files'); setWsOpen(true); } }, [b.autoOpen]);

  useEffect(() => {
    if (isDone) return undefined;
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, [isDone]);

  useEffect(() => {
    if (!wsOpen) return undefined;
    document.body.classList.add('bd-open');
    return () => document.body.classList.remove('bd-open');
  }, [wsOpen]);

  if (isDone && !endRef.current) endRef.current = Date.now();
  const elapsed = Math.max(0, Math.round(((endRef.current || now) - (b.t0 || now)) / 1000));

  const open = (p) => { if (p === '__terminal' || p === '__browser') { setTab(p === '__terminal' ? 'terminal' : 'browser'); setWsOpen(true); return; } setOpenPath(p); setTab('files'); setWsOpen(true); };
  if (!b.steps || !b.steps.length) return null;

  return (
    <div style={{ margin: '8px 0 14px' }}>
      <BuildActivity steps={b.steps} running={!isDone} elapsed={elapsed} onOpen={open} activePath={wsOpen ? openPath : ''} />
      {wsOpen ? createPortal(
        <div className="bd-dock">
          <BuildWorkspace files={b.files || {}} openPath={openPath} onSelect={setOpenPath} onClose={() => setWsOpen(false)} tab={tab} setTab={setTab} steps={b.steps || []} />
        </div>,
        document.body
      ) : null}
    </div>
  );
}