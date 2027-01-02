import { useEffect, useMemo, useRef, useState } from 'react';
import StoicFace from './StoicFace.jsx';

const C = { bg: '#0d0d0c', card: '#161615', line: '#2a2a28', text: '#e8e6e1', dim: '#8d8b85', peri: '#7C83DB' };
const API_BASE = import.meta.env.VITE_API_URL;

function fullUrl(u) {
  if (!u) return '';
  if (/^(https?:|data:|blob:)/i.test(u)) return u;
  return String(API_BASE || '').replace(/\/$/, '') + u;
}

function Spin({ size }) {
  const s = size || 16;
  const glow = { filter: 'drop-shadow(0 0 3px currentColor)' };
  return (
    <svg width={s * 1.5} height={s} viewBox="0 0 48 32" style={{ flexShrink: 0, overflow: 'visible' }}>
      <ellipse cx="24" cy="16" rx="20" ry="8" transform="rotate(-25 24 16)" fill="none" stroke="#ff5a4e" strokeWidth="2.4" strokeLinecap="round" pathLength="100" strokeDasharray="38 62" style={{ color: '#ff5a4e', ...glow, animation: 'fapDash 1.3s linear infinite' }} />
      <ellipse cx="24" cy="16" rx="20" ry="8" transform="rotate(25 24 16)" fill="none" stroke="#4ea8ff" strokeWidth="2.4" strokeLinecap="round" pathLength="100" strokeDasharray="32 68" style={{ color: '#4ea8ff', ...glow, animation: 'fapDash 1.8s linear infinite reverse' }} />
    </svg>
  );
}

const iconBtn = { background: 'none', border: 'none', color: C.dim, cursor: 'pointer', fontSize: 15, padding: 0 };

