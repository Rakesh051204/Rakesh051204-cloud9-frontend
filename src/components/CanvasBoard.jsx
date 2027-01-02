import { useState, useRef } from 'react';

const FG = '#e8e8e4';
const LINE = 'rgba(255,255,255,0.14)';
const BG = '#161615';
const INK = ['#e8e8e4', '#7aa7ff', '#5fcf8a', '#ff9a6b', '#ff7ab6', '#f5d061'];
const WID = [2, 4, 8];

const ICON = {
  select: <path d="M5 3l14 8-6 2-2 6z" />,
  hand: <path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" />,
  pen: <path d="M4 20l4-1 11-11-3-3L5 16zM14 6l3 3" />,
  hl: <path d="M5 19h14M8 15l7-7 3 3-7 7H8z" />,
  line: <path d="M5 19L19 5" />,
  arrow: <path d="M5 19L19 5M10 5h9v9" />,
  rect: <path d="M5 6h14v12H5z" />,
  oval: <ellipse cx="12" cy="12" rx="8" ry="6" />,
  text: <path d="M6 6h12M12 6v13M9 19h6" />,
  sticky: <path d="M5 4h14v11l-5 5H5zM14 20v-5h5" />,
  erase: <path d="M7 20h12M5 15l8-8 6 6-5 5H8z" />,
  undo: <path d="M9 7L5 11l4 4M5 11h9a5 5 0 0 1 0 10h-3" />,
  redo: <path d="M15 7l4 4-4 4M19 11h-9a5 5 0 0 0 0 10h3" />,
  trash: <path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" />,
  dl: <path d="M12 4v12M7 11l5 5 5-5M5 20h14" />,
};
const TOOLS = [['select', 'Select'], ['hand', 'Pan'], ['pen', 'Pen'], ['hl', 'Highlighter'], ['line', 'Line'], ['arrow', 'Arrow'], ['rect', 'Box'], ['oval', 'Oval'], ['text', 'Text'], ['sticky', 'Sticky note'], ['erase', 'Eraser']];
const Ic = ({ k }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{ICON[k]}</svg>;

const smooth = (pts) => {
  if (pts.length < 3) return 'M' + pts.map((p) => p[0] + ',' + p[1]).join(' L');
  let d = 'M' + pts[0][0] + ',' + pts[0][1];
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2; const my = (pts[i][1] + pts[i + 1][1]) / 2;
    d += ' Q' + pts[i][0] + ',' + pts[i][1] + ' ' + mx + ',' + my;
  }
  const l = pts[pts.length - 1];
  return d + ' L' + l[0] + ',' + l[1];
};
const head = (x1, y1, x2, y2) => {
  const a = Math.atan2(y2 - y1, x2 - x1); const L = 16;
  return 'M' + (x2 - L * Math.cos(a - 0.5)) + ',' + (y2 - L * Math.sin(a - 0.5)) + ' L' + x2 + ',' + y2 + ' L' + (x2 - L * Math.cos(a + 0.5)) + ',' + (y2 - L * Math.sin(a + 0.5));
};
const wrap = (s, n) => {
  const out = []; let line = '';
  String(s).split(/\s+/).forEach((w) => {
    if ((line + ' ' + w).trim().length > n) { if (line) out.push(line); line = w; } else line = (line + ' ' + w).trim();
  });
  if (line) out.push(line);
  return out.slice(0, 6);
};

