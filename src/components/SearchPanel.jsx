import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X, SquarePen, MessageSquare, History } from 'lucide-react';

const RK = 'stoicRecent';

function readRecent() {
  try {
    const m = document.cookie.split('; ').find((x) => x.indexOf(RK + '=') === 0);
    if (m) { const v = JSON.parse(decodeURIComponent(m.slice(RK.length + 1))); if (Array.isArray(v)) return v; }
  } catch (e) {}
  return [];
}
function writeRecent(list) {
  try { document.cookie = RK + '=' + encodeURIComponent(JSON.stringify(list)) + '; max-age=31536000; path=/; SameSite=Lax'; } catch (e) {}
}

function tsOf(s) { return s.updatedAt || s.createdAt || s.timestamp || null; }

function groupSessions(sessions) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yest = new Date(today); yest.setDate(yest.getDate() - 1);
  const week = new Date(today); week.setDate(week.getDate() - 7);
  const g = { Today: [], Yesterday: [], 'Last 7 days': [], Older: [] };
  sessions.forEach((s) => {
    const ts = tsOf(s);
    const d = ts ? new Date(ts) : null;
    if (!d || isNaN(d)) g.Older.push(s);
    else if (d >= today) g.Today.push(s);
    else if (d >= yest) g.Yesterday.push(s);
    else if (d >= week) g['Last 7 days'].push(s);
    else g.Older.push(s);
  });
  return Object.entries(g).filter((x) => x[1].length > 0);
}

function ago(ts) {
  if (!ts) return '';
  const d = new Date(ts);
  if (isNaN(d)) return '';
  const m = Math.max(0, Math.floor((Date.now() - d.getTime()) / 60000));
  if (m < 1) return 'now';
  if (m < 60) return m + 'm';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h';
  const dd = Math.floor(h / 24);
  if (dd < 30) return dd + 'd';
  return Math.floor(dd / 30) + 'mo';
}

export default function SearchPanel({ open, onClose, sessions = [], onSelectSession, onNewChat }) {
  const [query, setQuery] = useState('');
  const [idx, setIdx] = useState(0);
  const [recent, setRecent] = useState([]);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const q = query.trim().toLowerCase();

  const sections = useMemo(() => {
    const out = [];
    if (!q && recent.length) {
      out.push({ title: 'Recent searches', clear: true, items: recent.map((r) => ({ kind: 'recent', id: 'r-' + r, label: r })) });
    }
    if (!q || 'new chat'.indexOf(q) !== -1) {
      out.push({ title: null, items: [{ kind: 'new', id: 'new', label: 'New chat' }] });
    }
    const filtered = q ? sessions.filter((s) => (s.title || 'Untitled').toLowerCase().includes(q)) : sessions.slice();
    filtered.sort((a, b) => new Date(tsOf(b) || 0) - new Date(tsOf(a) || 0));
    groupSessions(filtered).forEach((pair) => {
      out.push({ title: pair[0], items: pair[1].map((s) => ({ kind: 'chat', id: s.id, session: s })) });
    });
    return out;
  }, [q, recent, sessions]);

  const flat = useMemo(() => {
    const f = [];
    sections.forEach((s) => s.items.forEach((it) => f.push(it)));
    return f;
  }, [sections]);

  useEffect(() => {
    if (!open) return undefined;
    setQuery('');
    setIdx(0);
    setRecent(readRecent());
    const t = setTimeout(() => inputRef.current && inputRef.current.focus(), 20);
    const onKey = (e) => { if (e.key === 'Escape') onClose && onClose(); };
    window.addEventListener('keydown', onKey);
    return () => { clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [open]);

  useEffect(() => { setIdx(0); }, [query]);

  useEffect(() => {
    if (!listRef.current) return;
    const el = listRef.current.querySelector('[data-i="' + idx + '"]');
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }, [idx]);

  if (!open) return null;

  const remember = (text) => {
    const t = String(text || '').trim();
    if (t.length < 2) return;
    const list = [t.slice(0, 40)].concat(readRecent().filter((x) => x.toLowerCase() !== t.toLowerCase())).slice(0, 6);
    writeRecent(list);
    setRecent(list);
  };
  const clearRecent = () => { writeRecent([]); setRecent([]); };

  const run = (item) => {
    if (!item) { remember(query); return; }
    if (item.kind === 'recent') { setQuery(item.label); if (inputRef.current) inputRef.current.focus(); return; }
    remember(query);
    onClose && onClose();
    if (item.kind === 'new') setTimeout(() => onNewChat && onNewChat(), 30);
    else onSelectSession && onSelectSession(item.session.id);
  };

  const onKeyDown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(flat.length - 1, i + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); run(flat[idx]); }
  };

  const rowCls = (on) => 'w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-colors ' + (on ? 'bg-white/[0.08]' : 'hover:bg-white/[0.05]');
  let n = -1;

  return (
    <div onClick={onClose} className="sp-overlay fixed inset-0 z-[100] bg-black/50 flex justify-center items-start pt-[14vh]">
      <div
        onClick={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        className="sp-box w-[600px] max-w-[92vw] max-h-[66vh] bg-[#141414] border border-[#2a2a2a] rounded-2xl shadow-2xl flex flex-col overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/[0.08]">
          <Search size={18} className="text-gray-500 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search chats..."
            style={{ border: 'none', boxShadow: 'none', outline: 'none', background: 'transparent' }}
            className="flex-1 text-[15px] text-white placeholder-gray-500"
          />
          <button onClick={onClose} aria-label="Close" className="p-1 rounded-md text-gray-500 hover:text-white hover:bg-white/[0.08] transition-colors">
            <X size={16} />
          </button>
        </div>

        <div ref={listRef} className="overflow-y-auto px-2 py-2 flex-1">
          {flat.length === 0 && (
            <p className="px-4 py-6 text-[13px] text-gray-500">{q ? 'No results for "' + query + '"' : 'No chats yet'}</p>
          )}
          {sections.map((sec, si) => (
            <div key={si}>
              {sec.title ? (
                <div className="flex items-center justify-between px-3 pt-3 pb-1">
                  <h4 className="text-[11.5px] uppercase tracking-wide text-gray-500">{sec.title}</h4>
                  {sec.clear ? <button onClick={clearRecent} className="text-[12px] text-gray-500 hover:text-white">Clear</button> : null}
                </div>
              ) : null}
              {sec.items.map((item) => {
                n += 1;
                const i = n;
                const icon = item.kind === 'new'
                  ? <SquarePen size={16} className="text-gray-400 flex-shrink-0" />
                  : item.kind === 'recent'
                    ? <History size={16} className="text-gray-400 flex-shrink-0" />
                    : <MessageSquare size={16} className="text-gray-400 flex-shrink-0" />;
                const label = item.kind === 'chat' ? (item.session.title || 'Untitled') : item.label;
                return (
                  <button key={item.kind + item.id} data-i={i} onClick={() => run(item)} onMouseEnter={() => setIdx(i)} className={rowCls(i === idx)}>
                    {icon}
                    <span className="flex-1 text-[14px] text-white truncate">{label}</span>
                    {item.kind === 'chat' ? <span className="text-[12px] text-gray-500 flex-shrink-0">{ago(tsOf(item.session))}</span> : null}
                  </button>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 px-4 py-2 border-t border-white/[0.08] text-[11.5px] text-gray-500">
          <span>{'\u2191\u2193'} navigate</span>
          <span>{'\u21B5'} open</span>
          <span>esc to close</span>
        </div>
      </div>
    </div>
  );
}