function Viewer({ file, onClose }) {
  const [wide, setWide] = useState(false);
  if (!file) return null;
  return (
    <div style={{ position: 'fixed', top: 10, right: 10, bottom: 10, borderRadius: 16, clipPath: 'inset(0 round 16px)', width: wide ? '70vw' : 'min(440px, 92vw)', background: C.bg, border: '1px solid rgba(255,255,255,0.12)', zIndex: 60, display: 'flex', flexDirection: 'column', transition: 'width .2s ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 14px', borderBottom: '1px solid ' + C.line, color: C.text, fontSize: 14 }}>
        <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.label}</span>
        <span style={{ color: C.dim, fontSize: 12 }}>IMAGE</span>
        <a href={file.url} download title="Download" style={{ color: C.dim, textDecoration: 'none', fontSize: 15 }}>{'\u2913'}</a>
        <button onClick={() => setWide((w) => !w)} title="Expand" style={iconBtn}>{'\u2922'}</button>
        <button onClick={onClose} title="Close" style={iconBtn}>{'\u2715'}</button>
      </div>
      <div style={{ flex: 1, overflow: 'auto', padding: 14, display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
        <img src={file.url} alt={file.label} style={{ maxWidth: '100%', borderRadius: 8, border: '1px solid ' + C.line }} />
      </div>
    </div>
  );
}

export default function FileAnalysisPanel({ steps = [], streaming = false, seconds, Loader }) {
  const [open, setOpen] = useState(!!streaming);
  const [openCmd, setOpenCmd] = useState({});
  const [file, setFile] = useState(null);
  const [now, setNow] = useState(Date.now());
  const [t0] = useState(Date.now());

  useEffect(() => {
    if (!streaming) return undefined;
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, [streaming]);

  const fullList = (Array.isArray(steps) ? steps : []).filter(Boolean);
  const [vis, setVis] = useState(1);
  useEffect(() => { if (!streaming || vis >= fullList.length) return undefined; const tm = setTimeout(() => setVis((v) => v + 1), fullList.length - vis > 15 ? 50 : 130); return () => clearTimeout(tm); }, [streaming, vis, fullList.length]);
  const list = streaming ? fullList.slice(0, Math.max(1, Math.min(vis, fullList.length))) : fullList;
  const boxRef = useRef(null);
  useEffect(() => { const el = boxRef.current; if (el && streaming) el.scrollTop = el.scrollHeight; }, [list.length, streaming]);
  const liveSecs = Math.max(0, Math.round((now - t0) / 1000));
  const secs = streaming ? liveSecs : (seconds || liveSecs);

  const running = list.filter((s) => s.status === 'running');
  const headline = streaming
    ? ((running.length && running[running.length - 1].title) || (list.length && list[list.length - 1].title) || 'Working on your file')
    : '';

  const summary = useMemo(() => {
    const nRead = list.filter((s) => String(s.id || '').indexOf('file-') === 0).length;
    const nFrames = list.reduce((n, s) => n + (Array.isArray(s.images) ? s.images.length : 0), 0);
    const nCmds = list.filter((s) => s.command).length;
    const parts = [];
    if (nRead) parts.push('Read ' + nRead + (nRead === 1 ? ' file' : ' files'));
    if (nFrames) parts.push('checked ' + nFrames + (nFrames === 1 ? ' frame' : ' frames'));
    if (nCmds) parts.push(nCmds === 1 ? 'ran a command' : 'ran ' + nCmds + ' commands');
    const s = parts.join(', ') || 'Analyzed your file';
    return s.charAt(0).toUpperCase() + s.slice(1);
  }, [list]);

  const row = { padding: '10px 14px', borderTop: '1px solid ' + C.line, color: C.dim };

  return (
    <div style={{ color: C.text, fontSize: 14, margin: '6px 0 14px' }}>
      <style>{'@keyframes fapPop{from{opacity:0;transform:scale(.85)}to{opacity:1;transform:none}}@keyframes fapSpin{to{transform:rotate(360deg)}}@keyframes fapDash{to{stroke-dashoffset:-100}}@keyframes fapShine{0%{background-position:200% 0}100%{background-position:-200% 0}}'}</style>
      <button onClick={() => setOpen((o) => !o)} style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, padding: 0, color: C.dim, fontSize: 14, textAlign: 'left' }}>
        <StoicFace size={22} mood={streaming ? 'search' : 'smile'} />
        <span style={streaming ? { background: 'linear-gradient(90deg,#8d8b85 30%,#e8e6e1 50%,#8d8b85 70%)', backgroundSize: '200% 100%', WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent', animation: 'fapShine 2.2s linear infinite' } : null}>
          {streaming ? headline + ' \u00B7 ' + secs + 's' : summary}
        </span>
        <span style={{ fontSize: 11, display: 'inline-block', transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}>{'\u2304'}</span>
      </button>

      {open && (
        <div ref={boxRef} style={{ marginTop: 8, maxWidth: 560, maxHeight: 420, overflowY: 'auto', overflowX: 'hidden', border: '1px solid ' + C.line, borderRadius: 10, background: C.card }}>{list.some((s) => s.pill) ? (<div style={{ padding: '10px 14px', display: 'flex', flexWrap: 'wrap', gap: 6 }}>{list.filter((s) => s.pill).map((s, k) => (<span key={'pill' + k} style={{ fontSize: 12, padding: '3px 9px', borderRadius: 999, border: '1px solid ' + C.line, color: s.pill.n < 0 ? '#6b6a65' : C.text, animation: 'fapPop .25s ease both' }}>{s.pill.name}{s.pill.n >= 0 ? ' \u00B7 ' + s.pill.n : ''}</span>))}</div>) : null}
          {list.filter((s) => !s.pill).map((s, i) => {
            const key = (s.id || 'step') + '-' + i;
            const imgs = Array.isArray(s.images) ? s.images : [];
            const isRunning = s.status === 'running'; const links = Array.isArray(s.links) ? s.links : []; const hasMore = !!s.query || !!s.cmd || links.length > 0;
            return (
              <div key={key}>
                <div onClick={hasMore ? () => setOpenCmd((o) => ({ ...o, [key]: !o[key] })) : undefined} style={{ ...row, borderTop: i ? '1px solid ' + C.line : 'none', display: 'flex', alignItems: 'center', gap: 8, cursor: hasMore ? 'pointer' : 'default' }}>
                  {isRunning && <Spin size={13} />}
                  <span style={{ color: isRunning ? C.text : C.dim }}>{s.title || s.label || 'Working'}</span>{hasMore && <span style={{ fontSize: 11, color: C.dim, display: 'inline-block', transform: openCmd[key] ? 'rotate(180deg)' : 'none', transition: 'transform .15s' }}>{'\u2304'}</span>}
                </div>
                {hasMore && openCmd[key] ? (<div>{s.query ? <div style={{ ...row, fontSize: 13 }}>{'\u2315 '}{s.query}</div> : null}{s.cmd ? <div style={{ ...row, fontSize: 12, fontFamily: 'ui-monospace, Consolas, monospace', wordBreak: 'break-all' }}>{'$ ' + s.cmd}</div> : null}{links.slice(0, openCmd[key + '-all'] ? 50 : 5).map((l, k) => (<a key={key + '-l' + k} href={l.url} target="_blank" rel="noreferrer" style={{ ...row, display: 'flex', justifyContent: 'space-between', gap: 12, fontSize: 13, textDecoration: 'none' }}><span style={{ color: C.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{l.title}</span><span style={{ flexShrink: 0 }}>{l.domain}</span></a>))}{links.length > 5 && !openCmd[key + '-all'] ? <div onClick={() => setOpenCmd((o) => ({ ...o, [key + '-all']: true }))} style={{ ...row, fontSize: 13, cursor: 'pointer' }}>{'+' + (links.length - 5) + ' more'}</div> : null}</div>) : null}
                {s.detail ? <div style={{ ...row, fontSize: 13, color: C.dim }}>{s.detail}</div> : null}
                {s.command ? (
                  <div style={row}>
                    <div onClick={() => setOpenCmd((o) => ({ ...o, [key]: !o[key] }))} style={{ cursor: 'pointer' }}>
                      Ran a command <span style={{ display: 'inline-block', transform: openCmd[key] ? 'rotate(90deg)' : 'none' }}>{'\u203A'}</span>
                    </div>
                    {openCmd[key] && (
                      <pre style={{ margin: '8px 0 0', padding: 10, background: C.bg, borderRadius: 8, color: C.text, fontSize: 12, whiteSpace: 'pre-wrap', wordBreak: 'break-word', maxHeight: 200, overflow: 'auto' }}>{s.command}</pre>
                    )}
                  </div>
                ) : null}
                {imgs.map((im, j) => (
                  <div key={key + '-img-' + j} style={row}>
                    View{' '}
                    <span onClick={() => setFile({ label: im.label || 'Frame', url: fullUrl(im.url) })} style={{ color: C.text, textDecoration: 'underline', cursor: 'pointer' }}>{im.label || 'image'}</span>
                  </div>
                ))}
              </div>
            );
          })}
          {streaming && !list.length && <div style={{ ...row, borderTop: 'none', display: 'flex', alignItems: 'center', gap: 8 }}><Spin /> Working on your file</div>}
        </div>
      )}
      <Viewer file={file} onClose={() => setFile(null)} />
    </div>
  );
}