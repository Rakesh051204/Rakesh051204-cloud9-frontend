const ANCHOR_FIX = '<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"";if(h.charAt(0)!=="#")return;e.preventDefault();var el=h.length>1&&document.getElementById(h.slice(1));if(el)el.scrollIntoView({behavior:"smooth"})});<\/script>';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import './build.css';
import BuildBrowser from './BuildBrowser.jsx';

const KW = /^(import|export|from|const|let|var|function|return|if|else|for|while|new|class|default|async|await|type|true|false|null)$/;

function hl(line) {
  const out = [];
  const re = /(\/\/.*$)|("[^"]*"|'[^']*')|([A-Za-z_]+)|(\d+)|(\s+|.)/g;
  let m;
  let i = 0;
  while ((m = re.exec(line))) {
    if (m[1]) out.push(<span key={i++} className="t-c">{m[1]}</span>);
    else if (m[2]) out.push(<span key={i++} className="t-s">{m[2]}</span>);
    else if (m[3]) out.push(KW.test(m[3]) ? <span key={i++} className="t-k">{m[3]}</span> : m[3]);
    else if (m[4]) out.push(<span key={i++} className="t-n">{m[4]}</span>);
    else out.push(m[5]);
  }
  return out;
}

function buildTree(paths) {
  const root = { children: {} };
  paths.forEach((p) => {
    let n = root;
    const parts = p.split('/');
    parts.forEach((seg, i) => {
      n.children = n.children || {};
      n.children[seg] = n.children[seg] || { name: seg, path: parts.slice(0, i + 1).join('/'), file: i === parts.length - 1 };
      n = n.children[seg];
    });
  });
  return root;
}

const CRC = (() => {
  const t = [];
  for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
  return t;
})();
function crc32(b) { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
const u16 = (v) => [v & 255, (v >> 8) & 255];
const u32 = (v) => [v & 255, (v >> 8) & 255, (v >> 16) & 255, (v >> 24) & 255];

function makeZip(entries) {
  const enc = new TextEncoder();
  const parts = [];
  const cd = [];
  let off = 0;
  entries.forEach((e) => {
    const nm = enc.encode(e.name);
    const crc = crc32(e.data);
    const len = e.data.length;
    const lh = new Uint8Array([0x50, 0x4b, 3, 4, ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(len), ...u32(len), ...u16(nm.length), ...u16(0)]);
    parts.push(lh, nm, e.data);
    cd.push(new Uint8Array([0x50, 0x4b, 1, 2, ...u16(20), ...u16(20), ...u16(0x0800), ...u16(0), ...u16(0), ...u16(0x21), ...u32(crc), ...u32(len), ...u32(len), ...u16(nm.length), ...u16(0), ...u16(0), ...u16(0), ...u16(0), ...u32(0), ...u32(off)]), nm);
    off += lh.length + nm.length + len;
  });
  const cdSize = cd.reduce((a, x) => a + x.length, 0);
  const end = new Uint8Array([0x50, 0x4b, 5, 6, 0, 0, 0, 0, ...u16(entries.length), ...u16(entries.length), ...u32(cdSize), ...u32(off), ...u16(0)]);
  return new Blob([...parts, ...cd, end], { type: 'application/zip' });
}

function bytesOf(f) {
  if (f.src) {
    const i = f.src.indexOf(',');
    const head = f.src.slice(0, i);
    const body = f.src.slice(i + 1);
    if (/;base64/.test(head)) { const bin = atob(body); const a = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) a[k] = bin.charCodeAt(k); return a; }
    return new TextEncoder().encode(decodeURIComponent(body));
  }
  return new TextEncoder().encode(f.content || '');
}

function Node({ n, depth, exp, toggle, openPath, onSelect, files }) {
  const kids = n.children ? Object.values(n.children).sort((a, b) => (a.file - b.file) || a.name.localeCompare(b.name)) : [];
  const isOpen = exp[n.path];
  const writing = n.file && files[n.path] && files[n.path].writing;
  return (
    <div>
      <div className={'ws-node' + (openPath === n.path ? ' on' : '')} style={{ paddingLeft: 8 + depth * 12 }} onClick={() => (n.file ? onSelect(n.path) : toggle(n.path))}>
        <span style={{ opacity: .7 }}>{n.file ? '▫' : isOpen ? '▾' : '▸'}</span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.name}</span>
        {writing ? <span className="ws-dot" /> : null}
      </div>
      {!n.file && isOpen ? kids.map((k) => <Node key={k.path} n={k} depth={depth + 1} exp={exp} toggle={toggle} openPath={openPath} onSelect={onSelect} files={files} />) : null}
    </div>
  );
}

