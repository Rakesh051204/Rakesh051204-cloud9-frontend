import { useState, useRef, useEffect } from 'react';
import { KindIcon } from './CanvasIcons';
import { createPortal } from 'react-dom';
import { EXTRA } from './CanvasExtras';
import SheetPro from './SheetPro';
import SlidesPro from './SlidesPro';
import AiBuild from './AiBuild';

const FG = '#e8e8e4';
const MUTED = 'rgba(255,255,255,0.55)';
const LINE = 'rgba(255,255,255,0.14)';
const BG = '#161615';
const bare = { background: 'transparent', border: 'none', outline: 'none', color: FG, width: '100%', resize: 'none', fontFamily: 'inherit', padding: 0, margin: 0 };
const btn = { border: 'none', background: '#000000', color: FG, borderRadius: 8, padding: '6px 12px', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' };
const LAY = [['Title', 'title'], ['Title + body', 'body'], ['Bullets', 'bullets'], ['Two columns', 'cols'], ['Image + caption', 'image'], ['Blank', 'blank']];
const KINDS = ['Docs', 'Slides', 'Design', 'Sheet', 'Whiteboard', 'Chart', 'Kanban', 'Animation', 'Mobile app', 'Notes', 'Code', 'Mind map'];
let uid = 0;

const fresh = (l) => ({
  layout: l,
  h: l === 'title' ? 'Presentation title' : l === 'blank' ? '' : 'Heading',
  a: l === 'title' ? 'Subtitle' : l === 'bullets' ? 'First point\nSecond point\nThird point' : (l === 'body' || l === 'cols') ? 'Body text' : l === 'image' ? 'Caption' : '',
  b: l === 'cols' ? 'Second column' : '',
});

function Slide({ s, set, ro }) {
  const bind = (k) => ({ value: s[k], readOnly: !!ro, tabIndex: ro ? -1 : 0, onChange: (e) => set && set({ ...s, [k]: e.target.value }) });
  const wrap = { aspectRatio: '16 / 9', width: '100%', boxSizing: 'border-box', padding: '6% 7.5%', display: 'flex', flexDirection: 'column' };
  const head = (size, align) => <input {...bind('h')} placeholder="Heading" style={{ ...bare, fontSize: size, fontWeight: 700, textAlign: align || 'left', marginBottom: '3cqw' }} />;
  let inner;
  if (s.layout === 'title') {
    inner = <div style={{ ...wrap, justifyContent: 'center', alignItems: 'center' }}>{head('6cqw', 'center')}<input {...bind('a')} placeholder="Subtitle" style={{ ...bare, fontSize: '2.8cqw', color: MUTED, textAlign: 'center' }} /></div>;
  } else if (s.layout === 'blank') {
    inner = <div style={wrap} />;
  } else if (s.layout === 'cols') {
    inner = <div style={wrap}>{head('4.4cqw')}<div style={{ display: 'flex', gap: '4cqw', flex: 1 }}><textarea {...bind('a')} style={{ ...bare, fontSize: '2.4cqw', lineHeight: 1.6, flex: 1 }} /><textarea {...bind('b')} style={{ ...bare, fontSize: '2.4cqw', lineHeight: 1.6, flex: 1 }} /></div></div>;
  } else if (s.layout === 'image') {
    inner = <div style={wrap}>{head('4.4cqw')}<div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '1.4cqw', minHeight: 0 }}><div style={{ flex: 1, borderRadius: '1.4cqw', background: 'rgba(255,255,255,0.10)' }} /><input {...bind('a')} placeholder="Caption" style={{ ...bare, fontSize: '2cqw', color: MUTED, textAlign: 'center' }} /></div></div>;
  } else if (s.layout === 'bullets') {
    inner = <div style={wrap}>{head('4.4cqw')}<textarea value={String(s.a).split('\n').map((l) => '\u2022 ' + l).join('\n')} readOnly={!!ro} tabIndex={ro ? -1 : 0} onChange={(e) => set && set({ ...s, a: e.target.value.split('\n').map((l) => l.replace(/^\u2022\s?/, '')).join('\n') })} style={{ ...bare, fontSize: '2.6cqw', lineHeight: 1.8, flex: 1 }} /></div>;
  } else {
    inner = <div style={wrap}>{head('4.4cqw')}<textarea {...bind('a')} style={{ ...bare, fontSize: '2.6cqw', lineHeight: 1.7, flex: 1 }} /></div>;
  }
  return <div style={{ containerType: 'inline-size', width: '100%' }}>{inner}</div>;
}

