import { useState, useRef, useEffect } from 'react';

const GUIDE = {
  Docs: 'a polished document with headings, text and a table', Slides: 'a slide deck with Next and Back buttons, one slide visible at a time',
  Sheet: 'an editable spreadsheet with working totals', Design: 'a UI design mockup', Whiteboard: 'a board of draggable sticky notes and arrows',
  Chart: 'interactive charts drawn in inline SVG with hover values', Kanban: 'a kanban board with drag and drop', Animation: 'a smooth animation with play and pause',
  'Mobile app': 'a working mobile app inside a phone frame with tappable screens', Notes: 'tidy notes with checklists', Code: 'a working program with its source shown and a Run button',
  'Mind map': 'a mind map in inline SVG with branches that open and close',
};

function unflip(el) {
  if (!el) return;
  let f = '';
  for (let p = el.parentElement; p; p = p.parentElement) { const x = getComputedStyle(p).filter; if (x && x.includes('invert')) { f = x; break; } }
  el.style.filter = f || 'none';
}
function toHtml(s) {
  const i = s.search(/<!doctype|<html/i);
  if (i < 0) return '';
  const rest = s.slice(i);
  const j = rest.indexOf('```');
  return j < 0 ? rest : rest.slice(0, j);
}
function LiveMini({ code, kind }) {
  const frame = useRef(null);
  const box = useRef(null);
  const sent = useRef('');
  const [scale, setScale] = useState(0.4);
  const phone = kind === 'Mobile app';
  const W = phone ? 390 : 960, H = phone ? 760 : 600;
  const started = /^\s*(<!doctype|<html)/i.test(code);
  useEffect(() => {
    const fit = () => { const el = box.current; if (el) setScale(Math.min(1, el.clientWidth / W, el.clientHeight / H)); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box.current);
    return () => ro.disconnect();
  }, [W, H]);
  useEffect(() => {
    const d = frame.current && frame.current.contentDocument;
    if (!d || !started) return;
    if (!sent.current || !code.startsWith(sent.current)) { d.open(); sent.current = ''; }
    d.write(code.slice(sent.current.length));
    sent.current = code;
    const s = d.scrollingElement;
    if (s) s.scrollTop = s.scrollHeight;
  }, [code, started]);
  return (
    <div ref={unflip} style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, padding: 12, boxSizing: 'border-box', background: '#f3f4f6', color: '#111827' }}>
      <div style={{ fontSize: 13, fontWeight: 600 }}>{started ? 'Building ' : 'Planning '}{kind.toLowerCase()}{'\u2026'}</div>
      <div ref={box} style={{ flex: 1, minHeight: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div style={{ width: W * scale, height: H * scale, overflow: 'hidden', borderRadius: phone ? 24 : 10, background: '#fff', border: phone ? '5px solid #111827' : '1px solid #d1d5db', boxShadow: '0 10px 30px rgba(0,0,0,0.18)' }}>
          <iframe ref={frame} title="live build" sandbox="allow-same-origin" style={{ width: W, height: H, border: 'none', transform: 'scale(' + scale + ')', transformOrigin: '0 0', pointerEvents: 'none' }} />
        </div>
      </div>
      <pre style={{ margin: 0, height: 84, flexShrink: 0, overflow: 'hidden', background: '#111827', color: '#86efac', borderRadius: 8, padding: '8px 10px', fontSize: 11, lineHeight: '14px', whiteSpace: 'pre' }}>{code.split('\n').slice(-6).join('\n')}</pre>
    </div>
  );
}
const btn = { border: 'none', background: '#000000', color: '#e8e8e4', borderRadius: 8, padding: '6px 12px', fontSize: 13, cursor: 'pointer' };