function parseCsv(t) {
  const rows = [];
  let row = [];
  let cur = '';
  let q = false;
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"' && t[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
    else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
function Viewer({ f, path }) {
  if (!f) return <div className="ws-empty">Select a file to view its contents</div>;
  if (f.src) return <div style={{ padding: 16 }}><img className="ws-img" src={f.src} alt={path} style={{ maxHeight: '70vh' }} /></div>;
  const text = f.content || '';
  if (/\.csv$/i.test(path)) {
    const rows = parseCsv(text);
    return (
      <div style={{ padding: 12, overflow: 'auto' }}>
        <table className="ws-table">
          <thead><tr>{(rows[0] || []).map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
          <tbody>{rows.slice(1).map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    );
  }
  if (/\.md$/i.test(path)) {
    return (
      <div className="ws-md">
        {text.split('\n').filter((l) => l.trim()).map((l, i) =>
          l.startsWith('## ') ? <h2 key={i}>{l.slice(3)}</h2> : l.startsWith('# ') ? <h1 key={i}>{l.slice(2)}</h1> : <p key={i}>{l}</p>
        )}
      </div>
    );
  }
  const lines = text.split('\n');
  return (
    <pre className="ws-code">
      {lines.map((l, i) => (
        <div key={i}>{hl(l)}{f.writing && i === lines.length - 1 ? <span className="ws-caret" /> : null}</div>
      ))}
    </pre>
  );
}

function composePreview(files) {
  const b = files['__bundle.html'] && files['__bundle.html'].content;
  if (b) return b;
  const h = files['index.html'] && files['index.html'].content;
  if (!h) return '';
  const c = files['styles.css'] && files['styles.css'].content;
  const j = files['script.js'] && files['script.js'].content;
  let o = h;
  if (c) o = o.replace(/<link[^>]*href=["']styles\.css["'][^>]*>/i, () => '<style>' + c + '</style>');
  if (j) o = o.replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/i, () => '<script>' + j + '</script>');
  return o;
}

function TerminalView({ steps }) {
  const cmds = (steps || []).filter((s) => s.kind === 'cmd');
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [cmds.length]);
  return (
    <div className="ws-term" ref={ref}>
      <div className="ws-term-bar"><span className="d r" /><span className="d y" /><span className="d g" />project - terminal</div>
      {cmds.length === 0 ? <div className="ws-term-line dim">No commands have run yet. Checks appear here as the build runs them.</div> : null}
      {cmds.map((s) => (
        <div key={s.id}>
          <div className="ws-term-line"><span className="pr">~/project $</span> {s.detail}</div>
          {String(s.code || '').split('\n').map((l, i) => <div key={i} className={'ws-term-line ' + (/^PASS/.test(l) ? 'ok' : /^MISS/.test(l) ? 'bad' : 'dim')}>{l}</div>)}
        </div>
      ))}
    </div>
  );
}

function BrowserView({ files }) {
  const [k, setK] = useState(0);
  const [doc, setDoc] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setDoc(composePreview(files)), 600);
    return () => clearTimeout(t);
  }, [files]);
  const imgs = Object.keys(files).filter((p) => /^images\//.test(p) && files[p].src).map((p) => files[p].src);
  return (
    <div className="ws-browser">
      <div className="ws-bt"><div className="ws-tab">Preview</div></div>
      <div className="ws-bar">
        <button className="ws-btn txt" title="Reload" onClick={() => setK(k + 1)}>Reload</button>
        <div className="ws-url">about:preview - live page</div>
      </div>
      <div className="ws-view" style={{ flex: 1 }}>
        {doc ? <iframe key={k} className="ws-prev" title="browser" sandbox="allow-scripts" srcDoc={doc + ANCHOR_FIX} /> : <div className="ws-empty">The page shows here once the build has written index.html</div>}
      </div>
      {imgs.length ? <div className="ws-imgs">{imgs.slice(0, 8).map((s, i) => <img key={i} src={s} alt="" />)}</div> : null}
    </div>
  );
}

// stoic-ws: preview loading screen
const LOAD_MSGS = ['Laying the foundation', 'Wiring the pieces together', 'Painting the interface', 'Polishing the details', 'Almost ready'];
function PreviewLoading() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % LOAD_MSGS.length), 2200);
    return () => clearInterval(t);
  }, []);
  return (
    <div className="ws-load">
      <div className="ws-load-grid" />
      <div className="ws-load-core"><span /><span /><span /></div>
      <div className="ws-load-msg">{LOAD_MSGS[i]}</div>
    </div>
  );
}
export default function BuildWorkspace({ files, openPath, onSelect, onClose, tab, setTab, steps }) {
  const [full, setFull] = useState(false);
  const [phone, setPhone] = useState(() => /\b(mobile|android|iphone|ios|phone)\b/i.test([...document.querySelectorAll('[data-role="user"]')].pop()?.textContent || ''));
  const [exp, setExp] = useState({});
  const [hist, setHist] = useState([]);
  const [idx, setIdx] = useState(-1);
  const viewRef = useRef(null);
  const keys = Object.keys(files).join('|');
  const tree = useMemo(() => buildTree(Object.keys(files).filter((p) => p.indexOf('__') !== 0)), [keys]);
  const cur = files[openPath];
  const curLen = cur && cur.content ? cur.content.length : 0;

  useEffect(() => {
    if (!openPath) return;
    setExp((e) => {
      const n = { ...e };
      openPath.split('/').slice(0, -1).reduce((p, s) => { const k = p ? p + '/' + s : s; n[k] = true; return k; }, '');
      return n;
    });
    if (hist[idx] !== openPath) {
      setHist((h) => [...h.slice(0, idx + 1), openPath]);
      setIdx((i) => i + 1);
    }
  }, [openPath]);

  useEffect(() => {
    if (cur && cur.writing && viewRef.current) viewRef.current.scrollTop = viewRef.current.scrollHeight;
  }, [curLen]);

  const go = (d) => { const j = idx + d; if (hist[j]) { setIdx(j); onSelect(hist[j]); } };
  const toggle = (p) => setExp((e) => ({ ...e, [p]: !e[p] }));
  const top = Object.values(tree.children).sort((a, b) => (a.file - b.file) || a.name.localeCompare(b.name));
  const prev = (files['__bundle.html'] && files['__bundle.html'].content) || (files['index.html'] && files['index.html'].content);
  useEffect(() => { if (prev && phone) setTab('preview'); }, [!!prev]);
  const download = () => {
    const entries = Object.keys(files).filter((p) => p.indexOf('__') !== 0 && !(files[p].src && files[p].src.indexOf('data:') !== 0)).map((p) => ({ name: p, data: bytesOf(files[p]) }));
    if (!entries.length) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(makeZip(entries));
    a.download = 'project.zip';
    a.click();
  };
  const lineCount = cur && cur.content ? cur.content.split('\n').length : 0;

  return (
    <div className={'ws' + (full ? ' full' : '')}>
      <div className="ws-top">
        <div className="ws-seg"><button className={tab === 'files' ? 'on' : ''} onClick={() => setTab('files')}>Write</button><button className={tab === 'preview' ? 'on' : ''} onClick={() => setTab('preview')}>Preview</button></div>
        
        <button className="ws-btn" disabled={idx <= 0} onClick={() => go(-1)}>←</button>
        <button className="ws-btn" disabled={idx >= hist.length - 1} onClick={() => go(1)}>→</button>
        <div className="ws-crumb">{tab === 'files' && openPath ? openPath.split('/').join('  ›  ') : tab === 'preview' ? 'Live preview' : ''}</div>
        <button className={'ws-btn txt' + (tab === 'terminal' ? ' on' : '')} title="Terminal" onClick={() => setTab('terminal')}>&gt;_</button>
        <button className={'ws-btn txt' + (tab === 'browser' ? ' on' : '')} title="Browser" onClick={() => setTab('browser')}>Web</button>
        <button className="ws-btn" title="Download all files (.zip)" onClick={download}>⬇</button>
        <button className="ws-btn" title="Expand" onClick={() => setFull(!full)}>⤢</button>
        <button className="ws-btn" title="Close" onClick={onClose}>✕</button>
      </div>
      {tab === 'terminal' ? <TerminalView steps={steps} /> : tab === 'browser' ? <BuildBrowser files={files} /> : tab === 'preview' ? (
        <div className="ws-view" style={{ flex: 1 }}>
          <div className="ws-mode"><button className={phone ? 'on' : ''} onClick={() => setPhone(true)}>Phone</button><button className={phone ? '' : 'on'} onClick={() => setPhone(false)}>Fullscreen</button></div>
          {prev ? <div className={phone ? 'ws-phone' : 'ws-wide'}><iframe className="ws-prev" title="preview" sandbox="allow-scripts" srcDoc={prev + ANCHOR_FIX} /></div> : <PreviewLoading />}
        </div>
      ) : (
        <div className="ws-body">
          <div className="ws-tree">
            <h6>Files</h6>
            {top.map((n) => <Node key={n.path} n={n} depth={0} exp={exp} toggle={toggle} openPath={openPath} onSelect={onSelect} files={files} />)}
          </div>
          <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
            <div className="ws-view" ref={viewRef}><Viewer f={cur} path={openPath || ''} /></div>
            {cur && cur.content ? <div className="ws-status">{openPath} · {lineCount} lines{cur.writing ? ' · writing…' : ''}</div> : null}
          </div>
        </div>
      )}
    </div>
  );
}