function Present({ slides, start, onClose }) {
  const [i, setI] = useState(start);
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight' || e.key === ' ') setI((n) => Math.min(slides.length - 1, n + 1)); else if (e.key === 'ArrowLeft') setI((n) => Math.max(0, n - 1)); };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, []);
  return createPortal(
    <div onClick={() => setI((n) => Math.min(slides.length - 1, n + 1))} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ width: 'min(94vw, 160vh)', background: slides[i].bg || '#000', pointerEvents: 'none' }}><Slide s={slides[i]} ro /></div>
      <div style={{ position: 'absolute', bottom: 14, color: 'rgba(255,255,255,0.5)', fontSize: 13 }}>{(i + 1) + ' / ' + slides.length + '   Esc to exit'}</div>
      <button onClick={(e) => { e.stopPropagation(); onClose(); }} style={{ position: 'absolute', top: 14, right: 18, border: 'none', background: 'rgba(255,255,255,0.12)', color: '#fff', borderRadius: 8, padding: '6px 12px', cursor: 'pointer' }}>Exit</button>
    </div>, document.body);
}

function SlidesEd() {
  const [slides, setSlides] = useState([]);
  const [cur, setCur] = useState(0); const [pres, setPres] = useState(false);
  const setSlide = (n) => setSlides((all) => all.map((x, i) => (i === cur ? n : x)));
  if (!slides.length) {
    return (
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18 }}>
        <div style={{ textAlign: 'center' }}><div style={{ color: '#fff', fontSize: 16, fontWeight: 600 }}>Nothing here yet</div><div style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>Choose a first slide.</div></div>
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', justifyContent: 'center' }}>
          {[['Title', 'title'], ['Bullets', 'bullets'], ['Image + caption', 'image'], ['Blank', 'blank']].map(([n, k]) => (
            <button key={k} onClick={() => { setSlides([fresh(k)]); setCur(0); }} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: MUTED, fontSize: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 120, background: '#000', borderRadius: 8, overflow: 'hidden', pointerEvents: 'none', border: '1px solid ' + LINE }}><Slide s={fresh(k)} ro /></div>{n}
            </button>
          ))}
        </div>
      </div>
    );
  }
  return (<>
    <div style={{ display: 'flex', gap: 6, alignItems: 'center', overflowX: 'auto' }}>
      {slides.map((_, n) => <button key={n} onClick={() => setCur(n)} style={{ ...btn, padding: '4px 10px', background: n === cur ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)' }}>{n + 1}</button>)}
      <button style={btn} onClick={() => { setSlides((a) => a.concat(fresh('bullets'))); setCur(slides.length); }}>+ Add slide</button><button style={btn} onClick={() => { setSlides((a) => a.slice(0, cur + 1).concat([{ ...slides[cur] }], a.slice(cur + 1))); setCur(cur + 1); }}>Duplicate</button><button style={btn} onClick={() => { if (slides.length < 2) return; setSlides((a) => a.filter((_, i) => i !== cur)); setCur(Math.max(0, cur - 1)); }}>Delete</button><input type="color" title="Slide background" value={slides[cur].bg || '#000000'} onChange={(e) => setSlide({ ...slides[cur], bg: e.target.value })} style={{ width: 30, height: 30, border: 'none', background: 'transparent', padding: 0, cursor: 'pointer' }} /><button style={btn} onClick={() => setPres(true)}>Present</button>{pres ? <Present slides={slides} start={cur} onClose={() => setPres(false)} /> : null}
    </div>
    <div style={{ flex: 1, minHeight: 0, overflow: 'auto', background: 'rgba(255,255,255,0.05)', borderRadius: 12, padding: '4%', display: 'flex', alignItems: 'center' }}>
      <div style={{ width: '100%', background: slides[cur].bg || '#000', border: '1px solid ' + LINE, borderRadius: 10, boxShadow: '0 6px 24px rgba(0,0,0,0.35)' }}><Slide s={slides[cur]} set={setSlide} /></div>
    </div>
    <div style={{ display: 'flex', gap: 10, overflowX: 'auto', paddingBottom: 4 }}>
      {LAY.map(([name, key]) => (
        <button key={key} onClick={() => setSlide({ ...slides[cur], layout: key })} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: MUTED, fontSize: 11.5, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, flexShrink: 0 }}>
          <div style={{ width: 96, background: '#000', borderRadius: 6, overflow: 'hidden', pointerEvents: 'none', border: slides[cur].layout === key ? '2px solid rgba(255,255,255,0.9)' : '1px solid ' + LINE }}><Slide s={fresh(key)} ro /></div>{name}
        </button>
      ))}
    </div>
  </>);
}