function drawItem(it) {
  const c = it.c;
  const base = { stroke: c, strokeWidth: it.w, fill: 'none', strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (it.t === 'pen' || it.t === 'hl') {
    const d = smooth(it.pts);
    return (<g><path d={d} {...base} opacity={it.t === 'hl' ? 0.35 : 1} /><path d={d} stroke="transparent" strokeWidth={16} fill="none" /></g>);
  }
  if (it.t === 'line' || it.t === 'arrow') {
    const d = 'M' + it.x1 + ',' + it.y1 + ' L' + it.x2 + ',' + it.y2 + (it.t === 'arrow' ? ' ' + head(it.x1, it.y1, it.x2, it.y2) : '');
    return (<g><path d={d} {...base} /><path d={'M' + it.x1 + ',' + it.y1 + ' L' + it.x2 + ',' + it.y2} stroke="transparent" strokeWidth={16} fill="none" /></g>);
  }
  if (it.t === 'rect') return <rect x={Math.min(it.x1, it.x2)} y={Math.min(it.y1, it.y2)} width={Math.abs(it.x2 - it.x1)} height={Math.abs(it.y2 - it.y1)} rx="8" {...base} fill={it.f ? c + '26' : 'transparent'} pointerEvents="all" />;
  if (it.t === 'oval') return <ellipse cx={(it.x1 + it.x2) / 2} cy={(it.y1 + it.y2) / 2} rx={Math.abs(it.x2 - it.x1) / 2} ry={Math.abs(it.y2 - it.y1) / 2} {...base} fill={it.f ? c + '26' : 'transparent'} pointerEvents="all" />;
  if (it.t === 'text') return <text x={it.x} y={it.y} fill={c} fontSize={it.s || 26} fontFamily="Inter, Segoe UI, sans-serif">{it.tx}</text>;
  const lines = wrap(it.tx, 16);
  return (
    <g>
      <rect x={it.x} y={it.y} width="170" height="124" rx="10" fill={it.c} />
      {lines.map((l, i) => <text key={i} x={it.x + 14} y={it.y + 30 + i * 20} fill="#1a1a1a" fontSize="15" fontFamily="Inter, Segoe UI, sans-serif">{l}</text>)}
    </g>
  );
}

function Board({ phone }) {
  const [items, setItems] = useState([]);
  const [undo, setUndo] = useState([]);
  const [redo, setRedo] = useState([]);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState(INK[0]);
  const [width, setWidth] = useState(4);
  const [fill, setFill] = useState(false);
  const [draft, setDraft] = useState(null);
  const [sel, setSel] = useState(null);
  const [view, setView] = useState([0, 0]);
  const [ed, setEd] = useState(null);
  const svg = useRef(null);
  const drag = useRef(null);
  const edRef = useRef(null);
  const pid = useRef('stbd' + Math.floor(Math.random() * 1e6));

  const openEd = (v) => { edRef.current = v; setEd(v); };
  const push = (next) => { setUndo((u) => u.concat([items]).slice(-50)); setRedo([]); setItems(next); };
  const snap = () => { setUndo((u) => u.concat([items]).slice(-50)); setRedo([]); };
  const pt = (e) => { const r = svg.current.getBoundingClientRect(); return [e.clientX - r.left - view[0], e.clientY - r.top - view[1]]; };
  const cap = (e) => { try { svg.current.setPointerCapture(e.pointerId); } catch (x) {} };
  const eraseAt = (e) => {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const g = el && el.closest ? el.closest('[data-id]') : null;
    if (g && svg.current.contains(g)) { const id = Number(g.getAttribute('data-id')); setItems((a) => a.filter((_, i) => i !== id)); setSel(null); }
  };
  const commitEd = () => {
    const v = edRef.current; if (!v) return;
    edRef.current = null; setEd(null);
    if (v.t.trim()) push(items.concat([v.kind === 'text' ? { t: 'text', x: v.x, y: v.y, tx: v.t, c: color, s: 18 + width * 3 } : { t: 'sticky', x: v.x, y: v.y, tx: v.t, c: '#f5d061' }]));
  };

  const down = (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const [x, y] = pt(e);
    if (tool === 'hand') { drag.current = { k: 'pan', sx: e.clientX, sy: e.clientY, v: view }; cap(e); }
    else if (tool === 'select') {
      const g = e.target.closest ? e.target.closest('[data-id]') : null;
      if (g) { const id = Number(g.getAttribute('data-id')); setSel(id); snap(); drag.current = { k: 'move', id, x, y, dx: items[id].dx || 0, dy: items[id].dy || 0 }; cap(e); } else setSel(null);
    } else if (tool === 'erase') { snap(); drag.current = { k: 'erase' }; eraseAt(e); cap(e); }
    else if (tool === 'text' || tool === 'sticky') { drag.current = { k: 'place', x, y }; }
    else {
      const base = { c: color, w: tool === 'hl' ? 18 : width, t: tool };
      setDraft(tool === 'pen' || tool === 'hl' ? { ...base, pts: [[x, y], [x, y]] } : { ...base, x1: x, y1: y, x2: x, y2: y, f: fill });
      drag.current = { k: 'draw' }; cap(e);
    }
  };
  const move = (e) => {
    const d = drag.current; if (!d) return;
    const [x, y] = pt(e);
    if (d.k === 'pan') setView([d.v[0] + e.clientX - d.sx, d.v[1] + e.clientY - d.sy]);
    else if (d.k === 'move') setItems((a) => a.map((it, i) => (i === d.id ? { ...it, dx: d.dx + x - d.x, dy: d.dy + y - d.y } : it)));
    else if (d.k === 'erase') eraseAt(e);
    else if (d.k === 'draw') setDraft((it) => (it ? (it.pts ? { ...it, pts: it.pts.concat([[x, y]]) } : { ...it, x2: x, y2: y }) : it));
  };
  const up = () => {
    const d = drag.current; drag.current = null;
    if (!d) return;
    if (d.k === 'place') openEd({ x: d.x, y: d.y, t: '', kind: tool });
    if (d.k === 'draw' && draft) {
      const tiny = !draft.pts && Math.abs(draft.x2 - draft.x1) < 3 && Math.abs(draft.y2 - draft.y1) < 3;
      if (!tiny) push(items.concat([draft]));
      setDraft(null);
    }
  };
  const doUndo = () => { if (!undo.length) return; setRedo((r) => r.concat([items])); setItems(undo[undo.length - 1]); setUndo((u) => u.slice(0, -1)); setSel(null); };
  const doRedo = () => { if (!redo.length) return; setUndo((u) => u.concat([items])); setItems(redo[redo.length - 1]); setRedo((r) => r.slice(0, -1)); };
  const delSel = () => { if (sel === null) return; push(items.filter((_, i) => i !== sel)); setSel(null); };
  const onKey = (e) => {
    if (edRef.current) return;
    if (e.key === 'Delete' || e.key === 'Backspace') delSel();
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); doUndo(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); doRedo(); }
  };
  const exportPng = () => {
    const s = svg.current; const r = s.getBoundingClientRect();
    const c = s.cloneNode(true);
    c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('width', r.width); c.setAttribute('height', r.height);
    const bg = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    bg.setAttribute('width', '100%'); bg.setAttribute('height', '100%'); bg.setAttribute('fill', BG);
    c.insertBefore(bg, c.firstChild);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(c)], { type: 'image/svg+xml;charset=utf-8' }));
    const img = new Image();
    img.onload = () => {
      const cv = document.createElement('canvas'); cv.width = r.width * 2; cv.height = r.height * 2;
      const g = cv.getContext('2d'); g.scale(2, 2); g.drawImage(img, 0, 0); URL.revokeObjectURL(url);
      const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = (phone ? 'design' : 'whiteboard') + '.png'; a.click();
    };
    img.src = url;
  };

  const tb = (on) => ({ width: 34, height: 34, borderRadius: 10, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', background: on ? 'rgba(255,255,255,0.18)' : 'transparent', color: FG, flexShrink: 0 });
  const sep = <div style={{ width: 1, height: 20, background: LINE, margin: '0 4px' }} />;
  const cursor = tool === 'select' ? 'default' : tool === 'hand' ? 'grab' : tool === 'erase' ? 'cell' : tool === 'text' ? 'text' : 'crosshair';

  return (
    <div tabIndex={0} onKeyDown={onKey} style={{ flex: 1, minHeight: 0, position: 'relative', borderRadius: 14, overflow: 'hidden', background: BG, border: '1px solid ' + LINE, outline: 'none' }}>
      <svg ref={svg} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onWheel={(e) => setView((v) => [v[0] - e.deltaX, v[1] - e.deltaY])} style={{ width: '100%', height: '100%', display: 'block', touchAction: 'none', cursor: cursor }}>
        <defs>
          <pattern id={pid.current} width="24" height="24" patternUnits="userSpaceOnUse" x={view[0]} y={view[1]}><circle cx="1.5" cy="1.5" r="1.1" fill="rgba(255,255,255,0.16)" /></pattern>
        </defs>
        <rect width="100%" height="100%" fill={'url(#' + pid.current + ')'} />
        <g transform={'translate(' + view[0] + ',' + view[1] + ')'}>
          {phone ? (<g pointerEvents="none"><rect x="40" y="30" width="360" height="720" rx="46" fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth="3" /><rect x="160" y="46" width="120" height="14" rx="7" fill="rgba(255,255,255,0.25)" /></g>) : null}
          {items.map((it, i) => (
            <g key={i} data-id={i} transform={'translate(' + (it.dx || 0) + ',' + (it.dy || 0) + ')'} style={{ filter: sel === i ? 'drop-shadow(0 0 3px #7aa7ff)' : 'none', cursor: tool === 'select' ? 'move' : 'inherit' }}>{drawItem(it)}</g>
          ))}
          {draft ? <g pointerEvents="none">{drawItem(draft)}</g> : null}
        </g>
      </svg>
      {ed ? (
        <input autoFocus value={ed.t} placeholder={ed.kind === 'sticky' ? 'Note...' : 'Type...'} onChange={(e) => openEd({ ...edRef.current, t: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') commitEd(); else if (e.key === 'Escape') { edRef.current = null; setEd(null); } }} onBlur={commitEd} style={{ position: 'absolute', left: ed.x + view[0], top: ed.y + view[1] - 16, minWidth: 140, padding: '6px 10px', borderRadius: 8, border: '1px solid #7aa7ff', background: '#1f1f1d', color: FG, fontSize: 16, outline: 'none' }} />
      ) : null}
      <div style={{ position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)', maxWidth: '96%', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: 2, padding: 6, borderRadius: 16, background: '#1f1f1d', border: '1px solid ' + LINE, boxShadow: '0 8px 28px rgba(0,0,0,0.45)' }}>
        {TOOLS.map(([k, n]) => <button key={k} title={n} onClick={() => setTool(k)} style={tb(tool === k)}><Ic k={k} /></button>)}
        {sep}
        {INK.map((c) => <button key={c} title="Color" onClick={() => setColor(c)} style={{ width: 22, height: 22, borderRadius: 11, background: c, cursor: 'pointer', margin: '0 2px', border: color === c ? '2px solid #fff' : '2px solid transparent', boxSizing: 'border-box', flexShrink: 0 }} />)}
        {sep}
        {WID.map((w) => <button key={w} title="Stroke size" onClick={() => setWidth(w)} style={tb(width === w)}><span style={{ width: w + 4, height: w + 4, borderRadius: '50%', background: FG }} /></button>)}
        <button title="Fill shapes" onClick={() => setFill((f) => !f)} style={{ ...tb(fill), width: 'auto', padding: '0 10px', fontSize: 12.5 }}>Fill</button>
        {sep}
        <button title="Undo" onClick={doUndo} style={tb(false)}><Ic k="undo" /></button>
        <button title="Redo" onClick={doRedo} style={tb(false)}><Ic k="redo" /></button>
        <button title="Delete selected" onClick={delSel} style={tb(false)}><Ic k="trash" /></button>
        <button title="Clear board" onClick={() => { if (items.length) { push([]); setSel(null); } }} style={{ ...tb(false), width: 'auto', padding: '0 10px', fontSize: 12.5 }}>Clear</button>
        <button title="Download PNG" onClick={exportPng} style={tb(false)}><Ic k="dl" /></button>
      </div>
    </div>
  );
}

export const BoardPro = () => <Board />;
export const DesignPro = () => <Board phone />;