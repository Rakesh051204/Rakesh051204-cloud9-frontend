import React, { useEffect, useState } from 'react';
import './build.css';
import StoicFace from './StoicFace.jsx';

const ICONS = {
  read: 'M6 3h8l4 4v14H6z M14 3v4h4',
  edit: 'M4 20h4L19 9l-4-4L4 16z',
  cmd: 'M4 5h16v14H4z M8 10l3 2-3 2 M13 15h4',
  skill: 'M5 5h5v5H5z M14 5h5v5h-5z M5 14h5v5H5z M14 14h5v5h-5z',
  explore: 'M11 4a7 7 0 100 14 7 7 0 000-14z M16 16l4 4',
  list: 'M3 6h6l2 2h10v11H3z',
  image: 'M4 5h16v14H4z M4 17l5-5 4 4 3-3 4 4',
  gen: 'M12 3l2 5 5 2-5 2-2 5-2-5-5-2 5-2z',
};

function Ic({ k }) {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flex: '0 0 auto' }}>
      <path d={ICONS[k] || ICONS.read} />
    </svg>
  );
}

export function fmt(s) {
  const m = Math.floor(s / 60);
  return m ? m + 'm ' + (s % 60) + 's' : s + 's';
}

function Note({ text, animate }) {
  const [n, setN] = useState(animate ? 0 : text.length);
  useEffect(() => {
    if (!animate) { setN(text.length); return undefined; }
    setN(0);
    const t = setInterval(() => setN((v) => (v >= text.length ? v : v + 2)), 16);
    return () => clearInterval(t);
  }, [text, animate]);
  return <p className="ba-note">{text.slice(0, n)}{n < text.length ? <span className="ba-caret" /> : null}</p>;
}

function Row({ s, onOpen, activePath, animate }) {
  const [open, setOpen] = useState(true);
  const [showCode, setShowCode] = useState(false);
  const [copied, setCopied] = useState(false);
  if (s.kind === 'note') return <Note text={s.label || ''} animate={animate} />;
  const kids = s.children || [];
  const clickable = !!(s.path || s.code || kids.length);
  const cls = 'ba-row' + (clickable ? ' click' : '') + (s.live ? ' ba-live' : '') + (activePath && activePath === s.path ? ' on' : '');
  const copy = () => {
    try { navigator.clipboard.writeText(s.code); setCopied(true); setTimeout(() => setCopied(false), 1200); } catch (e) {}
  };
  return (
    <div>
      <div className={cls} onClick={() => { if (s.path) onOpen(s.path); else if (s.code) { setShowCode((v) => !v); if (onOpen) onOpen('__terminal'); } else if (kids.length) setOpen((v) => !v); }}>
        <Ic k={s.kind} />
        <span className="ba-label">{s.label}</span>
        {s.detail ? <span className="ba-detail">{s.detail}</span> : null}
        {s.add != null ? <span className="ba-add">+{s.add}</span> : null}
        {s.del != null ? <span className="ba-del">-{s.del}</span> : null}
      </div>
      {s.code && showCode ? (
        <div className="ba-codebox">
          <button className="ba-copy" onClick={copy}>{copied ? 'Copied' : 'Copy'}</button>
          <pre className="ba-code">{s.code}</pre>
        </div>
      ) : null}
      {kids.length > 0 && open ? (
        <div className="ba-kids">
          {kids.map((c) => <Row key={c.id} s={c} onOpen={onOpen} activePath={activePath} animate={animate} />)}
        </div>
      ) : null}
    </div>
  );
}

