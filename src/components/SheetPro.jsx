import { useState, useRef } from 'react';
import { Bold, Sigma, Plus, Undo2, Trash2, Download, ArrowUp, Square } from 'lucide-react';

const col = (i) => String.fromCharCode(65 + i);
const blank = (r, c) => Array.from({ length: r }, () => Array(c).fill(''));

function unflip(el) {
  if (!el) return;
  let f = '';
  for (let p = el.parentElement; p; p = p.parentElement) { const x = getComputedStyle(p).filter; if (x && x.includes('invert')) { f = x; break; } }
  el.style.filter = f || 'none';
}
function calc(g, r, c, memo, depth = 0) {
  const raw = g[r]?.[c] ?? '';
  if (!raw.startsWith('=')) return raw;
  const key = r + ':' + c;
  if (key in memo) return memo[key];
  memo[key] = '#ERR';
  if (depth > 50) return '#ERR';
  const num = (y, x) => { const v = calc(g, y, x, memo, depth + 1); const n = Number(String(v).replace(/[,$\u20B9%\s]/g, '')); return Number.isFinite(n) ? n : 0; };
  let e = raw.slice(1).toUpperCase();
  e = e.replace(/(SUM|AVERAGE|MIN|MAX|COUNT)\(([A-Z])(\d+):([A-Z])(\d+)\)/g, (m, f, c1, r1, c2, r2) => {
    const v = [];
    for (let y = r1 - 1; y < Math.min(r2, g.length); y++) for (let x = c1.charCodeAt(0) - 65; x <= c2.charCodeAt(0) - 65; x++) if (g[y]?.[x]) v.push(num(y, x));
    const s = v.reduce((p, q) => p + q, 0);
    return '(' + (f === 'SUM' ? s : f === 'COUNT' ? v.length : !v.length ? 0 : f === 'AVERAGE' ? s / v.length : f === 'MIN' ? Math.min(...v) : Math.max(...v)) + ')';
  });
  e = e.replace(/([A-Z])(\d+)/g, (m, x, y) => '(' + num(y - 1, x.charCodeAt(0) - 65) + ')');
  if (/^[\d+\-*/().\s]+$/.test(e)) {
    try { const n = Function('return (' + e + ')')(); if (Number.isFinite(n)) memo[key] = String(Math.round(n * 100) / 100); } catch (x) {}
  }
  return memo[key];
}
function parseCsv(text) {
  return text.split(/\r?\n/).filter((l) => l.trim()).map((l) => {
    const out = []; let cur = '', q = false;
    for (let i = 0; i < l.length; i++) {
      const ch = l[i];
      if (ch === '"') { if (q && l[i + 1] === '"') { cur += '"'; i++; } else q = !q; }
      else if (ch === ',' && !q) { out.push(cur.trim()); cur = ''; }
      else cur += ch;
    }
    out.push(cur.trim());
    return out.slice(0, 26);
  });
}
const toGrid = (rows) => {
  const w = Math.max(10, ...rows.map((r) => r.length));
  const g = blank(Math.max(30, rows.length + 3), w);
  rows.forEach((r, y) => r.forEach((v, x) => { g[y][x] = v; }));
  return g;
};

