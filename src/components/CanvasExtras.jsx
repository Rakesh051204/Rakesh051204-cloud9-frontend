import { useState, useRef } from 'react';
import { BoardPro, DesignPro } from './CanvasBoard';
import { AnimPro } from './CanvasAnim';

const FG = '#e8e8e4';
const MUTED = 'rgba(255,255,255,0.55)';
const LINE = 'rgba(255,255,255,0.14)';
const BG = '#161615';
const PAL = ['#7aa7ff', '#5fcf8a', '#ff9a6b', '#ff7ab6', '#a78bfa', '#f5d061'];
const bare = { background: 'transparent', border: 'none', outline: 'none', color: FG, fontFamily: 'inherit', padding: 0, margin: 0 };
const btn = { border: 'none', background: 'rgba(255,255,255,0.08)', color: FG, borderRadius: 8, padding: '6px 12px', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' };
const on = { background: 'rgba(255,255,255,0.24)' };
const copyText = (s) => { try { navigator.clipboard.writeText(s); } catch (e) {} };

/* ---------------- Sheet ---------------- */
const NC = 12;
const NR = 40;
const colName = (c) => String.fromCharCode(65 + c);
const keyOf = (r, c) => r + ',' + c;
const parseRef = (s) => { const m = /^([A-Z])(\d+)$/.exec(s); return m ? [Number(m[2]) - 1, m[1].charCodeAt(0) - 65] : null; };

function makeEval(cells) {
  const cache = {};
  const flat = (a) => a.reduce((x, y) => x.concat(Array.isArray(y) ? y : [y]), []);
  const nums = (a) => flat(a).filter((v) => typeof v === 'number');
  const get = (r, c, d) => {
    const k = keyOf(r, c);
    if (k in cache) return cache[k];
    const raw = (cells[k] && cells[k].v) || '';
    let out;
    if (d > 25) out = '#REF!';
    else if (raw[0] === '=') out = calc(raw.slice(1), d);
    else if (raw !== '' && !isNaN(Number(raw))) out = Number(raw);
    else out = raw;
    cache[k] = out;
    return out;
  };
  const calc = (src, d) => {
    try {
      const ex = src.toUpperCase();
      const rest = ex.replace(/[A-Z]\d+:[A-Z]\d+/g, '').replace(/[A-Z]\d+/g, '').replace(/\b(SUM|AVERAGE|MIN|MAX|COUNT|IF|ROUND|ABS)\b/g, '');
      if (!/^[\d\s+\-*/().,<>=!%]*$/.test(rest)) return '#NAME?';
      let js = ex.replace(/([A-Z]\d+):([A-Z]\d+)/g, (m, a, b) => 'R("' + a + '","' + b + '")').replace(/\b([A-Z]\d+)\b(?!")/g, (m, a) => 'C("' + a + '")');
      js = js.replace(/<>/g, '!=').replace(/([^<>!=])=([^=])/g, '$1==$2').replace(/%/g, '/100');
      const C = (a) => { const p = parseRef(a); const v = p ? get(p[0], p[1], d + 1) : 0; return v === '' ? 0 : v; };
      const R = (a, b) => {
        const A = parseRef(a); const B = parseRef(b); const out = [];
        if (!A || !B) return out;
        for (let r = Math.min(A[0], B[0]); r <= Math.max(A[0], B[0]); r++) for (let c = Math.min(A[1], B[1]); c <= Math.max(A[1], B[1]); c++) out.push(get(r, c, d + 1));
        return out;
      };
      const SUM = (...a) => nums(a).reduce((x, y) => x + y, 0);
      const AVERAGE = (...a) => { const n = nums(a); return n.length ? n.reduce((x, y) => x + y, 0) / n.length : 0; };
      const MIN = (...a) => Math.min(...nums(a));
      const MAX = (...a) => Math.max(...nums(a));
      const COUNT = (...a) => nums(a).length;
      const IF = (c, a, b) => (c ? a : b);
      const ROUND = (x, n) => Number(Number(x).toFixed(n || 0));
      const ABS = (x) => Math.abs(x);
      const v = new Function('C', 'R', 'SUM', 'AVERAGE', 'MIN', 'MAX', 'COUNT', 'IF', 'ROUND', 'ABS', 'return (' + js + ')')(C, R, SUM, AVERAGE, MIN, MAX, COUNT, IF, ROUND, ABS);
      return typeof v === 'number' && !isFinite(v) ? '#DIV/0!' : v;
    } catch (e) { return '#ERROR'; }
  };
  return (r, c) => get(r, c, 0);
}

const fmtv = (v, f) => {
  if (typeof v !== 'number') return v === undefined || v === null ? '' : String(v);
  if (f === 'cur') return '$' + v.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  if (f === 'pct') return (v * 100).toFixed(1) + '%';
  if (f === 'dec') return v.toFixed(2);
  return String(Math.round(v * 1e6) / 1e6);
};

function SheetPro() {
  const [sheets, setSheets] = useState([{ name: 'Sheet1', cells: {} }]);
  const [si, setSi] = useState(0);
  const [sel, setSel] = useState([0, 0]);
  const [edit, setEdit] = useState(null);
  const box = useRef(null);
  const cells = sheets[si].cells;
  const get = makeEval(cells);
  const kk = keyOf(sel[0], sel[1]);
  const cur = cells[kk] || {};
  const patch = (k, p) => setSheets((all) => all.map((s, i) => (i === si ? { ...s, cells: { ...s.cells, [k]: { ...(s.cells[k] || {}), ...p } } } : s)));
  const patchSel = (p) => patch(kk, p);
  const go = (r, c) => {
    const rr = Math.max(0, Math.min(NR - 1, r)); const cc = Math.max(0, Math.min(NC - 1, c));
    setSel([rr, cc]);
    const el = box.current && box.current.querySelector('[data-cell="' + rr + ',' + cc + '"]');
    if (el) el.focus();
  };
  const autosum = () => {
    let r = sel[0] - 1; let n = 0;
    while (r >= 0 && typeof get(r, sel[1]) === 'number') { r--; n++; }
    if (n) patchSel({ v: '=SUM(' + colName(sel[1]) + (r + 2) + ':' + colName(sel[1]) + sel[0] + ')' });
  };
  const csv = () => {
    let last = 0;
    Object.keys(cells).forEach((k) => { last = Math.max(last, Number(k.split(',')[0])); });
    const rows = [];
    for (let r = 0; r <= last; r++) {
      const row = [];
      for (let c = 0; c < NC; c++) row.push('"' + String(fmtv(get(r, c), (cells[keyOf(r, c)] || {}).f)).replace(/"/g, '""') + '"');
      rows.push(row.join(','));
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([rows.join('\n')], { type: 'text/csv' }));
    a.download = sheets[si].name + '.csv';
    a.click();
  };
  const tb = (label, isOn, fn, title) => (
    <button key={title} title={title} onMouseDown={(e) => e.preventDefault()} onClick={fn} style={{ border: 'none', cursor: 'pointer', minWidth: 30, height: 30, borderRadius: 8, fontSize: 13, color: FG, background: isOn ? 'rgba(255,255,255,0.24)' : 'transparent' }}>{label}</button>
  );
  const cp = { width: 28, height: 28, border: 'none', background: 'transparent', padding: 0, cursor: 'pointer' };
  const cols = Array.from({ length: NC }, (_, i) => i);
  const rowsA = Array.from({ length: NR }, (_, i) => i);
  const hd = { position: 'sticky', top: 0, zIndex: 2, background: '#1c1c1a', color: MUTED, fontWeight: 500, fontSize: 12, padding: '5px 0', borderRight: '1px solid ' + LINE, borderBottom: '1px solid ' + LINE, minWidth: 108 };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, border: '1px solid ' + LINE, borderRadius: 10, padding: '6px 10px' }}>
        <span style={{ color: FG, fontSize: 13, minWidth: 34 }}>{colName(sel[1]) + (sel[0] + 1)}</span>
        <span style={{ color: MUTED, fontStyle: 'italic' }}>fx</span>
        <input value={cur.v || ''} onChange={(e) => patchSel({ v: e.target.value })} placeholder="Type a value, or = for a formula like =SUM(A1:A5)" style={{ ...bare, flex: 1, fontSize: 13 }} />
      </div>
      <div ref={box} style={{ flex: 1, minHeight: 0, overflow: 'auto', border: '1px solid ' + LINE, borderRadius: 10 }}>
        <table style={{ borderCollapse: 'separate', borderSpacing: 0, fontSize: 13 }}>
          <thead>
            <tr>
              <th style={{ ...hd, left: 0, zIndex: 3, minWidth: 40 }} />
              {cols.map((c) => <th key={c} style={{ ...hd, color: sel[1] === c ? '#fff' : MUTED, background: sel[1] === c ? '#2a2f3a' : '#1c1c1a' }}>{colName(c)}</th>)}
            </tr>
          </thead>
          <tbody>
            {rowsA.map((r) => (
              <tr key={r}>
                <td style={{ position: 'sticky', left: 0, zIndex: 1, background: sel[0] === r ? '#2a2f3a' : '#1c1c1a', color: sel[0] === r ? '#fff' : MUTED, textAlign: 'center', fontSize: 12, borderRight: '1px solid ' + LINE, borderBottom: '1px solid ' + LINE, minWidth: 40 }}>{r + 1}</td>
                {cols.map((c) => {
                  const k = keyOf(r, c); const cd = cells[k] || {}; const val = get(r, c);
                  return (
                    <td key={c} style={{ borderRight: '1px solid ' + LINE, borderBottom: '1px solid ' + LINE, background: cd.bg || 'transparent', outline: sel[0] === r && sel[1] === c ? '2px solid #7aa7ff' : 'none', outlineOffset: -2, padding: 0 }}>
                      <input
                        data-cell={k}
                        value={edit === k ? (cd.v || '') : fmtv(val, cd.f)}
                        onFocus={() => { setSel([r, c]); setEdit(k); }}
                        onBlur={() => setEdit(null)}
                        onChange={(e) => patch(k, { v: e.target.value })}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); go(r + 1, c); }
                          else if (e.key === 'ArrowUp') { e.preventDefault(); go(r - 1, c); }
                        }}
                        style={{ ...bare, width: '100%', boxSizing: 'border-box', padding: '6px 8px', fontSize: 13, textAlign: cd.al || (typeof val === 'number' ? 'right' : 'left'), fontWeight: cd.b ? 700 : 400, fontStyle: cd.i ? 'italic' : 'normal', textDecoration: cd.u ? 'underline' : 'none', color: cd.color || FG }}
                      />
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div style={{ display: 'flex', justifyContent: 'center' }}>
        <div style={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', padding: '5px 8px', borderRadius: 14, background: '#1f1f1d', border: '1px solid ' + LINE }}>
          {tb(<b>B</b>, cur.b, () => patchSel({ b: !cur.b }), 'Bold')}
          {tb(<i>I</i>, cur.i, () => patchSel({ i: !cur.i }), 'Italic')}
          {tb(<u>U</u>, cur.u, () => patchSel({ u: !cur.u }), 'Underline')}
          {tb('L', cur.al === 'left', () => patchSel({ al: 'left' }), 'Align left')}
          {tb('C', cur.al === 'center', () => patchSel({ al: 'center' }), 'Align center')}
          {tb('R', cur.al === 'right', () => patchSel({ al: 'right' }), 'Align right')}
          <input type="color" title="Text color" value={cur.color || '#e8e8e4'} onChange={(e) => patchSel({ color: e.target.value })} style={cp} />
          <input type="color" title="Fill color" value={cur.bg || '#161615'} onChange={(e) => patchSel({ bg: e.target.value })} style={cp} />
          {tb('$', cur.f === 'cur', () => patchSel({ f: cur.f === 'cur' ? undefined : 'cur' }), 'Currency')}
          {tb('%', cur.f === 'pct', () => patchSel({ f: cur.f === 'pct' ? undefined : 'pct' }), 'Percent')}
          {tb('.00', cur.f === 'dec', () => patchSel({ f: cur.f === 'dec' ? undefined : 'dec' }), 'Two decimals')}
          {tb('\u03A3', false, autosum, 'Sum the numbers above')}
          {tb('Clear', false, () => patchSel({ b: false, i: false, u: false, al: undefined, color: undefined, bg: undefined, f: undefined }), 'Clear formatting')}
          {tb('CSV', false, csv, 'Download as CSV')}
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflowX: 'auto' }}>
        <button style={btn} onClick={() => { setSheets((a) => a.concat({ name: 'Sheet' + (a.length + 1), cells: {} })); setSi(sheets.length); }}>+</button>
        {sheets.map((s, i) => (
          <button key={i} onClick={() => setSi(i)} onDoubleClick={() => { const n = window.prompt('Rename sheet', s.name); if (n && n.trim()) setSheets((a) => a.map((x, j) => (j === i ? { ...x, name: n.trim() } : x))); }} style={{ ...btn, background: i === si ? 'rgba(255,255,255,0.22)' : 'transparent' }}>{s.name}</button>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Chart ---------------- */
function ChartEd() {
  const [txt, setTxt] = useState('Jan, 12\nFeb, 19\nMar, 7\nApr, 15');
  const [type, setType] = useState('Bar');
  const rows = txt.split('\n').map((l) => { const i = l.lastIndexOf(','); if (i < 0) return null; const v = Number(l.slice(i + 1)); return isNaN(v) ? null : { n: l.slice(0, i).trim(), v }; }).filter(Boolean);
  const W = 520; const H = 300; const P = 36;
  const max = Math.max(1, ...rows.map((r) => r.v));
  const tot = rows.reduce((a, r) => a + r.v, 0) || 1;
  let body = null;
  if (type === 'Bar') {
    const bw = (W - P * 2) / Math.max(1, rows.length);
    body = rows.map((r, i) => {
      const h = (r.v / max) * (H - P * 2);
      return (<g key={i}><rect x={P + i * bw + bw * 0.15} y={H - P - h} width={bw * 0.7} height={h} rx={5} fill={PAL[i % PAL.length]} /><text x={P + i * bw + bw / 2} y={H - P + 16} fill={MUTED} fontSize="12" textAnchor="middle">{r.n}</text><text x={P + i * bw + bw / 2} y={H - P - h - 6} fill={FG} fontSize="12" textAnchor="middle">{r.v}</text></g>);
    });
  } else if (type === 'Line') {
    const st = (W - P * 2) / Math.max(1, rows.length - 1);
    const pts = rows.map((r, i) => [P + i * st, H - P - (r.v / max) * (H - P * 2)]);
    body = (<g><polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke="#7aa7ff" strokeWidth="3" strokeLinejoin="round" />{pts.map((p, i) => (<g key={i}><circle cx={p[0]} cy={p[1]} r="5" fill="#7aa7ff" /><text x={p[0]} y={H - P + 16} fill={MUTED} fontSize="12" textAnchor="middle">{rows[i].n}</text></g>))}</g>);
  } else {
    let a0 = -Math.PI / 2; const R = 110; const cx = W / 2; const cy = H / 2;
    const slices = rows.map((r, i) => {
      const a1 = a0 + (r.v / tot) * Math.PI * 2; const big = a1 - a0 > Math.PI ? 1 : 0;
      const d = 'M' + cx + ',' + cy + ' L' + (cx + R * Math.cos(a0)) + ',' + (cy + R * Math.sin(a0)) + ' A' + R + ',' + R + ' 0 ' + big + ' 1 ' + (cx + R * Math.cos(a1)) + ',' + (cy + R * Math.sin(a1)) + ' Z';
      a0 = a1;
      return <path key={i} d={d} fill={PAL[i % PAL.length]} stroke={BG} strokeWidth="2" />;
    });
    body = (<g>{slices}{type === 'Donut' ? <circle cx={cx} cy={cy} r={58} fill={BG} /> : null}</g>);
  }
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10, overflow: 'auto' }}>
      <div style={{ display: 'flex', gap: 6 }}>{['Bar', 'Line', 'Pie', 'Donut'].map((t) => <button key={t} onClick={() => setType(t)} style={{ ...btn, ...(type === t ? on : {}) }}>{t}</button>)}</div>
      <div style={{ border: '1px solid ' + LINE, borderRadius: 12, background: BG, padding: 8 }}>
        <svg viewBox={'0 0 ' + W + ' ' + H} style={{ width: '100%', display: 'block' }}>
          {(type === 'Bar' || type === 'Line') ? <line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke={LINE} /> : null}
          {body}
        </svg>
        {(type === 'Pie' || type === 'Donut') ? <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center', color: MUTED, fontSize: 12, paddingTop: 4 }}>{rows.map((r, i) => <span key={i}><span style={{ display: 'inline-block', width: 9, height: 9, borderRadius: 5, background: PAL[i % PAL.length], marginRight: 5 }} />{r.n + ' ' + Math.round(r.v / tot * 100) + '%'}</span>)}</div> : null}
      </div>
      <div style={{ color: MUTED, fontSize: 12 }}>One row per line: label, number</div>
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} style={{ ...bare, minHeight: 120, resize: 'none', padding: 12, borderRadius: 12, border: '1px solid ' + LINE, background: 'rgba(255,255,255,0.04)', fontSize: 13.5, lineHeight: 1.6 }} />
    </div>
  );
}

/* ---------------- Kanban ---------------- */
function Kanban() {
  const [cols, setCols] = useState([{ n: 'To do', c: [] }, { n: 'Doing', c: [] }, { n: 'Done', c: [] }]);
  const [draft, setDraft] = useState(['', '', '']);
  const add = (i) => {
    const t = draft[i].trim(); if (!t) return;
    setCols((a) => a.map((x, j) => (j === i ? { ...x, c: x.c.concat(t) } : x)));
    setDraft((d) => d.map((x, j) => (j === i ? '' : x)));
  };
  const move = (i, k, dir) => setCols((a) => {
    const t = a[i].c[k];
    return a.map((x, j) => { if (j === i) return { ...x, c: x.c.filter((_, q) => q !== k) }; if (j === i + dir) return { ...x, c: x.c.concat(t) }; return x; });
  });
  const del = (i, k) => setCols((a) => a.map((x, j) => (j === i ? { ...x, c: x.c.filter((_, q) => q !== k) } : x)));
  const total = cols.reduce((n, x) => n + x.c.length, 0);
  const pct = total ? Math.round(cols[2].c.length / total * 100) : 0;
  const ib = { border: 'none', background: 'transparent', color: MUTED, cursor: 'pointer', fontSize: 15, padding: '0 4px' };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: MUTED, fontSize: 12.5 }}>
        <div style={{ flex: 1, height: 6, borderRadius: 4, background: 'rgba(255,255,255,0.10)', overflow: 'hidden' }}><div style={{ width: pct + '%', height: '100%', background: '#5fcf8a', transition: 'width .3s ease' }} /></div>
        {pct + '% done'}
      </div>
      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10, overflowX: 'auto' }}>
        {cols.map((col, i) => (
          <div key={i} style={{ flex: 1, minWidth: 150, display: 'flex', flexDirection: 'column', gap: 8, background: 'rgba(255,255,255,0.04)', border: '1px solid ' + LINE, borderRadius: 12, padding: 10, overflow: 'auto' }}>
            <div style={{ color: '#fff', fontSize: 13.5, fontWeight: 600 }}>{col.n} <span style={{ color: MUTED, fontWeight: 400 }}>{col.c.length}</span></div>
            {col.c.map((t, k) => (
              <div key={k} style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 10, padding: '8px 10px', color: FG, fontSize: 13.5 }}>
                <div style={{ marginBottom: 4 }}>{t}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>{i > 0 ? <button style={ib} onClick={() => move(i, k, -1)}>{'\u2039'}</button> : null}{i < 2 ? <button style={ib} onClick={() => move(i, k, 1)}>{'\u203A'}</button> : null}</span>
                  <button style={ib} onClick={() => del(i, k)}>{'\u00D7'}</button>
                </div>
              </div>
            ))}
            <input value={draft[i]} onChange={(e) => setDraft((d) => d.map((x, j) => (j === i ? e.target.value : x)))} onKeyDown={(e) => { if (e.key === 'Enter') add(i); }} placeholder="+ Add card" style={{ ...bare, fontSize: 13, padding: '6px 4px', color: MUTED }} />
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------------- Animation studio ---------------- */
function AnimEd() {
  const [p, setP] = useState({ shape: 'Circle', x: 200, rot: 180, scale: 1.4, dur: 1.6, ease: 'ease-in-out', color: '#7aa7ff', dir: 'alternate' });
  const [key, setKey] = useState(0);
  const set = (k, v) => setP((o) => ({ ...o, [k]: v }));
  const css = '@keyframes stoicAnim{from{transform:translateX(0) rotate(0deg) scale(1)}to{transform:translateX(' + p.x + 'px) rotate(' + p.rot + 'deg) scale(' + p.scale + ')}}';
  const rule = 'animation:stoicAnim ' + p.dur + 's ' + p.ease + ' infinite ' + p.dir + ';';
  const sl = (label, k, min, max, step) => (
    <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, color: MUTED, fontSize: 12.5 }}>
      <span style={{ width: 70 }}>{label}</span>
      <input type="range" min={min} max={max} step={step} value={p[k]} onChange={(e) => set(k, Number(e.target.value))} style={{ flex: 1 }} />
      <span style={{ width: 40, textAlign: 'right', color: FG }}>{p[k]}</span>
    </label>
  );
  const preset = (o) => { setP((x) => ({ ...x, ...o })); setKey((n) => n + 1); };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 12, overflow: 'auto' }}>
      <style>{css}</style>
      <div style={{ height: 190, border: '1px solid ' + LINE, borderRadius: 12, background: BG, display: 'flex', alignItems: 'center', paddingLeft: 40, overflow: 'hidden' }}>
        <div key={key} style={{ width: 56, height: 56, background: p.color, borderRadius: p.shape === 'Circle' ? '50%' : 10, animation: 'stoicAnim ' + p.dur + 's ' + p.ease + ' infinite ' + p.dir }} />
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        <button style={btn} onClick={() => preset({ x: 0, rot: 360, scale: 1, dir: 'normal', ease: 'linear' })}>Spin</button>
        <button style={btn} onClick={() => preset({ x: 240, rot: 0, scale: 1, dir: 'alternate', ease: 'ease-in-out' })}>Slide</button>
        <button style={btn} onClick={() => preset({ x: 0, rot: 0, scale: 1.7, dir: 'alternate', ease: 'ease-in-out' })}>Pulse</button>
        <button style={{ ...btn, ...(p.shape === 'Circle' ? on : {}) }} onClick={() => set('shape', 'Circle')}>Circle</button>
        <button style={{ ...btn, ...(p.shape === 'Square' ? on : {}) }} onClick={() => set('shape', 'Square')}>Square</button>
        <input type="color" value={p.color} onChange={(e) => set('color', e.target.value)} style={{ width: 32, height: 32, border: 'none', background: 'transparent', padding: 0, cursor: 'pointer' }} />
        <button style={btn} onClick={() => setKey((n) => n + 1)}>Replay</button>
        <button style={btn} onClick={() => copyText(css + '\n.box{' + rule + '}')}>Copy CSS</button>
      </div>
      {sl('Move X', 'x', 0, 300, 10)}
      {sl('Rotate', 'rot', 0, 720, 15)}
      {sl('Scale', 'scale', 0.4, 3, 0.1)}
      {sl('Seconds', 'dur', 0.3, 5, 0.1)}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {['linear', 'ease', 'ease-in-out', 'cubic-bezier(0.34,1.56,0.64,1)'].map((e) => <button key={e} onClick={() => set('ease', e)} style={{ ...btn, ...(p.ease === e ? on : {}) }}>{e.indexOf('cubic') === 0 ? 'bounce' : e}</button>)}
      </div>
    </div>
  );
}

