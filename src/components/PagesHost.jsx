import { useState, useEffect, useRef } from 'react';
import { Clock, Search, Plus, X, Filter, Check, Trash2, Pause, Play, ArrowUpDown, LayoutGrid, List, FileText, Upload, Download, Box, ChevronDown, ArrowLeft, Star } from 'lucide-react';

const K = { sch: 'stoic_schedules', art: 'stoic_artifacts', prj: 'stoic_projects' };
const load = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* ignore */ } };
const uid = () => Math.random().toString(36).slice(2, 10);
const todayStr = () => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
const fmt = (t) => (t ? new Date(t).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'None');
const ago = (t) => { const s = Math.floor((Date.now() - t) / 1000); if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago'; return Math.floor(s / 86400) + ' d ago'; };

const FREQ = ['Daily', 'Weekly', 'Monthly', 'Yearly', 'Once'];
const SUGGEST = [
  ['Create a news digest', 'Get a daily deep dive on any topic that I am curious about.'],
  ['Build a study quiz', 'Test my knowledge daily with questions on subjects that I am learning.'],
  ['Track financial trends', 'Summarise weekly market trends and news in sectors that I follow.'],
  ['Create a meal plan', 'Set up a weekly meal plan and shopping list for my household.'],
];

function nextAfter(s, from) {
  const d = new Date(from);
  if (s.freq === 'Daily') d.setDate(d.getDate() + 1);
  else if (s.freq === 'Weekly') d.setDate(d.getDate() + 7);
  else if (s.freq === 'Monthly') d.setMonth(d.getMonth() + 1);
  else if (s.freq === 'Yearly') d.setFullYear(d.getFullYear() + 1);
  else return null;
  return d.getTime();
}
function advance(s, now) {
  let n = nextAfter(s, s.next);
  while (n && n <= now) n = nextAfter(s, n);
  const endT = s.ends ? new Date(s.ends + 'T23:59:59').getTime() : 0;
  const done = !n || (endT && n > endT);
  return { ...s, lastRun: now, runs: [now, ...(s.runs || [])].slice(0, 20), next: done ? null : n, status: done ? 'completed' : 'active' };
}
function firstRun(s) {
  const [h, m] = s.time.split(':').map(Number);
  const d = new Date(s.date + 'T00:00:00'); d.setHours(h, m, 0, 0);
  let t = d.getTime(); const now = Date.now();
  if (t <= now) {
    if (s.freq === 'Once') { const x = new Date(); x.setDate(x.getDate() + 1); x.setHours(h, m, 0, 0); return x.getTime(); }
    while (t <= now) t = nextAfter(s, t);
  }
  return t;
}
function sideW() {
  let el = document.elementFromPoint(6, Math.round(window.innerHeight / 2));
  let best = 0;
  while (el && el !== document.body) {
    const r = el.getBoundingClientRect();
    if (r.left <= 1 && r.height >= window.innerHeight * 0.6 && r.width < window.innerWidth * 0.5) best = Math.max(best, r.right);
    el = el.parentElement;
  }
  return best || 260;
}
const normL = (s) => (s || '').toLowerCase().replace(/[^a-z]/g, '');
const KEYS = { schedule: 'sch', scheduled: 'sch', schedules: 'sch', artifacts: 'art', artefacts: 'art', artifact: 'art', artefact: 'art', projects: 'prj' };
function sideEdge() {
  let el = document.elementFromPoint(6, Math.round(window.innerHeight / 2));
  let best = 0;
  while (el && el !== document.body) {
    const r = el.getBoundingClientRect();
    if (r.left <= 1 && r.height >= window.innerHeight * 0.6 && r.width < window.innerWidth * 0.5) best = Math.max(best, r.right);
    el = el.parentElement;
  }
  return best;
}
function rowLabel(x, y) {
  const edge = sideEdge();
  const lim = edge || 400;
  if (x > lim) return null;
  const els = document.querySelectorAll('a,button,li,div,span,p');
  let best = null; let bestD = 999;
  for (let i = 0; i < els.length; i++) {
    const el = els[i];
    const r0 = el.getBoundingClientRect();
    if (r0.width === 0 || r0.height === 0 || r0.height > 60 || r0.left > lim) continue;
    if (y < r0.top - 6 || y > r0.bottom + 6) continue;
    if (el.closest('[data-pg],[data-stoic-menu]')) continue;
    const tx = el.innerText || '';
    if (tx.length > 30) continue;
    const k = KEYS[normL(tx)];
    if (!k) continue;
    let row = el;
    for (let j = 0; j < 5 && row.parentElement; j++) {
      if (row.getBoundingClientRect().width >= 140) break;
      if (row.parentElement.getBoundingClientRect().height > 60) break;
      row = row.parentElement;
    }
    const R = row.getBoundingClientRect();
    if (x >= R.left - 2 && x <= Math.max(R.right, r0.right) + 2 && y >= R.top - 2 && y <= R.bottom + 2) {
      const d = Math.abs(y - (R.top + R.height / 2));
      if (d < bestD) { best = { k: k, left: edge || Math.ceil(R.right) + 10 }; bestD = d; }
    }
  }
  return best;
}
function readFile(f, cb) {
  if (f.size > 1500000) { alert('File too big (max 1.5 MB)'); return; }
  const r = new FileReader();
  const img = f.type.startsWith('image/');
  r.onload = () => cb({ name: f.name, size: f.size, type: img ? 'image' : (/\.html?$/i.test(f.name) ? 'html' : 'text'), content: String(r.result) });
  if (img) r.readAsDataURL(f); else r.readAsText(f);
}

const CSS = `
.pg{position:fixed;top:0;bottom:0;right:0;background:#0d0d0c;color:#ececea;z-index:9000;overflow-y:auto;font-size:14px}
.pg *{box-sizing:border-box}
.pg-in{max-width:860px;margin:0 auto;padding:44px 28px 80px}
.pg-top{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:22px}
.pg-h{font-size:30px;font-weight:500;margin:0;font-family:Georgia,'Times New Roman',serif}
.pg-ic{background:none;border:0;color:#9b9ba3;cursor:pointer;padding:7px;border-radius:8px;display:inline-flex}
.pg-ic:hover{background:#1a1a1d;color:#ececea}
.pg-btn{padding:8px 14px;border-radius:9px;border:1px solid #2a2a2e;background:none;color:#ececea;cursor:pointer;font-size:14px;display:inline-flex;align-items:center;gap:7px}
.pg-btn:hover{background:#1a1a1d}
.pg-white{background:#f4f4f2;color:#111;border-color:#f4f4f2;font-weight:500}
.pg-white:hover{background:#fff}
.pg-pri{background:#7C83DB;border-color:#7C83DB;color:#fff}
.pg-pri:hover{background:#6c73cc}
.pg-dan{color:#f87171;border-color:rgba(248,113,113,.4)}
.pg-dim{color:#8d8d96;font-size:13px}
.pg-in2,.pg-ta,.pg-sel{width:100%;background:#131315;border:1px solid #2a2a2e;border-radius:10px;padding:10px 12px;color:#ececea;font-size:14px;outline:none;color-scheme:dark;font-family:inherit}
.pg-in2:focus,.pg-ta:focus,.pg-sel:focus{border-color:#7C83DB}
.pg-ta{resize:vertical}
.pg-lab{display:block;font-size:13px;color:#8d8d96;margin:14px 0 5px}
.pg-bar{display:flex;gap:8px;align-items:center;background:#131315;border:1px solid #2a2a2e;border-radius:14px;padding:6px 8px 6px 14px;margin-bottom:26px}
.pg-bar input{flex:1;background:none;border:0;outline:none;color:#ececea;font-size:15px;padding:8px 0}
.pg-sug{border:1px solid #232326;border-radius:14px;overflow:hidden;margin-top:8px}
.pg-sugi{padding:14px 18px;cursor:pointer;border-bottom:1px solid #1c1c1f;background:none;border-left:0;border-right:0;border-top:0;width:100%;text-align:left;color:#ececea}
.pg-sugi:last-child{border-bottom:0}
.pg-sugi:hover{background:#151517}
.pg-card{border:1px solid #232326;border-radius:14px;padding:16px 18px;background:#101012;margin-bottom:10px}
.pg-card.click{cursor:pointer}.pg-card.click:hover{border-color:#3a3a40;background:#141416}
.pg-menu{position:absolute;right:0;top:100%;margin-top:6px;background:#111113;border:1px solid #2a2a2e;border-radius:12px;padding:5px;min-width:170px;z-index:5;box-shadow:0 12px 36px rgba(0,0,0,.8)}
.pg-mi{display:flex;align-items:center;gap:10px;width:100%;padding:8px 12px;border-radius:8px;background:none;border:0;color:#ececea;font-size:14px;cursor:pointer;text-align:left}
.pg-mi:hover{background:#1c1c1f}
.pg-ov{position:fixed;inset:0;background:rgba(0,0,0,.7);z-index:10001;display:flex;align-items:center;justify-content:center;padding:14px}
.pg-md{width:100%;background:#0f0f11;border:1px solid #2a2a2e;border-radius:18px;padding:22px;max-height:90vh;overflow-y:auto;color:#ececea;box-shadow:0 24px 70px rgba(0,0,0,.9)}
.pg-tabs{display:flex;gap:6px;margin-bottom:18px;flex-wrap:wrap}
.pg-tab{padding:6px 14px;border-radius:9px;border:0;background:none;color:#8d8d96;cursor:pointer;font-size:14px}
.pg-tab.on{background:#1c1c1f;color:#ececea}
.pg-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px}
.pg-grid2{display:grid;grid-template-columns:repeat(2,1fr);gap:14px}
.pg-th{height:140px;border:1px solid #232326;border-radius:12px;background:#131315;overflow:hidden;position:relative}
.pg-th pre{margin:0;padding:10px;font-size:10px;color:#8d8d96;white-space:pre-wrap;overflow:hidden;height:100%}
.pg-month{display:flex;align-items:center;gap:8px;color:#9b9ba3;font-size:14px;margin:22px 0 12px;cursor:pointer;border:0;background:none}
.pg-empty{text-align:center;padding:70px 0;color:#8d8d96}
.pg-tg{width:38px;height:21px;border-radius:11px;background:#2a2a2e;position:relative;border:0;cursor:pointer}
.pg-toast{position:fixed;left:50%;bottom:30px;transform:translateX(-50%);background:#131315;border:1px solid #2a2a2e;color:#ececea;padding:10px 18px;border-radius:12px;font-size:14px;z-index:10003;box-shadow:0 10px 30px rgba(0,0,0,.8)}
@media(max-width:700px){.pg-grid2{grid-template-columns:1fr}.pg-in{padding:28px 16px 80px}}
`;

function Modal({ onClose, w = 520, children }) {
  return (<div className="pg-ov" data-pg onClick={onClose}><div className="pg-md" style={{ maxWidth: w }} onClick={(e) => e.stopPropagation()}>{children}</div></div>);
}
function Menu({ items, value, onPick, onClose }) {
  return (
    <div className="pg-menu" data-pg>
      {items.map((it) => (
        <button key={it} className="pg-mi" onClick={() => { onPick(it); onClose(); }}>
          <span style={{ width: 16 }}>{value === it && <Check size={14} />}</span>{it}
        </button>
      ))}
    </div>
  );
}

/* ---------------- SCHEDULED ---------------- */
function SchedulePage({ sch, setSch, say }) {
  const [f, setF] = useState('All');
  const [fm, setFm] = useState(false);
  const [txt, setTxt] = useState('');
  const [m, setM] = useState(null);
  const list = sch.filter((s) => f === 'All' || s.status === f.toLowerCase());
  const create = () => {
    if (!m.plan.trim()) { say('Describe the plan first'); return; }
    const s = { id: uid(), name: m.name.trim() || m.plan.trim().slice(0, 40), plan: m.plan.trim(), freq: m.freq, time: m.time, date: m.date, ends: m.endsMode === 'On date' ? m.ends : '', status: 'active', created: Date.now(), runs: [] };
    s.next = firstRun(s);
    setSch((p) => [s, ...p]);
    try { if (window.Notification && Notification.permission === 'default') Notification.requestPermission(); } catch (e) { /* ignore */ }
    setM(null); setTxt(''); say('Scheduled for ' + fmt(s.next));
  };
  const open = (name, plan) => setM({ name: name || '', plan: plan || '', freq: 'Daily', time: '09:00', date: todayStr(), endsMode: 'Never', ends: '' });
  const upd = (id, ch) => setSch((p) => p.map((s) => (s.id === id ? { ...s, ...ch } : s)));
  const runNow = (s) => { window.dispatchEvent(new CustomEvent('stoic:schedule-run', { detail: s })); upd(s.id, { lastRun: Date.now(), runs: [Date.now(), ...(s.runs || [])].slice(0, 20) }); say('Ran: ' + s.name); };
  return (
    <div className="pg-in">
      <div className="pg-top">
        <h1 className="pg-h">Scheduled</h1>
        <div style={{ position: 'relative' }}>
          <button className="pg-btn" onClick={() => setFm(!fm)}><Filter size={14} />{f}</button>
          {fm && <Menu items={['All', 'Active', 'Paused', 'Completed']} value={f} onPick={setF} onClose={() => setFm(false)} />}
        </div>
      </div>
      <div className="pg-dim" style={{ marginBottom: 14 }}>Let Stoic handle routines, track updates and take action for you.</div>
      <div className="pg-bar">
        <input placeholder="Describe a task" value={txt} onChange={(e) => setTxt(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && txt.trim()) open(txt.trim().slice(0, 40), txt.trim()); }} />
        {txt.trim() && <button className="pg-btn pg-pri" onClick={() => open(txt.trim().slice(0, 40), txt.trim())}>Schedule</button>}
        <button className="pg-ic" title="New schedule" onClick={() => open()}><Plus size={18} /></button>
      </div>
      {list.length === 0 && sch.length > 0 && <div className="pg-dim">You don't have any {f.toLowerCase()} tasks</div>}
      {list.map((s) => (
        <div key={s.id} className="pg-card">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 500, fontSize: 15 }}>{s.name}</div>
              <div className="pg-dim" style={{ marginTop: 3 }}>{s.plan}</div>
              <div className="pg-dim" style={{ marginTop: 8 }}>{s.freq} at {s.time} · {s.status === 'completed' ? 'Completed' : s.status === 'paused' ? 'Paused' : 'Next: ' + fmt(s.next)}{s.lastRun ? ' · Last run ' + ago(s.lastRun) : ''}</div>
            </div>
            <div style={{ display: 'flex', gap: 2, flexShrink: 0 }}>
              <button className="pg-ic" title="Run now" onClick={() => runNow(s)}><Play size={16} /></button>
              {s.status !== 'completed' && <button className="pg-ic" title={s.status === 'paused' ? 'Resume' : 'Pause'} onClick={() => upd(s.id, s.status === 'paused' ? { status: 'active', next: s.next && s.next > Date.now() ? s.next : firstRun({ ...s, date: todayStr() }) } : { status: 'paused' })}>{s.status === 'paused' ? <Play size={16} /> : <Pause size={16} />}</button>}
              <button className="pg-ic" title="Delete" onClick={() => setSch((p) => p.filter((x) => x.id !== s.id))}><Trash2 size={16} /></button>
            </div>
          </div>
        </div>
      ))}
      {sch.length === 0 && (<>
        <div className="pg-dim" style={{ margin: '8px 0 6px' }}>Suggested</div>
        <div className="pg-sug">{SUGGEST.map(([t, d]) => (<button key={t} className="pg-sugi" onClick={() => open(t, d)}><div style={{ fontSize: 15 }}>{t}</div><div className="pg-dim">{d}</div></button>))}</div>
      </>)}
      {m && (
        <Modal onClose={() => setM(null)} w={440}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><b style={{ fontSize: 17 }}>New schedule</b><button className="pg-ic" onClick={() => setM(null)}><X size={18} /></button></div>
          <input className="pg-in2" placeholder="Name your schedule" value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} />
          <label className="pg-lab">Plan</label>
          <textarea rows={4} className="pg-ta" placeholder="Describe the plan" value={m.plan} onChange={(e) => setM({ ...m, plan: e.target.value })} />
          <label className="pg-lab">Repeat</label>
          <select className="pg-sel" value={m.freq} onChange={(e) => setM({ ...m, freq: e.target.value })}>{FREQ.map((x) => <option key={x}>{x}</option>)}</select>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1 }}><label className="pg-lab">Time</label><input type="time" className="pg-in2" value={m.time} onChange={(e) => setM({ ...m, time: e.target.value })} /></div>
            <div style={{ flex: 1 }}><label className="pg-lab">{m.freq === 'Once' ? 'Date' : 'Starts'}</label><input type="date" className="pg-in2" value={m.date} onChange={(e) => setM({ ...m, date: e.target.value })} /></div>
          </div>
          {m.freq !== 'Once' && (<>
            <label className="pg-lab">Ends</label>
            <div style={{ display: 'flex', gap: 10 }}>
              <select className="pg-sel" style={{ flex: 1 }} value={m.endsMode} onChange={(e) => setM({ ...m, endsMode: e.target.value })}><option>Never</option><option>On date</option></select>
              {m.endsMode === 'On date' && <input type="date" className="pg-in2" style={{ flex: 1 }} value={m.ends} onChange={(e) => setM({ ...m, ends: e.target.value })} />}
            </div>
          </>)}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 20 }}>
            <button className="pg-btn" onClick={() => setM(null)}>Cancel</button>
            <button className="pg-btn pg-white" onClick={create}>Create</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- ARTIFACTS ---------------- */