// stoic-groups: Grok-style grouped activity rows
const GROUP_KINDS = { edit: 'edit', cmd: 'cmd', image: 'image', read: 'read' };
function groupSteps(steps) {
  const out = [];
  (steps || []).forEach((s) => {
    const k = GROUP_KINDS[s.kind];
    const last = out[out.length - 1];
    if (k && last && last.group && last.kind === k) { last.items.push(s); return; }
    if (k) { out.push({ group: true, kind: k, items: [s], id: 'g-' + (s.id || out.length) }); return; }
    out.push(s);
  });
  return out;
}
function groupLabel(g) {
  const n = g.items.length;
  if (g.kind === 'edit') { const f = new Set(g.items.map((x) => x.path || x.id)).size; return 'Edited ' + f + (f === 1 ? ' file' : ' files'); }
  if (g.kind === 'cmd') return 'Ran ' + n + (n === 1 ? ' command' : ' commands');
  if (g.kind === 'image') { const c = g.items.reduce((a, x) => a + Math.max(1, (x.children || []).length), 0); return 'Viewed ' + c + (c === 1 ? ' image' : ' images'); }
  return 'Read ' + n + (n === 1 ? ' file' : ' files');
}
function pulseLabel(steps) {
  const k = (steps[steps.length - 1] || {}).kind;
  if (k === 'edit') return 'Writing the code';
  if (k === 'cmd') return 'Running checks';
  if (k === 'explore' || k === 'image') return 'Looking things up';
  return 'Weighing the options';
}
function CmdBox({ s, onOpen }) {
  const [more, setMore] = useState(false);
  const lines = String(s.code || s.detail || '').split('\n');
  const shown = more ? lines : lines.slice(0, 4);
  return (
    <div className="ba-cmdbox" onClick={() => { if (onOpen) onOpen('__terminal'); }}>
      <div className="ba-cmdhead">{s.label}</div>
      {lines.join('').trim() ? <pre className="ba-cmdout">{shown.join('\n')}</pre> : null}
      {lines.length > 4 ? <button className="ba-cmdmore" onClick={(e) => { e.stopPropagation(); setMore((v) => !v); }}>{more ? 'Show less' : 'Show ' + (lines.length - 4) + ' more lines'}</button> : null}
    </div>
  );
}
function Group({ g, onOpen, activePath, animate }) {
  const live = g.items.some((x) => x.live);
  const [open, setOpen] = useState(false);
  const add = g.items.reduce((a, x) => a + (Number(x.add) || 0), 0);
  const del = g.items.reduce((a, x) => a + (Number(x.del) || 0), 0);
  const isOpen = open || (live && g.kind === 'cmd');
  return (
    <div>
      <div className={'ba-row click' + (live ? ' ba-live' : '')} onClick={() => setOpen((v) => !v)}>
        <Ic k={g.kind} />
        <span className="ba-label">{groupLabel(g)}</span>
        {g.kind === 'edit' && add ? <span className="ba-add">+{add}</span> : null}
        {g.kind === 'edit' && del ? <span className="ba-del">-{del}</span> : null}
        <svg className={'ba-gcar' + (isOpen ? ' up' : '')} width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9l6 6 6-6" /></svg>
      </div>
      {isOpen ? (
        <div className="ba-kids">
          {g.items.map((x) => (g.kind === 'cmd' ? <CmdBox key={x.id} s={x} onOpen={onOpen} /> : <Row key={x.id} s={x} onOpen={onOpen} activePath={activePath} animate={animate} />))}
        </div>
      ) : null}
    </div>
  );
}
export default function BuildActivity({ steps, running, elapsed, onOpen, activePath }) {
  const [open, setOpen] = useState(true);
  const files = new Set(steps.filter((s) => s.kind === 'edit' && s.path).map((s) => s.path)).size;
  const checks = steps.filter((s) => s.kind === 'cmd').length;
  const assets = steps.reduce((a, s) => a + (s.kind === 'image' ? (s.children || []).length : 0), 0);
  const parts = [];
  if (files) parts.push(files + (files === 1 ? ' file' : ' files'));
  if (checks) parts.push(checks + (checks === 1 ? ' check' : ' checks'));
  if (assets) parts.push(assets + (assets === 1 ? ' asset' : ' assets'));
  return (
    <div className="ba-wrap">
      <button className={'ba-head' + (open ? '' : ' closed')} onClick={() => setOpen(!open)}>
        <StoicFace size={22} mood={running ? (['explore', 'image'].indexOf((steps[steps.length - 1] || {}).kind) >= 0 ? 'search' : ((steps[steps.length - 1] || {}).kind === 'edit' ? 'code' : 'think')) : 'smile'} />
        <span>{running ? 'Working for ' : 'Worked for '}{fmt(elapsed)}</span>
        {parts.length ? <span className="ba-stats">{'· ' + parts.join(' · ')}</span> : null}
        <svg className="car" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && steps.length && onOpen ? <div className="ba-tools" style={{ display: 'none' }}><button onClick={() => onOpen('__browser')}>Browser</button><button onClick={() => onOpen('__terminal')}>Terminal</button></div> : null}
      {open ? groupSteps(steps).map((g) => (g.group ? ((g.items.length === 1 && g.kind !== 'cmd') ? <Row key={g.id} s={g.items[0]} onOpen={onOpen} activePath={activePath} animate={running} /> : <Group key={g.id} g={g} onOpen={onOpen} activePath={activePath} animate={running} />) : <Row key={g.id} s={g} onOpen={onOpen} activePath={activePath} animate={running} />)) : null}
      {open && running ? <div className="ba-row ba-live"><span className="ba-label">{pulseLabel(steps)}</span></div> : null}
    </div>
  );
}