export default function AiBuild({ kind, manual }) {
  const [mode, setMode] = useState('ai');
  const [ask, setAsk] = useState('');
  const [html, setHtml] = useState('');
  const [raw, setRaw] = useState('');
  const [view, setView] = useState('preview');
  const [phase, setPhase] = useState(0);
  const [err, setErr] = useState('');
  const [versions, setVersions] = useState([]);
  const stop = useRef(null);
  const busy = phase === 1 || phase === 2;

  const build = async () => {
    const q = ask.trim();
    if (!q || busy) return;
    setErr(''); setRaw(''); setPhase(1);
    const ctl = new AbortController(); stop.current = ctl;
    const message = 'Reply with ONLY one complete self-contained HTML file (inline CSS and JS, no external files, no explanation). Make ' + GUIDE[kind] + '. It must look finished, work when clicked and fit narrow screens. Request: ' + q + (html ? '\nChange this current version:\n' + html.slice(0, 14000) : '');
    let text = '', files = '', last = 0, buf = '';
    try {
      const r = await fetch('http://localhost:3001/api/chat/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ message, sessionId: 'canvas-' + Date.now(), model: 'openai/gpt-oss-120b', webSearchOn: false, mode: 'balanced', incognito: true, attachments: [] }) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const rd = r.body.getReader(); const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split('\n\n'); buf = parts.pop();
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;
          let p; try { p = JSON.parse(line.slice(6)); } catch (e) { continue; }
          if (p.event === 'token') text += p.text || '';
          if (p.event === 'error') throw new Error(p.message || 'Server error');
          if (p.event === 'build_files') { const h = Object.values(p.files || {}).find((v) => typeof v === 'string' && /<html|<!doctype/i.test(v)); if (h) files = h; }
        }
        const now = files || toHtml(text);
        setRaw(now || text);
        if (now) { setPhase(2); if (Date.now() - last > 700) { last = Date.now(); setHtml(now); } }
      }
      const fin = files || toHtml(text);
      if (!fin) throw new Error('No page came back. Reply was: ' + text.slice(0, 200));
      setHtml(fin); setRaw(fin); setVersions((v) => v.concat({ q, html: fin })); setAsk(''); setPhase(3);
    } catch (e) {
      if (e.name !== 'AbortError') setErr(String(e.message || e));
      setPhase(0);
    }
  };
  const save = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([html], { type: 'text/html' })); a.download = kind.toLowerCase().replace(' ', '-') + '.html'; a.click(); };
  const on = (v) => ({ ...btn, boxShadow: v ? 'inset 0 0 0 1px rgba(255,255,255,0.55)' : 'none' });

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button style={on(mode === 'ai')} onClick={() => setMode('ai')}>Build with AI</button>
        <button style={on(mode === 'manual')} onClick={() => setMode('manual')}>Manual</button>
        {mode === 'ai' && html ? <><button style={on(view === 'preview')} onClick={() => setView('preview')}>Preview</button><button style={on(view === 'code')} onClick={() => setView('code')}>Code</button><button style={btn} onClick={save}>Download</button></> : null}
      </div>
      <div style={{ display: mode === 'manual' ? 'flex' : 'none', flex: 1, minHeight: 0, flexDirection: 'column', gap: 10 }}>{manual}</div>
      {mode === 'ai' ? <>
        <div style={{ display: 'flex', gap: 14, fontSize: 12.5, color: '#e8e8e4' }}>{['Plan', 'Build', 'Done'].map((n, i) => <span key={n} style={{ opacity: phase >= i + 1 ? 1 : 0.35 }}>{(phase > i + 1 || phase === 3 ? '\u2713 ' : '\u25CF ') + n}</span>)}{busy ? <span style={{ opacity: 0.6 }}>{raw.split('\n').length + ' lines'}</span> : null}</div>
        {err ? <div style={{ color: '#e5776b', fontSize: 13 }}>{err}</div> : null}
        <div style={{ flex: 1, minHeight: 0, borderRadius: 12, border: '1px solid rgba(128,128,128,0.3)', overflow: 'hidden', display: 'flex' }}>
          {!html && !busy ? <div style={{ margin: 'auto', opacity: 0.5, color: '#e8e8e4', fontSize: 14 }}>Say what to make. It builds here.</div>
            : busy ? <LiveMini code={raw} kind={kind} />
            : view === 'code' || !html ? <pre style={{ margin: 0, padding: 12, overflow: 'auto', width: '100%', fontSize: 12, color: '#e8e8e4', whiteSpace: 'pre-wrap' }}>{raw || 'Planning...'}</pre>
              : <iframe ref={unflip} title={kind} sandbox="allow-scripts" srcDoc={html} style={{ width: '100%', height: '100%', border: 'none', background: '#fff' }} />}
        </div>
        {versions.length ? <div style={{ display: 'flex', gap: 8, overflowX: 'auto', flexShrink: 0 }}>{versions.map((v, i) => (
          <button key={i} title={v.q} onClick={() => { setHtml(v.html); setRaw(v.html); setView('preview'); }} style={{ ...btn, padding: 4, flexShrink: 0 }}>
            <div style={{ width: 104, height: 66, overflow: 'hidden', borderRadius: 6 }}><iframe ref={unflip} title={'v' + (i + 1)} sandbox="" srcDoc={v.html} style={{ width: 520, height: 330, border: 'none', background: '#fff', transform: 'scale(0.2)', transformOrigin: '0 0', pointerEvents: 'none' }} /></div>
            <div style={{ fontSize: 11 }}>{'v' + (i + 1)}</div>
          </button>))}</div> : null}
        <div style={{ display: 'flex', gap: 8 }}>
          <input value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') build(); }} placeholder={html ? 'Ask for a change...' : 'What should I make?'} style={{ flex: 1, minWidth: 0, background: 'transparent', border: '1px solid rgba(128,128,128,0.35)', borderRadius: 10, padding: '9px 12px', color: '#e8e8e4', outline: 'none' }} />
          <button style={btn} onClick={busy ? () => stop.current.abort() : build}>{busy ? 'Stop' : 'Build'}</button>
        </div>
      </> : null}
    </div>
  );
}