export default function SheetPro() {
  const [grid, setGrid] = useState(() => blank(30, 10));
  const [sel, setSel] = useState([0, 0]);
  const [edit, setEdit] = useState(false);
  const [bold, setBold] = useState({});
  const [past, setPast] = useState([]);
  const [ask, setAsk] = useState('');
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const stop = useRef(null);
  const [r, c] = sel;
  const memo = {};

  const keep = () => setPast((p) => p.slice(-30).concat([grid]));
  const put = (y, x, v) => setGrid((g) => g.map((row, a) => (a === y ? row.map((o, b) => (b === x ? v : o)) : row)));
  const undo = () => { if (!past.length || busy) return; setGrid(past[past.length - 1]); setPast((p) => p.slice(0, -1)); };
  const autoSum = () => { let top = r; while (top > 0 && grid[top - 1][c]) top--; if (top === r) return; keep(); put(r, c, '=SUM(' + col(c) + (top + 1) + ':' + col(c) + r + ')'); };
  const paste = (e) => {
    const s = e.clipboardData.getData('text');
    if (!s.includes('\t') && !s.trim().includes('\n')) return;
    e.preventDefault(); keep();
    setGrid((g) => {
      const n = g.map((row) => row.slice());
      s.replace(/\r/g, '').replace(/\n$/, '').split('\n').forEach((line, i) => line.split('\t').forEach((v, j) => {
        if (c + j >= 26) return;
        while (n.length <= r + i) n.push(Array(n[0].length).fill(''));
        while (n[0].length <= c + j) n.forEach((row) => row.push(''));
        n[r + i][c + j] = v;
      }));
      return n;
    });
  };
  const save = () => {
    const last = grid.reduce((m, row, i) => (row.some(Boolean) ? i : m), 0);
    const width = grid.reduce((m, row) => Math.max(m, row.reduce((w, v, i) => (v ? i + 1 : w), 0)), 1);
    const csv = grid.slice(0, last + 1).map((row) => row.slice(0, width).map((v) => (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v)).join(',')).join('\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv' })); a.download = 'sheet.csv'; a.click();
  };

  const run = async () => {
    const q = ask.trim();
    if (!q || busy) return;
    const used = grid.filter((row) => row.some(Boolean)).map((row) => row.map((v) => (v.includes(',') ? '"' + v + '"' : v)).join(',')).join('\n');
    const before = grid;
    setBusy(true); setNote('Working...'); setEdit(false);
    const ctl = new AbortController(); stop.current = ctl;
    const message = 'Reply with ONLY CSV for a spreadsheet, no explanation. First row is headers. Use Excel formulas like =B2*C2 and =SUM(D2:D9) for calculations. Request: ' + q + (used ? '\nCurrent sheet, return it in full with the change:\n' + used.slice(0, 8000) : '');
    let text = '', buf = '', count = 0;
    const show = (done) => {
      let s = text;
      const f = s.indexOf('```');
      if (f >= 0) { s = s.slice(f).replace(/^```[a-z]*\n?/i, ''); const end = s.indexOf('```'); if (end >= 0) s = s.slice(0, end); }
      if (!done) s = s.slice(0, s.lastIndexOf('\n') + 1);
      const rows = parseCsv(s);
      if (rows.length && (done || rows.length > count)) { count = rows.length; setGrid(toGrid(rows)); setNote(rows.length + ' rows'); }
      return rows.length;
    };
    try {
      const res = await fetch('http://localhost:3001/api/chat/stream', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ message, sessionId: 'canvas-' + Date.now(), model: 'openai/gpt-oss-120b', webSearchOn: false, mode: 'balanced', incognito: true, attachments: [] }) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const rd = res.body.getReader(); const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await rd.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const parts = buf.split('\n\n'); buf = parts.pop();
        for (const part of parts) {
          const line = part.split('\n').find((l) => l.startsWith('data: '));
          if (!line) continue;
          let p; try { p = JSON.parse(line.slice(6)); } catch (e) { continue; }
          if (p.event === 'error') throw new Error(p.message || 'Server error');
          if (p.event === 'token') text += p.text || '';
        }
        show(false);
      }
      if (!show(true)) throw new Error('No table came back');
      setPast((p) => p.slice(-30).concat([before])); setAsk(''); setBold((b) => ({ ...b, 'head': true }));
    } catch (e) {
      setNote(e.name === 'AbortError' ? 'Stopped' : String(e.message || e));
    }
    setBusy(false);
  };

  const btn = { border: '1px solid #e5e7eb', background: '#fff', color: '#1f2937', borderRadius: 7, height: 32, minWidth: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };
  const th = { background: '#f3f4f6', color: '#6b7280', fontWeight: 500, border: '1px solid #e5e7eb', padding: '3px 6px', position: 'sticky', textAlign: 'center' };
  const tools = [['Bold', Bold, () => setBold((b) => ({ ...b, [r + ':' + c]: !b[r + ':' + c] }))], ['Sum column above', Sigma, autoSum],
    ['Add row', Plus, () => { keep(); setGrid((g) => g.concat([Array(g[0].length).fill('')])); }], ['Undo', Undo2, undo],
    ['Clear sheet', Trash2, () => { keep(); setGrid(blank(30, 10)); setBold({}); }], ['Download CSV', Download, save]];

  return (
    <div ref={unflip} style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 8, background: '#fff', color: '#111827' }}>
      <div style={{ display: 'flex', gap: 6 }}>{tools.map(([n, I, f]) => <button key={n} title={n} onClick={f} style={btn}><I size={15} /></button>)}<span style={{ marginLeft: 'auto', alignSelf: 'center', fontSize: 12, color: '#6b7280' }}>{note}</span></div>
      <div style={{ display: 'flex', alignItems: 'center', border: '1px solid #e5e7eb', borderRadius: 7, fontSize: 13 }}>
        <span style={{ width: 46, textAlign: 'center', borderRight: '1px solid #e5e7eb', padding: '6px 0' }}>{col(c)}{r + 1}</span>
        <span style={{ padding: '0 10px', color: '#6b7280', fontStyle: 'italic' }}>fx</span>
        <input value={grid[r]?.[c] ?? ''} onFocus={keep} onChange={(e) => put(r, c, e.target.value)} style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', padding: '6px 4px', background: 'transparent', color: '#111827' }} />
      </div>
      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', border: '1px solid #e5e7eb' }}>
        <table style={{ borderCollapse: 'collapse', fontSize: 13 }}>
          <thead><tr><th style={{ ...th, top: 0, left: 0, zIndex: 3, minWidth: 36 }} />{grid[0].map((_, x) => <th key={x} style={{ ...th, top: 0, zIndex: 2, minWidth: 96, background: x === c ? '#d1fae5' : '#f3f4f6' }}>{col(x)}</th>)}</tr></thead>
          <tbody>{grid.map((row, y) => (
            <tr key={y}>
              <td style={{ ...th, left: 0, zIndex: 1, background: y === r ? '#d1fae5' : '#f3f4f6' }}>{y + 1}</td>
              {row.map((v, x) => {
                const on = y === r && x === c;
                const shown = calc(grid, y, x, memo);
                const style = { fontWeight: bold[y + ':' + x] || (y === 0 && bold.head) ? 700 : 400, textAlign: shown !== '' && !isNaN(Number(shown)) ? 'right' : 'left' };
                return (
                  <td key={x} onClick={() => { setSel([y, x]); setEdit(false); }} onDoubleClick={() => { keep(); setSel([y, x]); setEdit(true); }} style={{ border: '1px solid #e5e7eb', outline: on ? '2px solid #107c41' : 'none', outlineOffset: -1, padding: 0, height: 26, maxWidth: 220 }}>
                    {on && edit ? <input autoFocus value={v} onChange={(e) => put(y, x, e.target.value)} onBlur={() => setEdit(false)} onKeyDown={(e) => { if (e.key === 'Enter') { setEdit(false); setSel([Math.min(grid.length - 1, y + 1), x]); } }} style={{ width: 96, border: 'none', outline: 'none', padding: '4px 6px', ...style }} />
                      : <div tabIndex={on ? 0 : -1} ref={on && !edit ? (el) => { if (el && document.activeElement === document.body) el.focus(); } : undefined} onPaste={paste}
                          onKeyDown={(e) => {
                            const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
                            if (mv) { e.preventDefault(); setSel([Math.max(0, Math.min(grid.length - 1, y + mv[0])), Math.max(0, Math.min(row.length - 1, x + mv[1]))]); }
                            else if (e.key === 'Enter') { e.preventDefault(); keep(); setEdit(true); }
                            else if (e.key === 'Delete' || e.key === 'Backspace') { keep(); put(y, x, ''); }
                            else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey) { e.preventDefault(); keep(); put(y, x, e.key); setEdit(true); }
                          }}
                          style={{ padding: '4px 6px', minHeight: 18, outline: 'none', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis', cursor: 'cell', ...style }}>{shown}</div>}
                  </td>
                );
              })}
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #d1d5db', borderRadius: 999, padding: '4px 4px 4px 16px' }}>
        <input value={ask} onChange={(e) => setAsk(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') run(); }} placeholder="Ask: monthly budget with totals" style={{ flex: 1, minWidth: 0, border: 'none', outline: 'none', background: 'transparent', color: '#111827', fontSize: 14 }} />
        <button onClick={busy ? () => stop.current.abort() : run} title={busy ? 'Stop' : 'Make'} style={{ border: 'none', background: '#107c41', color: '#fff', borderRadius: 999, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>{busy ? <Square size={12} /> : <ArrowUp size={16} />}</button>
      </div>
    </div>
  );
}