function Thumb({ a }) {
  if (a.type === 'image') return <div className="pg-th"><img src={a.content} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} /></div>;
  if (a.type === 'html') return <div className="pg-th"><iframe title={a.id} sandbox="" srcDoc={a.content} scrolling="no" style={{ width: '400%', height: '400%', transform: 'scale(.25)', transformOrigin: '0 0', border: 0, pointerEvents: 'none', background: '#fff' }} /></div>;
  return <div className="pg-th"><pre>{a.content.slice(0, 500)}</pre></div>;
}
function ArtifactsPage({ items, setItems, say }) {
  const [tab, setTab] = useState('All');
  const [q, setQ] = useState('');
  const [sq, setSq] = useState(false);
  const [grid, setGrid] = useState(true);
  const [view, setView] = useState(null);
  const [nw, setNw] = useState(null);
  const [shut, setShut] = useState({});
  const fi = useRef(null);
  const TAB = { All: null, 'Created by you': 'created', 'Uploaded by you': 'uploaded', 'Shared with you': 'shared' };
  const list = items.filter((a) => (!TAB[tab] || a.kind === TAB[tab]) && a.title.toLowerCase().includes(q.toLowerCase())).sort((a, b) => b.created - a.created);
  const groups = {};
  list.forEach((a) => { const k = new Date(a.created).toLocaleString('en', { month: 'long', year: 'numeric' }); (groups[k] = groups[k] || []).push(a); });
  const dl = (a) => {
    const ext = a.type === 'html' ? 'html' : a.type === 'image' ? 'png' : 'txt';
    const l = document.createElement('a');
    l.href = a.type === 'image' ? a.content : URL.createObjectURL(new Blob([a.content], { type: 'text/plain' }));
    l.download = a.title.replace(/[^\w.-]+/g, '_') + (/\.\w+$/.test(a.title) ? '' : '.' + ext); l.click();
  };
  return (
    <div className="pg-in" style={{ maxWidth: 1100 }}>
      <div className="pg-top">
        <h1 className="pg-h">Artifacts</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {sq ? <input autoFocus className="pg-in2" style={{ width: 220 }} placeholder="Search artifacts" value={q} onChange={(e) => setQ(e.target.value)} onBlur={() => { if (!q) setSq(false); }} /> : <button className="pg-ic" onClick={() => setSq(true)}><Search size={18} /></button>}
          <button className="pg-ic" onClick={() => setGrid(true)} style={{ color: grid ? '#ececea' : undefined }}><LayoutGrid size={18} /></button>
          <button className="pg-ic" onClick={() => setGrid(false)} style={{ color: !grid ? '#ececea' : undefined }}><List size={18} /></button>
          <button className="pg-btn" onClick={() => fi.current && fi.current.click()}><Upload size={14} />Upload</button>
          <button className="pg-btn pg-white" onClick={() => setNw({ title: '', type: 'html', content: '' })}><Plus size={14} />New</button>
          <input ref={fi} type="file" hidden accept=".html,.htm,.txt,.md,.json,.csv,.js,.css,image/*" onChange={(e) => { const f = e.target.files[0]; if (f) readFile(f, (r) => { setItems((p) => [{ id: uid(), title: r.name, type: r.type, content: r.content, kind: 'uploaded', created: Date.now() }, ...p]); say('Uploaded ' + r.name); }); e.target.value = ''; }} />
        </div>
      </div>
      <div className="pg-tabs">{Object.keys(TAB).map((t) => <button key={t} className={'pg-tab ' + (tab === t ? 'on' : '')} onClick={() => setTab(t)}>{t}</button>)}</div>
      {list.length === 0 && <div className="pg-empty"><Box size={44} style={{ opacity: .5 }} /><div style={{ marginTop: 12, fontSize: 16, color: '#ececea' }}>No artifacts yet</div><div style={{ marginTop: 4 }}>Apps, games and pages Stoic builds are saved here. You can also create or upload your own.</div></div>}
      {Object.entries(groups).map(([mo, arr]) => (
        <div key={mo}>
          <button className="pg-month" onClick={() => setShut({ ...shut, [mo]: !shut[mo] })}>{mo}<ChevronDown size={14} style={{ transform: shut[mo] ? 'rotate(-90deg)' : 'none' }} /></button>
          {!shut[mo] && (grid ? (
            <div className="pg-grid">{arr.map((a) => (<div key={a.id} style={{ cursor: 'pointer' }} onClick={() => setView(a)}><Thumb a={a} /><div style={{ display: 'flex', gap: 7, alignItems: 'center', marginTop: 8, fontSize: 13 }}><FileText size={14} color="#8d8d96" /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.title}</span></div></div>))}</div>
          ) : arr.map((a) => (<div key={a.id} className="pg-card click" onClick={() => setView(a)} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 16px' }}><span><FileText size={14} style={{ verticalAlign: -2, marginRight: 8 }} />{a.title}</span><span className="pg-dim">{a.type} · {ago(a.created)}</span></div>)))}
        </div>
      ))}
      {view && (
        <Modal onClose={() => setView(null)} w={900}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, gap: 10 }}>
            <input className="pg-in2" style={{ maxWidth: 380 }} value={view.title} onChange={(e) => { const t = e.target.value; setView({ ...view, title: t }); setItems((p) => p.map((x) => (x.id === view.id ? { ...x, title: t } : x))); }} />
            <div style={{ display: 'flex', gap: 6 }}>
              <button className="pg-btn" onClick={() => dl(view)}><Download size={14} />Download</button>
              <button className="pg-btn pg-dan" onClick={() => { setItems((p) => p.filter((x) => x.id !== view.id)); setView(null); }}><Trash2 size={14} />Delete</button>
              <button className="pg-ic" onClick={() => setView(null)}><X size={18} /></button>
            </div>
          </div>
          {view.type === 'html' && <iframe title="view" sandbox="allow-scripts" srcDoc={view.content} style={{ width: '100%', height: '68vh', border: '1px solid #2a2a2e', borderRadius: 12, background: '#fff' }} />}
          {view.type === 'image' && <img src={view.content} alt="" style={{ maxWidth: '100%', maxHeight: '68vh', borderRadius: 12 }} />}
          {view.type === 'text' && <pre style={{ margin: 0, whiteSpace: 'pre-wrap', color: '#cfcfd4', maxHeight: '68vh', overflow: 'auto', fontSize: 13 }}>{view.content}</pre>}
        </Modal>
      )}
      {nw && (
        <Modal onClose={() => setNw(null)} w={640}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><b style={{ fontSize: 17 }}>New artifact</b><button className="pg-ic" onClick={() => setNw(null)}><X size={18} /></button></div>
          <input className="pg-in2" placeholder="Title" value={nw.title} onChange={(e) => setNw({ ...nw, title: e.target.value })} />
          <label className="pg-lab">Type</label>
          <select className="pg-sel" value={nw.type} onChange={(e) => setNw({ ...nw, type: e.target.value })}><option value="html">HTML page or app</option><option value="text">Text or notes</option></select>
          <label className="pg-lab">Content</label>
          <textarea rows={10} className="pg-ta" style={{ fontFamily: 'ui-monospace,Consolas,monospace', fontSize: 13 }} value={nw.content} onChange={(e) => setNw({ ...nw, content: e.target.value })} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
            <button className="pg-btn" onClick={() => setNw(null)}>Cancel</button>
            <button className="pg-btn pg-white" onClick={() => { if (!nw.content.trim()) return; setItems((p) => [{ id: uid(), title: nw.title.trim() || 'Untitled', type: nw.type, content: nw.content, kind: 'created', created: Date.now() }, ...p]); setNw(null); }}>Save</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- PROJECTS ---------------- */
function ProjectsPage({ items, setItems }) {
  const [q, setQ] = useState('');
  const [sq, setSq] = useState(false);
  const [sort, setSort] = useState('Last updated');
  const [sm, setSm] = useState(false);
  const [group, setGroup] = useState(false);
  const [nw, setNw] = useState(null);
  const [sel, setSel] = useState(null);
  const fi = useRef(null);
  const upd = (id, ch) => setItems((p) => p.map((x) => (x.id === id ? { ...x, ...ch, updated: Date.now() } : x)));
  const cur = items.find((x) => x.id === sel);
  if (cur) {
    return (
      <div className="pg-in">
        <button className="pg-btn" style={{ marginBottom: 20 }} onClick={() => setSel(null)}><ArrowLeft size={14} />All projects</button>
        <div className="pg-top">
          <input className="pg-in2" style={{ fontSize: 22, fontFamily: 'Georgia,serif', background: 'none', border: 0, padding: 0 }} value={cur.name} onChange={(e) => upd(cur.id, { name: e.target.value })} />
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="pg-ic" onClick={() => upd(cur.id, { star: !cur.star })}><Star size={18} fill={cur.star ? '#e8c14d' : 'none'} color={cur.star ? '#e8c14d' : undefined} /></button>
            <button className="pg-btn pg-dan" onClick={() => { if (confirm('Delete this project?')) { setItems((p) => p.filter((x) => x.id !== cur.id)); setSel(null); } }}><Trash2 size={14} />Delete</button>
          </div>
        </div>
        <label className="pg-lab">Description</label>
        <input className="pg-in2" value={cur.desc} onChange={(e) => upd(cur.id, { desc: e.target.value })} placeholder="What is this project about?" />
        <label className="pg-lab">Instructions</label>
        <textarea rows={6} className="pg-ta" value={cur.inst} onChange={(e) => upd(cur.id, { inst: e.target.value })} placeholder="Tell Stoic how to work in this project..." />
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', margin: '22px 0 8px' }}>
          <b>Files</b>
          <button className="pg-btn" onClick={() => fi.current && fi.current.click()}><Upload size={14} />Add file</button>
          <input ref={fi} type="file" hidden accept=".txt,.md,.json,.csv,.js,.jsx,.py,.html,.css" onChange={(e) => { const f = e.target.files[0]; if (f) readFile(f, (r) => upd(cur.id, { files: [...cur.files, { id: uid(), name: r.name, size: r.size, text: r.content }] })); e.target.value = ''; }} />
        </div>
        {cur.files.length === 0 && <div className="pg-dim">No files yet. Add notes or documents for Stoic to use in this project.</div>}
        {cur.files.map((f) => (<div key={f.id} className="pg-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px' }}><span><FileText size={14} style={{ verticalAlign: -2, marginRight: 8 }} />{f.name} <span className="pg-dim">{Math.ceil(f.size / 1024)} KB</span></span><button className="pg-ic" onClick={() => upd(cur.id, { files: cur.files.filter((x) => x.id !== f.id) })}><Trash2 size={15} /></button></div>))}
      </div>
    );
  }
  let list = items.filter((x) => (x.name + ' ' + x.desc).toLowerCase().includes(q.toLowerCase()));
  list = [...list].sort((a, b) => (sort === 'Alphabetical' ? a.name.localeCompare(b.name) : sort === 'Date created' ? b.created - a.created : b.updated - a.updated));
  const card = (x) => (
    <div key={x.id} className="pg-card click" style={{ minHeight: 110, marginBottom: 0 }} onClick={() => setSel(x.id)}>
      <div style={{ display: 'flex', justifyContent: 'space-between' }}><div style={{ fontWeight: 500, fontSize: 15 }}>{x.name}</div>{x.star && <Star size={14} fill="#e8c14d" color="#e8c14d" />}</div>
      <div className="pg-dim" style={{ marginTop: 6 }}>{x.desc || 'No description'}</div>
      <div className="pg-dim" style={{ marginTop: 14, fontSize: 12 }}>Updated {ago(x.updated)} · {x.files.length} file{x.files.length === 1 ? '' : 's'}</div>
    </div>
  );
  return (
    <div className="pg-in" style={{ maxWidth: 960 }}>
      <div className="pg-top">
        <h1 className="pg-h">Projects</h1>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {sq ? (<div style={{ display: 'flex', alignItems: 'center', gap: 6, border: '1px solid #7C83DB', borderRadius: 10, padding: '0 10px', background: '#131315' }}><Search size={15} color="#8d8d96" /><input autoFocus style={{ background: 'none', border: 0, outline: 'none', color: '#ececea', padding: '9px 0', width: 240, fontSize: 14 }} placeholder="Search projects..." value={q} onChange={(e) => setQ(e.target.value)} /><button className="pg-ic" style={{ padding: 3 }} onClick={() => { setQ(''); setSq(false); }}><X size={15} /></button></div>) : <button className="pg-ic" onClick={() => setSq(true)}><Search size={18} /></button>}
          <div style={{ position: 'relative' }}>
            <button className="pg-ic" onClick={() => setSm(!sm)}><ArrowUpDown size={18} /></button>
            {sm && (
              <div className="pg-menu" data-pg>
                {['Last updated', 'Date created', 'Alphabetical'].map((s) => (<button key={s} className="pg-mi" onClick={() => { setSort(s); setSm(false); }}><span style={{ width: 16 }}>{sort === s && <Check size={14} />}</span>{s}</button>))}
                <div style={{ height: 1, background: '#232326', margin: '4px 0' }} />
                <button className="pg-mi" onClick={() => { setGroup(!group); setSm(false); }}><span style={{ width: 16 }}>{group && <Check size={14} />}</span>Group by type</button>
              </div>
            )}
          </div>
          <button className="pg-btn pg-white" onClick={() => setNw({ name: '', desc: '', inst: '' })}>New project</button>
        </div>
      </div>
      {items.length === 0 && (
        <div className="pg-empty">
          <LayoutGrid size={48} style={{ opacity: .5 }} />
          <div style={{ marginTop: 14, fontSize: 17, color: '#ececea' }}>Looking to start a project?</div>
          <div style={{ margin: '6px auto 16px', maxWidth: 340 }}>Upload materials, set custom instructions, and organize conversations in one space.</div>
          <button className="pg-btn" onClick={() => setNw({ name: '', desc: '', inst: '' })}>New project</button>
        </div>
      )}
      {items.length > 0 && list.length === 0 && <div className="pg-dim">No projects match your search.</div>}
      {group ? [['Starred', list.filter((x) => x.star)], ['Projects', list.filter((x) => !x.star)]].filter((g) => g[1].length).map(([t, arr]) => (<div key={t}><div className="pg-dim" style={{ margin: '18px 0 10px' }}>{t}</div><div className="pg-grid2">{arr.map(card)}</div></div>)) : <div className="pg-grid2">{list.map(card)}</div>}
      {nw && (
        <Modal onClose={() => setNw(null)} w={480}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}><b style={{ fontSize: 17 }}>New project</b><button className="pg-ic" onClick={() => setNw(null)}><X size={18} /></button></div>
          <label className="pg-lab">Project name</label>
          <input autoFocus className="pg-in2" value={nw.name} onChange={(e) => setNw({ ...nw, name: e.target.value })} />
          <label className="pg-lab">Description</label>
          <input className="pg-in2" value={nw.desc} onChange={(e) => setNw({ ...nw, desc: e.target.value })} placeholder="Optional" />
          <label className="pg-lab">Instructions</label>
          <textarea rows={4} className="pg-ta" value={nw.inst} onChange={(e) => setNw({ ...nw, inst: e.target.value })} placeholder="Optional. How should Stoic work here?" />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 18 }}>
            <button className="pg-btn" onClick={() => setNw(null)}>Cancel</button>
            <button className="pg-btn pg-white" onClick={() => { if (!nw.name.trim()) return; const id = uid(); setItems((p) => [{ id, name: nw.name.trim(), desc: nw.desc.trim(), inst: nw.inst, files: [], star: false, created: Date.now(), updated: Date.now() }, ...p]); setNw(null); setSel(id); }}>Create</button>
          </div>
        </Modal>
      )}
    </div>
  );
}

/* ---------------- HOST ---------------- */
export default function PagesHost() {
  const [page, setPage] = useState(null);
  const [left, setLeft] = useState(260);
  const [toast, setToast] = useState('');
  const [sch, setSchRaw] = useState(() => load(K.sch));
  const [art, setArtRaw] = useState(() => load(K.art));
  const [prj, setPrjRaw] = useState(() => load(K.prj));
  const mk = (set, key) => (f) => set((p) => { const n = typeof f === 'function' ? f(p) : f; save(key, n); return n; });
  const setSch = mk(setSchRaw, K.sch), setArt = mk(setArtRaw, K.art), setPrj = mk(setPrjRaw, K.prj);
  const say = (t) => { setToast(t); setTimeout(() => setToast(''), 2800); };
  const sayRef = useRef(say); sayRef.current = say;
  const schRef = useRef(sch); schRef.current = sch;

  useEffect(() => {
    const types = ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click', 'dblclick'];
    const h = (e) => {
      if (e.target && e.target.closest && e.target.closest('[data-pg],[data-stoic-menu]')) return;
      if (e.button) return;
      const hit = rowLabel(e.clientX, e.clientY);
      if (hit) {
        e.preventDefault(); e.stopImmediatePropagation();
        if (e.type === 'click' || e.type === 'dblclick') { setLeft(hit.left); setPage(hit.k); }
        return;
      }
      if (e.type === 'click' && e.clientX <= Math.max(sideEdge(), 200)) setPage(null);
    };
    const onKey = (e) => { if (e.key === 'Escape') setPage(null); };
    types.forEach((t) => window.addEventListener(t, h, true));
    window.addEventListener('keydown', onKey);
    return () => { types.forEach((t) => window.removeEventListener(t, h, true)); window.removeEventListener('keydown', onKey); };
  }, []);

  useEffect(() => {
    window.stoicSaveArtifact = (a) => setArt((p) => [{ id: uid(), title: a.title || 'Untitled', type: a.type || 'html', content: a.content || '', kind: 'created', created: Date.now() }, ...p]);
    const h = (e) => window.stoicSaveArtifact(e.detail || {});
    window.addEventListener('stoic:artifact', h);
    return () => window.removeEventListener('stoic:artifact', h);
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = Date.now();
      const due = schRef.current.filter((s) => s.status === 'active' && s.next && s.next <= now);
      if (!due.length) return;
      setSch((p) => p.map((s) => (s.status === 'active' && s.next && s.next <= now ? advance(s, now) : s)));
      due.forEach((s) => {
        sayRef.current('Scheduled: ' + s.name);
        try { if (window.Notification && Notification.permission === 'granted') new Notification('Stoic: ' + s.name, { body: s.plan }); } catch (er) { /* ignore */ }
        window.dispatchEvent(new CustomEvent('stoic:schedule-run', { detail: s }));
      });
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  return (
    <>
      <style>{CSS}</style>
      {page && (
        <div className="pg" data-pg style={{ left }}>
          {page === 'sch' && <SchedulePage sch={sch} setSch={setSch} say={say} />}
          {page === 'art' && <ArtifactsPage items={art} setItems={setArt} say={say} />}
          {page === 'prj' && <ProjectsPage items={prj} setItems={setPrj} />}
        </div>
      )}
      {toast && <div className="pg-toast" data-pg>{toast}</div>}
    </>
  );
}