function DocEd() {
  const [empty, setEmpty] = useState(true);
  const tb = (label, cmd, arg) => <button key={label} onMouseDown={(e) => { e.preventDefault(); try { document.execCommand(cmd, false, arg || null); } catch (x) {} }} style={btn}>{label}</button>;
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{tb('B', 'bold')}{tb('I', 'italic')}{tb('H', 'formatBlock', 'h2')}{tb('\u2022 List', 'insertUnorderedList')}{tb('1. List', 'insertOrderedList')}</div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: '8px 4px' }}>
        <input placeholder="Title" style={{ ...bare, fontSize: 30, fontWeight: 700, marginBottom: 10 }} />
        <div style={{ position: 'relative' }}>
          {empty ? <div style={{ position: 'absolute', top: 0, left: 0, color: MUTED, fontSize: 15, pointerEvents: 'none' }}>Start typing</div> : null}
          <div contentEditable suppressContentEditableWarning onInput={(e) => setEmpty(!e.currentTarget.textContent)} style={{ outline: 'none', minHeight: 300, color: FG, fontSize: 15, lineHeight: 1.7 }} />
        </div>
      </div>
    </div>
  );
}

function SheetEd() {
  const [grid, setGrid] = useState(() => Array.from({ length: 14 }, () => Array(6).fill('')));
  const cell = { border: '1px solid ' + LINE, padding: 0 };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div><button style={btn} onClick={() => setGrid((g) => g.concat([Array(6).fill('')]))}>+ Add row</button></div>
      <div style={{ flex: 1, overflow: 'auto', border: '1px solid ' + LINE, borderRadius: 10 }}>
        <table style={{ borderCollapse: 'collapse', width: '100%', fontSize: 13 }}>
          <thead><tr><th style={cell} />{['A', 'B', 'C', 'D', 'E', 'F'].map((c) => <th key={c} style={{ ...cell, color: MUTED, fontWeight: 500, padding: 4 }}>{c}</th>)}</tr></thead>
          <tbody>{grid.map((r, ri) => (<tr key={ri}><td style={{ ...cell, color: MUTED, width: 28, textAlign: 'center' }}>{ri + 1}</td>{r.map((v, ci) => (<td key={ci} style={cell}><input value={v} onChange={(e) => setGrid((g) => g.map((row, a) => row.map((x, b) => (a === ri && b === ci ? e.target.value : x))))} style={{ ...bare, padding: '6px 8px' }} /></td>))}</tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}

function TextEd({ kind }) {
  const ph = { Notes: 'Jot something down...', Code: '// start coding here', 'Mind map': 'Main idea\n  Branch one\n  Branch two' }[kind] || 'Start writing...';
  return <textarea autoFocus placeholder={ph} style={{ flex: 1, minHeight: 200, width: '100%', resize: 'none', padding: 14, borderRadius: 12, border: '1px solid ' + LINE, background: 'rgba(255,255,255,0.04)', color: FG, fontSize: 14, lineHeight: 1.6, outline: 'none', fontFamily: kind === 'Code' ? 'ui-monospace, Menlo, Consolas, monospace' : 'inherit' }} />;
}

function Board({ phone }) {
  const cv = useRef(null);
  const st = useRef({ down: false, x0: 0, y0: 0, snap: null, hist: [] });
  const [tool, setTool] = useState('pen');
  const W = 1200, H = 800;
  useEffect(() => {
    const c = cv.current.getContext('2d');
    c.fillStyle = BG; c.fillRect(0, 0, W, H);
    if (phone) { c.strokeStyle = 'rgba(255,255,255,0.35)'; c.lineWidth = 3; c.beginPath(); if (c.roundRect) c.roundRect(420, 30, 360, 740, 44); else c.rect(420, 30, 360, 740); c.stroke(); c.beginPath(); c.moveTo(540, 52); c.lineTo(660, 52); c.stroke(); }
  }, [phone]);
  const pos = (e) => { const r = cv.current.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  const down = (e) => {
    const c = cv.current.getContext('2d'); const s = st.current; const [x, y] = pos(e);
    s.hist.push(c.getImageData(0, 0, W, H)); if (s.hist.length > 25) s.hist.shift();
    if (tool === 'text') { const t = window.prompt('Text'); if (t) { c.fillStyle = FG; c.font = '28px sans-serif'; c.fillText(t, x, y); } else s.hist.pop(); return; }
    try { cv.current.setPointerCapture(e.pointerId); } catch (x2) {}
    s.down = true; s.x0 = x; s.y0 = y; s.snap = c.getImageData(0, 0, W, H);
    c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = tool === 'eraser' ? 28 : 3; c.strokeStyle = tool === 'eraser' ? BG : FG;
    c.beginPath(); c.moveTo(x, y);
  };
  const move = (e) => {
    const s = st.current; if (!s.down) return;
    const c = cv.current.getContext('2d'); const [x, y] = pos(e);
    if (tool === 'pen' || tool === 'eraser') { c.lineTo(x, y); c.stroke(); return; }
    c.putImageData(s.snap, 0, 0); c.strokeStyle = FG; c.lineWidth = 3; c.beginPath();
    if (tool === 'line') { c.moveTo(s.x0, s.y0); c.lineTo(x, y); }
    else if (tool === 'rect') c.rect(s.x0, s.y0, x - s.x0, y - s.y0);
    else if (tool === 'oval') c.ellipse((s.x0 + x) / 2, (s.y0 + y) / 2, Math.abs(x - s.x0) / 2, Math.abs(y - s.y0) / 2, 0, 0, Math.PI * 2);
    c.stroke();
  };
  const up = () => { st.current.down = false; };
  const undo = () => { const h = st.current.hist; if (h.length) cv.current.getContext('2d').putImageData(h.pop(), 0, 0); };
  const clear = () => { const c = cv.current.getContext('2d'); st.current.hist.push(c.getImageData(0, 0, W, H)); c.fillStyle = BG; c.fillRect(0, 0, W, H); };
  const save = () => { const a = document.createElement('a'); a.href = cv.current.toDataURL('image/png'); a.download = (phone ? 'design' : 'whiteboard') + '.png'; a.click(); };
  const T = [['pen', 'Pen'], ['line', 'Line'], ['rect', 'Box'], ['oval', 'Oval'], ['text', 'Text'], ['eraser', 'Erase']];
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {T.map(([k, n]) => <button key={k} onClick={() => setTool(k)} style={{ ...btn, background: tool === k ? 'rgba(255,255,255,0.24)' : 'rgba(255,255,255,0.08)' }}>{n}</button>)}
        <button style={btn} onClick={undo}>Undo</button><button style={btn} onClick={clear}>Clear</button><button style={btn} onClick={save}>PNG</button>
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', border: '1px solid ' + LINE, borderRadius: 12, background: BG }}>
        <canvas ref={cv} width={W} height={H} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} style={{ width: '100%', display: 'block', touchAction: 'none', cursor: tool === 'text' ? 'text' : 'crosshair' }} />
      </div>
    </div>
  );
}

function ManualBody({ kind }) { const X = EXTRA[kind]; if (X) return <X />;
  if (kind === 'Slides') return <SlidesPro />;
  if (kind === 'Docs') return <DocEd />;
  if (kind === 'Sheet') return <SheetEd />;
  if (kind === 'Whiteboard') return <Board phone={false} />;
  if (kind === 'Design') return <Board phone />;
  return <TextEd kind={kind} />;
}

export default function NewPane({ kind, onBack }) {
  const first = useRef(null);
  if (!first.current) first.current = { id: ++uid, kind };
  const [tabs, setTabs] = useState([first.current]);
  const [act, setAct] = useState(first.current.id);
  const [menu, setMenu] = useState(false);
  const last = useRef(kind);
  const add = (k) => { const t = { id: ++uid, kind: k }; setTabs((a) => a.concat(t)); setAct(t.id); setMenu(false); };
  useEffect(() => { if (kind !== last.current) { last.current = kind; add(kind); } }, [kind]);
  const close = (id) => {
    const rest = tabs.filter((t) => t.id !== id);
    if (!rest.length) { onBack(); return; }
    setTabs(rest); if (act === id) setAct(rest[rest.length - 1].id);
  };
  return (
    <div style={{ flex: 1, minHeight: 0, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 12, width: '100%', position: 'relative' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button style={btn} onClick={onBack}>{'\u2190'}</button>
        <div style={{ display: 'flex', gap: 4, overflowX: 'auto', flex: 1 }}>
          {tabs.map((t) => (
            <div key={t.id} onClick={() => setAct(t.id)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 8px 5px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: act === t.id ? '#fff' : MUTED, background: '#000000', border: '1px solid ' + (act === t.id ? LINE : 'transparent'), whiteSpace: 'nowrap' }}>
              <KindIcon kind={t.kind} size={14} />{t.kind}<span onClick={(e) => { e.stopPropagation(); close(t.id); }} style={{ opacity: 0.7, fontSize: 15, lineHeight: 1 }}>{'\u00D7'}</span>
            </div>
          ))}
        </div>
        <button style={btn} onClick={() => setMenu((m) => !m)}>+</button>
      </div>
      {menu ? (
        <div style={{ position: 'absolute', top: 42, right: 0, zIndex: 5, background: '#1e1e1c', border: '1px solid ' + LINE, borderRadius: 10, padding: 6, minWidth: 150, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          <div style={{ color: MUTED, fontSize: 11.5, padding: '4px 10px' }}>New</div>
          {KINDS.map((k) => <div key={k} onClick={() => add(k)} style={{ padding: '6px 10px', borderRadius: 6, cursor: 'pointer', color: FG, fontSize: 13.5, display: 'flex', alignItems: 'center', gap: 10 }} onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}><KindIcon kind={k} size={16} />{k}</div>)}
        </div>
      ) : null}
      {tabs.map((t) => <div key={t.id} style={{ flex: 1, minHeight: 0, display: act === t.id ? 'flex' : 'none', flexDirection: 'column', gap: 12 }}><Body kind={t.kind} /></div>)}
    </div>
  );
}
function Body({ kind }) { if (kind === 'Sheet') return <SheetPro />; return <AiBuild kind={kind} manual={<ManualBody kind={kind} />} />; }