/* ---------------- Mobile app builder ---------------- */
const BLK = { Header: 'My App', Hero: 'Welcome back', Card: 'Card title', Button: 'Get started', Input: 'Search...', List: 'List item', Image: 'Image', Tabs: 'Home' };
function AppEd() {
  const [blocks, setBlocks] = useState([{ t: 'Header', x: 'My App' }, { t: 'Hero', x: 'Welcome back' }, { t: 'Button', x: 'Get started' }]);
  const [sel, setSel] = useState(0);
  const add = (t) => { setBlocks((b) => b.concat({ t, x: BLK[t] })); setSel(blocks.length); };
  const upd = (x) => setBlocks((b) => b.map((y, i) => (i === sel ? { ...y, x } : y)));
  const mv = (d) => { const j = sel + d; if (j < 0 || j >= blocks.length) return; const n = blocks.slice(); const t = n[sel]; n[sel] = n[j]; n[j] = t; setBlocks(n); setSel(j); };
  const del = () => { setBlocks((b) => b.filter((_, i) => i !== sel)); setSel(0); };
  const html = '<div style="max-width:360px;margin:auto;font-family:sans-serif;background:#0f0f10;color:#eee;padding:12px">' + blocks.map((b) => '<div style="margin:10px 0;padding:12px;border-radius:12px;background:#1f1f22;text-align:center">' + b.t + ': ' + b.x + '</div>').join('') + '</div>';
  const draw = (b) => {
    if (b.t === 'Header') return <div style={{ padding: '14px 0', textAlign: 'center', fontWeight: 700, fontSize: 16, borderBottom: '1px solid ' + LINE }}>{b.x}</div>;
    if (b.t === 'Hero') return <div style={{ padding: '22px 16px' }}><div style={{ fontSize: 24, fontWeight: 700 }}>{b.x}</div><div style={{ color: MUTED, fontSize: 13, marginTop: 4 }}>Here is what is new today.</div></div>;
    if (b.t === 'Card') return <div style={{ margin: '8px 14px', padding: 14, borderRadius: 14, background: 'rgba(255,255,255,0.08)' }}><div style={{ fontWeight: 600 }}>{b.x}</div><div style={{ color: MUTED, fontSize: 12.5, marginTop: 4 }}>Short description goes here.</div></div>;
    if (b.t === 'Button') return <div style={{ margin: '10px 14px', padding: '12px 0', borderRadius: 14, background: '#7aa7ff', color: '#0b1020', textAlign: 'center', fontWeight: 600 }}>{b.x}</div>;
    if (b.t === 'Input') return <div style={{ margin: '8px 14px', padding: '10px 14px', borderRadius: 22, border: '1px solid ' + LINE, color: MUTED, fontSize: 13.5 }}>{b.x}</div>;
    if (b.t === 'List') return <div style={{ margin: '4px 14px', padding: '10px 0', display: 'flex', alignItems: 'center', gap: 10, borderBottom: '1px solid ' + LINE }}><div style={{ width: 34, height: 34, borderRadius: 17, background: '#a78bfa' }} /><div style={{ flex: 1 }}>{b.x}</div><span style={{ color: MUTED }}>{'\u203A'}</span></div>;
    if (b.t === 'Image') return <div style={{ margin: '8px 14px', height: 120, borderRadius: 14, background: 'linear-gradient(135deg,#7aa7ff,#a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>{b.x}</div>;
    return <div style={{ display: 'flex', justifyContent: 'space-around', padding: '12px 0', borderTop: '1px solid ' + LINE, color: MUTED, fontSize: 12 }}><span style={{ color: '#7aa7ff' }}>{b.x}</span><span>Search</span><span>Saved</span><span>Profile</span></div>;
  };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 16, flexWrap: 'wrap', overflow: 'auto' }}>
      <div style={{ width: 290, height: 560, flexShrink: 0, borderRadius: 38, border: '8px solid #2a2a28', background: '#0f0f10', color: FG, overflow: 'auto', fontSize: 14 }}>
        {blocks.map((b, i) => <div key={i} onClick={() => setSel(i)} style={{ outline: i === sel ? '2px solid #7aa7ff' : 'none', outlineOffset: -2, cursor: 'pointer' }}>{draw(b)}</div>)}
      </div>
      <div style={{ flex: 1, minWidth: 170, display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div style={{ color: MUTED, fontSize: 12 }}>Add to screen</div>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{Object.keys(BLK).map((t) => <button key={t} style={btn} onClick={() => add(t)}>{t}</button>)}</div>
        {blocks[sel] ? (<>
          <div style={{ color: MUTED, fontSize: 12, marginTop: 6 }}>{'Selected: ' + blocks[sel].t}</div>
          <input value={blocks[sel].x} onChange={(e) => upd(e.target.value)} style={{ ...bare, padding: '8px 10px', borderRadius: 10, border: '1px solid ' + LINE, fontSize: 13.5 }} />
          <div style={{ display: 'flex', gap: 6 }}><button style={btn} onClick={() => mv(-1)}>Up</button><button style={btn} onClick={() => mv(1)}>Down</button><button style={btn} onClick={del}>Delete</button></div>
        </>) : null}
        <button style={{ ...btn, marginTop: 6 }} onClick={() => copyText(html)}>Copy HTML</button>
      </div>
    </div>
  );
}

/* ---------------- Mind map ---------------- */
function MapEd() {
  const [txt, setTxt] = useState('Main idea\n  Branch one\n    Detail\n  Branch two');
  const items = txt.split('\n').filter((l) => l.trim()).map((l) => ({ d: Math.floor((l.length - l.trimStart().length) / 2), t: l.trim() }));
  const RH = 40; const CW = 170; const NW = 140;
  const par = items.map((it, i) => { for (let j = i - 1; j >= 0; j--) if (items[j].d < it.d) return j; return -1; });
  const maxD = Math.max(0, ...items.map((x) => x.d));
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10 }}>
      <textarea value={txt} onChange={(e) => setTxt(e.target.value)} style={{ ...bare, height: 120, resize: 'none', padding: 12, borderRadius: 12, border: '1px solid ' + LINE, background: 'rgba(255,255,255,0.04)', fontSize: 13.5, lineHeight: 1.6 }} />
      <div style={{ color: MUTED, fontSize: 12 }}>Indent with 2 spaces to make a branch</div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', border: '1px solid ' + LINE, borderRadius: 12, background: BG }}>
        <svg width={(maxD + 1) * CW + 40} height={items.length * RH + 20} style={{ display: 'block' }}>
          {items.map((it, i) => {
            if (par[i] < 0) return null;
            const x1 = items[par[i]].d * CW + 12 + NW; const y1 = par[i] * RH + 20; const x2 = it.d * CW + 12; const y2 = i * RH + 20;
            return <path key={'l' + i} d={'M' + x1 + ',' + y1 + ' C' + (x1 + 24) + ',' + y1 + ' ' + (x2 - 24) + ',' + y2 + ' ' + x2 + ',' + y2} fill="none" stroke={LINE} strokeWidth="1.5" />;
          })}
          {items.map((it, i) => (
            <g key={'n' + i}>
              <rect x={it.d * CW + 12} y={i * RH + 4} width={NW} height={32} rx={16} fill={PAL[it.d % PAL.length] + '33'} stroke={PAL[it.d % PAL.length]} />
              <text x={it.d * CW + 12 + NW / 2} y={i * RH + 24} fill={FG} fontSize="13" textAnchor="middle">{it.t.slice(0, 18)}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

export const EXTRA = { Whiteboard: BoardPro, Design: DesignPro, Sheet: SheetPro, Chart: ChartEd, Kanban: Kanban, Animation: AnimPro, 'Mobile app': AppEd, 'Mind map': MapEd };