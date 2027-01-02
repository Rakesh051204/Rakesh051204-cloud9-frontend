import { useEffect as mbEffect } from 'react';
import { Menu as MbMenu, SquarePen as MbNew } from 'lucide-react';

const MB_CSS = `
.mb-bar, .mb-shade { display: none; }
@media (max-width: 700px) {
  html, body { height: 100%; overflow: hidden; }
  #root { height: 100dvh !important; box-sizing: border-box; padding-top: calc(52px + env(safe-area-inset-top, 0px)) !important; }
  #root .h-screen, #root .min-h-screen { height: 100% !important; min-height: 0 !important; }
  .mb-bar { display: flex; position: fixed; top: 0; left: 0; right: 0; z-index: 35; height: calc(52px + env(safe-area-inset-top, 0px)); padding: env(safe-area-inset-top, 0px) 8px 0; box-sizing: border-box; align-items: center; justify-content: space-between; background: #000000; color: #f2f2f0; }
  .mb-bar button { width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; border: none; background: transparent; color: inherit; }
  .mb-shade.on { display: block; position: fixed; inset: 0; z-index: 45; background: rgba(127,127,127,0.45); }
  #root aside.fixed { z-index: 50 !important; padding-top: env(safe-area-inset-top, 0px); }
  #root aside.fixed.stoic-sbw { width: 82vw !important; max-width: 320px !important; }
  #root aside.fixed ~ * { margin-left: 0 !important; padding-left: 0 !important; width: 100% !important; }
  #root .stoic-suggest { display: none !important; }
  #root .mx-composer { position: fixed !important; left: 8px; right: 8px; bottom: calc(8px + env(safe-area-inset-bottom, 0px)); z-index: 30; width: auto !important; max-width: none !important; margin: 0 !important; }
}
`;

function MobileBar({ open, setOpen, onNewChat }) {
  mbEffect(() => { if (window.innerWidth <= 700) setOpen(false); }, []);
  return (
    <>
      <style>{MB_CSS}</style>
      <div className="mb-bar">
        <button type="button" aria-label="Open menu" onClick={() => setOpen(true)}><MbMenu size={22} /></button>
        <span style={{ fontSize: 17, fontWeight: 600 }}>Stoic</span>
        <button type="button" aria-label="New chat" onClick={() => { setOpen(false); onNewChat(); }}><MbNew size={20} /></button>
      </div>
      <div className={'mb-shade' + (open ? ' on' : '')} onClick={() => setOpen(false)} />
    </>
  );
}
import confirmDeleteChat from './ConfirmDeleteModal.jsx';
import { useEffect, useRef, useState, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import {
  SquarePen, Bot, Puzzle, Clock, Library, FolderGit2, User, Search,
  PanelLeft, Download, ChevronsUpDown, CircleHelp, LogOut,
  Star, MoreHorizontal, Layers, FileText, Code2, ChevronDown, SlidersHorizontal,
} from 'lucide-react';
import StoicLogo from './StoicLogo';
import SearchPanel from './SearchPanel';
import ConversationMenu from './ConversationMenu';
import { conversationsApi as __hpApi } from '../api/conversations';

const __ago = (v) => { const t = typeof v === 'number' ? v : Date.parse(v); if (!t) return ''; const s = (Date.now() - t) / 1000; if (s < 60) return 'now'; if (s < 3600) return Math.floor(s / 60) + 'm'; if (s < 86400) return Math.floor(s / 3600) + 'h'; if (s < 604800) return Math.floor(s / 86400) + 'd'; return Math.floor(s / 604800) + 'w'; };
let __hpT = null; let __hpH = null; let __hpCur = null; const __hpCache = new Map();
function __hpAge(v) {
  if (!v) return '';
  const d = new Date(typeof v === 'number' && v < 1e12 ? v * 1000 : v);
  const ms = Date.now() - d.getTime();
  if (isNaN(ms) || ms < 0) return '';
  const m = Math.floor(ms / 60000);
  if (m < 60) return Math.max(1, m) + 'm';
  const h = Math.floor(m / 60);
  if (h < 24) return h + 'h';
  return Math.floor(h / 24) + 'd';
}
function __hpWhen(v) {
  try {
    if (!v) return '';
    const d = new Date(typeof v === 'number' && v < 1e12 ? v * 1000 : v);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString([], { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });
  } catch (e) { return ''; }
}
function __hpClean(x) { return String(x || '').replace(/`{3}[\s\S]*?`{3}/g, ' ').replace(/[#*`>_\[\]|]/g, '').replace(/\s+/g, ' ').trim().slice(0, 220); }
function __hpText(m) {
  if (!m) return '';
  let c = m.content !== undefined ? m.content : (m.text !== undefined ? m.text : (m.answer !== undefined ? m.answer : m.response));
  if (Array.isArray(c)) c = c.map((p) => (typeof p === 'string' ? p : (p && p.text) || '')).join(' ');
  return typeof c === 'string' ? c : '';
}
function __hpQA(msgs) {
  const out = { q: '', a: '', t: '' };
  if (!Array.isArray(msgs)) return out;
  let qi = -1;
  for (let i = 0; i < msgs.length; i++) {
    const m = msgs[i];
    if (m && (m.role === 'user' || m.role === 'human')) {
      const t = __hpClean(__hpText(m));
      if (t) { out.q = t; out.t = m.created_at || m.createdAt || m.timestamp || ''; qi = i; break; }
    }
  }
  for (let j = qi + 1; j < msgs.length; j++) {
    const m = msgs[j];
    if (m && m.role !== 'user' && m.role !== 'human') {
      const t = __hpClean(__hpText(m));
      if (t && !/^error:/i.test(t)) { out.a = t; break; }
    }
  }
  return out;
}
function __hpLocal(s) {
  try {
    let r = __hpQA(s.messages);
    if (r.q || r.a) return r;
    const all = JSON.parse(localStorage.getItem('stoic_sessions') || '[]');
    const f = all.find((x) => x && x.id === s.id);
    return f ? __hpQA(f.messages) : { q: '', a: '', t: '' };
  } catch (e) { return { q: '', a: '', t: '' }; }
}
function __hpFilter() { try { const els = [document.documentElement, document.body, document.getElementById('root')]; for (const el of els) { if (!el) continue; const f = getComputedStyle(el).filter; if (f && f !== 'none') return f; } } catch (e) {} return ''; }
function __hpEnter(e, s, set, openFn) {
  clearTimeout(__hpH);
  const r = e.currentTarget.getBoundingClientRect();
  clearTimeout(__hpT);
  __hpCur = s.id;
  __hpT = setTimeout(() => {
    const cached = __hpCache.get(s.id) || __hpLocal(s);
    const stamp = s.updated_at || s.updatedAt || s.updated || s.created_at || s.createdAt || s.timestamp;
    const base = {
      id: s.id, title: s.title || 'Untitled', age: __hpAge(stamp), when: __hpWhen(cached.t || stamp),
      q: cached.q, snip: cached.a,
      left: r.right + 4, top: Math.max(8, Math.min(r.top, window.innerHeight - 170)), open: openFn, set: set
    };
    set(base);
    if (!(cached.q && cached.a)) {
      try {
        __hpApi.messages(s.id).then((d) => {
          const qa = __hpQA(d && d.messages);
          if (qa.q || qa.a) { __hpCache.set(s.id, qa); if (__hpCur === s.id) set({ ...base, when: __hpWhen(qa.t || stamp), q: qa.q, snip: qa.a }); }
        }).catch(() => {});
      } catch (err) {}
    }
  }, 300);
}
function __hpLeave(set) { clearTimeout(__hpT); clearTimeout(__hpH); __hpH = setTimeout(() => { __hpCur = null; set(null); }, 180); }
function __HoverCard({ p }) {
  const __f = __hpFilter(); const __L = !!__f;
  const dim = __L ? 'rgba(0,0,0,0.45)' : 'rgba(242,242,240,0.45)';
  const ttl = (e, v) => { const t = e.currentTarget.querySelector('[data-hp-title]'); if (t) t.style.textDecoration = v; };
  return (
    <div
      ref={(el) => stoicBeside(el, 264)}
      onMouseEnter={(e) => { clearTimeout(__hpH); ttl(e, 'underline'); }}
      onMouseLeave={(e) => { ttl(e, 'none'); __hpLeave(p.set); }}
      onClick={(e) => { e.stopPropagation(); clearTimeout(__hpH); if (p.open) p.open(); }}
      style={{ position: 'fixed', left: p.left, top: p.top, width: 264, zIndex: 300, filter: __f || undefined, background: __L ? '#ffffff' : '#262624', border: __L ? '1px solid rgba(0,0,0,0.1)' : '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '8px 10px 10px', boxShadow: '0 8px 24px rgba(0,0,0,0.4)', pointerEvents: 'auto', cursor: 'pointer' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: dim, marginBottom: 5 }}>
        <Search size={11} /><span style={{ flex: 1 }}>Search</span>{p.age ? <span title={p.when || ''}>{p.age}</span> : null}
      </div>
      <div data-hp-title="1" style={{ fontSize: 13, fontWeight: 600, color: __L ? '#1f1f1e' : '#ffffff', lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.q || p.title}</div>
      {p.snip ? <div style={{ marginTop: 4, fontSize: 11.5, lineHeight: 1.45, color: __L ? 'rgba(0,0,0,0.6)' : 'rgba(242,242,240,0.6)', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{p.snip}</div> : null}
      {p.when ? <div style={{ marginTop: 6, fontSize: 10.5, color: dim }}>{p.when}</div> : null}
    </div>
  );
}
import StoicFace from './StoicFace.jsx';
import { getSessionIcon } from '../utils/sessionIcons';
import { conversationsApi, projectsApi } from '../api/conversations';

import { useState as useTT } from 'react';
import { Check as TCheck, Pin as TPin, Layers as TLayers, Film as TFilm, Inbox as TInbox, ArrowDownUp as TSort, Image as TImage, Star as TStar, SquarePen as TNew, MoreHorizontal as TMore, SlidersHorizontal as TFilter } from 'lucide-react';

const TASK_FILTERS = {
  all: { label: 'All tasks', Icon: TInbox, test: () => true },
  favorites: { label: 'Favorites', Icon: TStar, test: (s) => !!s.is_favorite },
  pinned: { label: 'Pinned', Icon: TPin, test: (s) => !!s.is_pinned },
  builds: { label: 'Builds', Icon: TLayers, test: (s) => { try { return !!localStorage.getItem('stoic_builds_' + s.id) } catch (e) { return false } } },
  films: { label: 'Films', Icon: TFilm, test: (s) => /\b(film|films|movie|movies|video|videos|animation)\b/i.test(String(s.title || '')) },
  images: { label: 'Images', Icon: TImage, test: (s) => /\b(image|images|photo|photos|picture|pictures|logo|wallpaper)\b/i.test(String(s.title || '')) },
};

function TaskTools({ filter, setFilter, sort, setSort, less, setLess, onNew }) {
  const [open, setOpen] = useTT(null);
  const [pos, setPos] = useTT({ top: 0, left: 0 });
  const btn = 'p-1 rounded text-gray-500 hover:text-white hover:bg-white/[0.1] hover:scale-110 transition-all';
  const item = 'w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-[12.5px] text-gray-300 hover:bg-white/[0.07] hover:text-white text-left';
  const menu = 'fixed w-44 z-50 bg-[#141414] border border-[#2a2a2a] rounded-lg p-1 shadow-xl';
  const close = () => setOpen(null);
  const place = (e, k) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ top: Math.max(8, Math.min(r.bottom + 4, window.innerHeight - 230)), left: Math.max(8, Math.min(r.right - 176, window.innerWidth - 184)) });
    setOpen(open === k ? null : k);
  };
  return (
    <div className={'relative flex items-center gap-0.5 transition-opacity ' + (open ? 'opacity-100' : 'opacity-0 group-hover/hdr:opacity-100 focus-within:opacity-100')}>
      {open ? <div className="fixed inset-0 z-40" onClick={close} /> : null}
      <button className={btn} title="Task options" onClick={(e) => place(e, 'opt')}><TMore size={14} /></button>
      <button className={btn} style={filter !== 'all' ? { color: '#fff' } : undefined} title="Filter tasks" onClick={(e) => place(e, 'flt')}><TFilter size={13} /></button>
      <button className={btn} title="New task" onClick={() => { close(); if (onNew) onNew(); }}><TNew size={13} /></button>
      {open === 'opt' ? (
        <div className={menu} style={pos}>
          <button className={item} onClick={() => { close(); if (onNew) onNew(); }}><TNew size={13} /> New task</button>
          <button className={item} onClick={() => { setSort(sort === 'new' ? 'old' : 'new'); close(); }}><TSort size={13} /> {sort === 'new' ? 'Oldest first' : 'Newest first'}</button>
          <button className={item} onClick={() => { setLess(!less); close(); }}><TLayers size={13} /> {less ? 'Show all tasks' : 'Show less'}</button>
        </div>
      ) : null}
      {open === 'flt' ? (
        <div className={menu} style={pos}>
          {Object.keys(TASK_FILTERS).map((k) => {
            const F = TASK_FILTERS[k];
            return (
              <button key={k} className={item} onClick={() => { setFilter(k); close(); }}>
                <F.Icon size={13} /> <span className="flex-1">{F.label}</span>{filter === k ? <TCheck size={13} /> : null}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
const LIVE_POLL_INTERVAL_MS = 4000;

function DiceLoader() {
  const P = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]]
  const T = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
  return (
    <span style={{ width: 22, height: 22, display: 'inline-block', perspective: 120, pointerEvents: 'none' }}>
      <style>{'@keyframes stoicRoll{0%{transform:rotateX(0deg) rotateY(0deg) rotateZ(0deg)}25%{transform:rotateX(180deg) rotateY(90deg) rotateZ(40deg)}50%{transform:rotateX(360deg) rotateY(270deg) rotateZ(0deg)}75%{transform:rotateX(540deg) rotateY(360deg) rotateZ(-40deg)}100%{transform:rotateX(720deg) rotateY(540deg) rotateZ(0deg)}}@keyframes stoicHop{0%,100%{transform:translateY(0)}50%{transform:translateY(-3px)}}'}</style>
      <span style={{ display: 'block', width: 22, height: 22, animation: 'stoicHop 1.5s ease-in-out infinite' }}>
        <span style={{ position: 'relative', display: 'block', width: 14, height: 14, margin: '4px', transformStyle: 'preserve-3d', animation: 'stoicRoll 3s cubic-bezier(.45,.05,.55,.95) infinite' }}>
          {P.map((pips, i) => (
            <span key={i} style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gridTemplateRows: 'repeat(3,1fr)', padding: 2, boxSizing: 'border-box', background: '#141414', border: '1px solid #4a4a4a', borderRadius: 3, transform: T[i] + ' translateZ(7px)', backfaceVisibility: 'hidden' }}>
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
                <span key={c} style={{ width: 3, height: 3, borderRadius: '50%', margin: 'auto', background: pips.includes(c) ? '#fff' : 'transparent' }} />
              ))}
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}
export default function Sidebar({
  activeTab,
  setActiveTab,
  sessions = [],
  currentSessionId,
  onNewChat,
  onSessionClick,
  sidebarOpen,
  setSidebarOpen,
}) {
  const location = useLocation();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [tasksCollapsed, setTasksCollapsed] = useState(false);
  const menuRef = useRef(null);
  const storedUser = JSON.parse(localStorage.getItem('stoic_user') || 'null');
  const isLoggedIn = !!localStorage.getItem('stoic_token');

  const [conversations, setConversations] = useState([]);
  const [projects, setProjects] = useState([]);
  const [openMenuFor, setOpenMenuFor] = useState(null);
  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [busyId, setBusyId] = useState(null);
  /* spin-v1 */ useEffect(() => { const own = { v: null }; const h = (e) => { const d = e.detail || {}; if (!d.busy) { own.v = null; setBusyId(null); return; } const id = d.id || '__current'; if (own.v === null || (own.v === '__current' && id !== '__current')) own.v = id; setBusyId(own.v); }; window.addEventListener('stoic:busy', h); return () => window.removeEventListener('stoic:busy', h); }, []);

  const refreshConversations = useCallback(async () => {
    try {
      const { conversations } = await conversationsApi.list();
      setConversations(conversations);
      setLoadError(null);
    } catch (err) {
      console.error('Failed to load conversations:', err);
      setLoadError(err.message);
    }
  }, []);

  const refreshProjects = useCallback(async () => {
    try {
      const { projects } = await projectsApi.list();
      setProjects(projects);
    } catch (err) {
      console.error('Failed to load projects:', err);
    }
  }, []);

  useEffect(() => {
    refreshConversations();
    refreshProjects();

    const interval = setInterval(() => {
      if (renamingId) return;
      refreshConversations();
    }, LIVE_POLL_INTERVAL_MS);

    return () => clearInterval(interval);
  }, [refreshConversations, refreshProjects, renamingId]);

  const historyItems = conversations.length > 0 ? conversations : sessions;

  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [menuOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      const mod = e.ctrlKey || e.metaKey;
      if (!mod) return;
      if (e.shiftKey && e.key.toLowerCase() === 'o') {
        e.preventDefault();
        onNewChat();
      } else if (!e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!sidebarOpen) setSidebarOpen(true);
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onNewChat, sidebarOpen, setSidebarOpen]);

  const navItems = [
    { id: 'plugins', label: 'Plugins', icon: Puzzle },
    { id: 'artefacts', label: 'Artefacts', icon: Layers },
    { id: 'scheduled', label: 'Scheduled', icon: Clock },
    { id: 'library', label: 'Library', icon: Library },
    { id: 'projects', label: 'Projects', icon: FolderGit2 },
  ];

  const renderNavIcon = (item) => {
    const Icon = item.icon;
    switch (item.id) {
      case 'agent':
        return <Icon size={16} className="flex-shrink-0 icon-agent" />;
      case 'plugins':
        return (
          <span className="relative inline-flex w-4 h-4 flex-shrink-0">
            <Icon size={16} className="absolute inset-0 icon-plugins-a" />
            <Icon size={16} className="absolute inset-0 icon-plugins-b" />
          </span>
        );
      case 'artefacts':
        return (
          <span className="relative inline-flex w-4 h-4 flex-shrink-0 [perspective:80px]">
            <Layers size={16} className="absolute inset-0 icon-artefacts-a" />
            <FileText size={16} className="absolute inset-0 icon-artefacts-b" />
            <Code2 size={16} className="absolute inset-0 icon-artefacts-c" />
            <Layers size={16} className="absolute inset-0 icon-artefacts-d" />
          </span>
        );
      case 'scheduled':
        return <Icon size={16} className="flex-shrink-0 icon-scheduled" />;
      case 'library':
        return (
          <span className="relative inline-flex w-4 h-4 flex-shrink-0">
            <Icon size={16} className="absolute inset-0 icon-library-1" />
            <Icon size={16} className="absolute inset-0 icon-library-2" />
            <Icon size={16} className="absolute inset-0 icon-library-3" />
          </span>
        );
      case 'projects':
        return (
          <span className="relative inline-flex w-4 h-4 flex-shrink-0">
            <Icon size={16} className="absolute inset-0 icon-projects-top" />
            <Icon size={16} className="absolute inset-0 icon-projects-bottom" />
            <span className="icon-projects-flash" />
          </span>
        );
      default:
        return <Icon size={16} className="flex-shrink-0" />;
    }
  };

  const collapsed = !sidebarOpen;

  const rowClass = (isActive, extra = '') =>
    `relative flex items-center gap-2.5 rounded-md text-[13.5px] transition-colors ${extra} ${
      collapsed ? 'justify-center px-0 py-2' : 'px-2.5 py-[6px]'
    } ${
      isActive ? 'bg-white/[0.06] text-white' : 'text-gray-300 hover:bg-white/[0.05] hover:text-white'
    }`;

  const labelClass = `whitespace-nowrap overflow-hidden ${
    collapsed ? 'opacity-0 w-0' : 'opacity-100 w-auto'
  }`;

  const handleOpenSearch = () => {
    if (collapsed) setSidebarOpen(true);
    setSearchOpen(true);
  };

  const handleDownload = () => {
    const session = sessions.find((s) => s.id === currentSessionId);
    if (!session || !session.messages?.length) {
      alert('No chat open to download yet - start a conversation first.');
      return;
    }
    const lines = session.messages.map((m) => `${m.role === 'user' ? 'You' : 'Stoic'}: ${m.content}`);
    const text = `${session.title || 'Untitled chat'}\n${'='.repeat(40)}\n\n${lines.join('\n\n')}`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(session.title || 'stoic-chat').slice(0, 40).replace(/[^\w\- ]/g, '')}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleLogout = () => {
    localStorage.removeItem('stoic_sessions');
    localStorage.removeItem('stoic_recent_searches');
    localStorage.removeItem('stoic_user_name');
    localStorage.removeItem('stoic_token');
    localStorage.removeItem('stoic_user');
    setMenuOpen(false);
    window.location.reload();
  };

  const handleShare = (id) => conversationsApi.share(id);

  const handleRename = (id) => {
    const target = historyItems.find((s) => s.id === id);
    setRenamingId(id);
    setRenameValue(target?.title || '');
  };

  const commitRename = async (id) => {
    const title = renameValue.trim();
    setRenamingId(null);
    if (!title) return;
    try {
      await conversationsApi.rename(id, title);
      refreshConversations();
    } catch (err) {
      console.error('Rename failed:', err);
    }
  };

  const handleOpenNewTab = (id) => {
    window.open(`${window.location.origin}${window.location.pathname}?session=${id}`, '_blank');
  };

  const handleTogglePin = async (id, next) => {
    try { await conversationsApi.pin(id, next); refreshConversations(); }
    catch (err) { console.error('Pin toggle failed:', err); }
  };

  const handleToggleFavorite = async (id, next) => {
    try { await conversationsApi.favorite(id, next); refreshConversations(); }
    catch (err) { console.error('Favorite toggle failed:', err); }
  };

  const handleArchive = async (id, next) => {
    try { await conversationsApi.archive(id, next); refreshConversations(); }
    catch (err) { console.error('Archive failed:', err); }
  };

  const handleDelete = async (id) => {
    if (!(await confirmDeleteChat())) return;
    try {
      await conversationsApi.remove(id); window.dispatchEvent(new CustomEvent('stoic:chat-deleted', { detail: { id } }));
      refreshConversations();
    } catch (err) {
      console.error('Delete failed:', err);
    }
  };

  const handleMoveToProject = async (id, projectId) => {
    try { await conversationsApi.moveToProject(id, projectId); refreshConversations(); }
    catch (err) { console.error('Move to project failed:', err); }
  };

  const handleCreateProject = async () => {
    const name = window.prompt('New project name:');
    if (!name || !name.trim()) return;
    try {
      await projectsApi.create(name.trim());
      refreshProjects();
    } catch (err) {
      console.error('Create project failed:', err);
    }
  };

  const [taskFilter, setTaskFilter] = useTT('all');
  const [taskSort, setTaskSort] = useTT('new');
  const [taskLess, setTaskLess] = useTT(false);
  const [hoverPrev, setHoverPrev] = useTT(null);
  const visibleItems = (() => {
    let a = historyItems.filter((s) => !s.is_archived).filter((TASK_FILTERS[taskFilter] || TASK_FILTERS.all).test);
    if (taskSort === 'old') a = a.slice().reverse();
    if (taskLess) a = a.slice(0, 6);
    return a;
  })();
  const orderedItems = [
    ...visibleItems.filter((s) => s.is_pinned),
    ...visibleItems.filter((s) => !s.is_pinned),
  ];

  const renderSessionRow = (session) => {
    const isActive = session.id === currentSessionId;
    const { Icon, color } = getSessionIcon(session);
    const isRenaming = renamingId === session.id;

    return (
      <div key={session.id} className="relative group/row" onMouseEnter={(e) => __hpEnter(e, session, setHoverPrev, () => { setHoverPrev(null); if (onSessionClick) onSessionClick(session.id); if (window.innerWidth < 768) setSidebarOpen(false); })} onMouseLeave={() => __hpLeave(setHoverPrev)}>
        {(busyId && (busyId === session.id || (busyId === '__current' && isActive))) ? <span className="group-hover/row:hidden" style={{ position: 'absolute', right: 12, top: '50%', marginTop: -8, zIndex: 2, pointerEvents: 'none', display: 'flex', alignItems: 'center', gap: 3 }}><style>{'@keyframes stoicHgFlip{0%,84%{transform:rotate(0deg)}96%,100%{transform:rotate(180deg)}}@keyframes stoicHgTop{0%{transform:scaleY(1)}84%,100%{transform:scaleY(0.04)}}@keyframes stoicHgBot{0%{transform:scaleY(0.04)}84%,100%{transform:scaleY(1)}}@keyframes stoicHgFall{0%,3%{opacity:0}8%,80%{opacity:1}86%,100%{opacity:0}}@keyframes stoicHgDash{to{stroke-dashoffset:-3}}@keyframes stoicHgGr{0%{transform:translateY(0);opacity:0}15%{opacity:1}100%{transform:translateY(7px);opacity:0}}.stHgClock{display:block;animation:stoicHgFlip 4.6s cubic-bezier(.6,0,.3,1) infinite}.stHgT,.stHgB{transform-box:fill-box;transform-origin:50% 100%}.stHgT{animation:stoicHgTop 4.6s linear infinite}.stHgB{animation:stoicHgBot 4.6s linear infinite}.stHgF{stroke-dasharray:1.6 1.4;animation:stoicHgFall 4.6s linear infinite,stoicHgDash .45s linear infinite}.stHgGr{animation:stoicHgGr .55s linear infinite}div:hover > .stHgSlot{right:44px!important;transition:right .15s ease}'}</style><svg className="stHgClock" width="24" height="24" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="stHgG4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FBF1D6" /><stop offset="1" stopColor="#E2BF7A" /></linearGradient><clipPath id="stHgClip4"><path d="M6.5 3.4H17.5V5C17.5 8.6 14 10.6 12.7 12C14 13.4 17.5 15.4 17.5 19V20.6H6.5V19C6.5 15.4 10 13.4 11.3 12C10 10.6 6.5 8.6 6.5 5Z" /></clipPath></defs><path d="M6.5 3.4H17.5V5C17.5 8.6 14 10.6 12.7 12C14 13.4 17.5 15.4 17.5 19V20.6H6.5V19C6.5 15.4 10 13.4 11.3 12C10 10.6 6.5 8.6 6.5 5Z" fill="rgba(170,178,200,0.14)" /><g clipPath="url(#stHgClip4)"><rect className="stHgT" x="5" y="3" width="14" height="9.2" fill="url(#stHgG4)" /><path className="stHgB" d="M5 21H19V19.8C16.8 19.3 14.4 16.4 12 15C9.6 16.4 7.2 19.3 5 19.8Z" fill="url(#stHgG4)" /></g><path className="stHgF" d="M12 11.6V17.4" stroke="#F3DDA6" strokeWidth="0.8" strokeLinecap="round" /><circle className="stHgGr" cx="12" cy="12.4" r="0.55" fill="#F6E6BC" /><circle className="stHgGr" cx="12" cy="12.4" r="0.5" fill="#F6E6BC" style={{ animationDelay: '0.18s' }} /><circle className="stHgGr" cx="12" cy="12.4" r="0.45" fill="#F6E6BC" style={{ animationDelay: '0.36s' }} /><path d="M5.2 2.7H18.8M5.2 21.3H18.8" stroke="#A9AFBF" strokeWidth="1.5" strokeLinecap="round" /><path d="M6.5 3.4V5C6.5 8.6 10 10.6 11.3 12C10 13.4 6.5 15.4 6.5 19V20.6M17.5 3.4V5C17.5 8.6 14 10.6 12.7 12C14 13.4 17.5 15.4 17.5 19V20.6" stroke="#A9AFBF" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" /></svg></span> : null}
        <button
          onClick={() => {
            if (isRenaming) return;
            if (onSessionClick) onSessionClick(session.id);
            if (window.innerWidth < 768) setSidebarOpen(false);
          }}
          className={`relative w-full flex items-center gap-2 text-left px-2.5 py-[7px] rounded-lg overflow-hidden text-[13.5px] transition-colors ${
            isActive ? 'bg-white/[0.06] text-white' : 'text-gray-300 hover:bg-white/[0.05] hover:text-white'
          }`}
          title=""
        >
          {isActive && !isRenaming ? <span style={{ position: 'absolute', left: 0, top: 8, bottom: 8, width: 3, borderRadius: 3, background: color }} /> : null}{session.is_pinned && !isRenaming ? <span className="flex-shrink-0 flex items-center" style={{ width: 18, height: 18 }}><StoicFace mood="smile" size={18} look={false} /></span> : <Icon size={15} style={{ color }} className={'flex-shrink-0' + ((busyId && (busyId === session.id || (busyId === '__current' && isActive))) ? '' : '')} />}
          {isRenaming ? (
            <input
              autoFocus
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              onClick={(e) => e.stopPropagation()}
              onBlur={() => commitRename(session.id)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename(session.id);
                if (e.key === 'Escape') setRenamingId(null);
              }}
              className="flex-1 bg-transparent border-b border-white/40 outline-none text-white min-w-0"
            />
          ) : (
            <><span className="flex-1 min-w-0 truncate group-hover/row:pr-8">{session.title || 'Untitled'}</span>{(() => { try { return localStorage.getItem('stoic_builds_' + session.id) ? <span className="flex-shrink-0 text-[10px] text-gray-500 group-hover/row:hidden">built</span> : null } catch (e) { return null } })()}</>
          )}
          {!isRenaming && !(busyId && (busyId === session.id || (busyId === '__current' && isActive))) && (session.updatedAt || session.updated_at) ? <span className="flex-shrink-0 text-[11px] text-gray-500 group-hover/row:hidden">{__ago(session.updatedAt || session.updated_at)}</span> : null}{session.is_pinned && !isRenaming && (
            <Star size={11} className="flex-shrink-0 text-gray-500 group-hover/row:hidden" />
          )}
          {session.is_favorite && !isRenaming && (
            <Star size={12} className="flex-shrink-0 text-gray-300 group-hover/row:hidden" fill="currentColor" />
          )}
        </button>

        {!isRenaming && (
          <button
            onClick={(e) => { e.stopPropagation(); setOpenMenuFor(session.id); }}
            className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-white/[0.08] text-gray-400 hover:text-white opacity-0 group-hover/row:opacity-100 transition-opacity"
            title="More options"
          >
            <MoreHorizontal size={14} />
          </button>
        )}

        {hoverPrev && hoverPrev.id === session.id && openMenuFor !== session.id && <__HoverCard p={hoverPrev} />}
        {openMenuFor === session.id && (
          <ConversationMenu
            session={session}
            projects={projects}
            onClose={() => setOpenMenuFor(null)}
            onShare={handleShare}
            onRename={handleRename}
            onOpenNewTab={handleOpenNewTab}
            onTogglePin={handleTogglePin}
            onToggleFavorite={handleToggleFavorite}
            onMoveToProject={handleMoveToProject}
            onCreateProject={handleCreateProject}
            onArchive={handleArchive}
            onDelete={handleDelete}
          />
        )}
      </div>
    );
  };

  return (
    <>
      <MobileBar open={sidebarOpen} setOpen={setSidebarOpen} onNewChat={onNewChat} />
      <aside
        className={`group fixed left-0 top-0 h-full bg-black flex flex-col text-white select-none z-40 overflow-hidden ${
          collapsed ? 'w-0' : 'w-64 stoic-sbw'
        }`}
      >
        <div
          className={`flex-shrink-0 pt-4 pb-3 flex items-center ${
            collapsed ? 'justify-center px-0' : 'justify-between px-3'
          }`}
        >
          <div
            className={`flex items-center gap-2.5 cursor-pointer overflow-hidden ${
              collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
            }`}
            onClick={(e) => { e.stopPropagation(); onNewChat(); }}
          >
            <StoicLogo size={34} className="flex-shrink-0" />
            <span className="text-[19px] font-semibold tracking-tight text-white whitespace-nowrap">Stoic</span>
          </div>

          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={handleOpenSearch}
              className={`p-1.5 rounded-md overflow-hidden ${
                collapsed ? 'w-0 opacity-0 p-0' : 'w-auto opacity-100'
              } ${searchOpen ? 'bg-white/[0.08] text-white' : 'text-gray-400 hover:bg-white/[0.06] hover:text-white'}`}
              title="Search chats"
              tabIndex={collapsed ? -1 : 0}
            >
              <Search size={16} className="flex-shrink-0" />
            </button>
            <button
              className="p-1.5 rounded-md hover:bg-white/[0.08] text-gray-300 hover:text-white transition-colors flex-shrink-0"
              onClick={() => {
                if (collapsed) { setSidebarOpen(true); }
                else { setSidebarOpen(false); setSearchOpen(false); }
              }}
              title={collapsed ? 'Open sidebar' : 'Collapse sidebar'}
            >
              <PanelLeft size={collapsed ? 20 : 16} />
            </button>
          </div>
        </div>

        <div className={`flex-shrink-0 border-t border-[#232323] ${collapsed ? 'mx-2' : 'mx-3'}`} />

        <div className={`flex-1 min-h-0 flex flex-col px-2 pt-2 ${collapsed ? 'overflow-y-auto' : 'overflow-hidden'}`}>
          <button
            onClick={onNewChat}
            className={`${rowClass(false, 'row-newchat')} w-full text-left mb-1`}
            title="New chat"
          >
            <SquarePen size={16} className="flex-shrink-0 icon-newchat" />
            <span className={labelClass}>New chat</span>
          </button>

          <nav className="space-y-0.5">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`${rowClass(isActive, `row-${item.id}`)} w-full text-left`}
                  title={item.label}
                >
                  {renderNavIcon(item)}
                  <span className={labelClass}>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className={`border-t border-[#232323] my-3 ${collapsed ? 'mx-1' : 'mx-0.5'}`} />

          {!collapsed && (
            <div className="group/hdr flex items-center justify-between px-2.5 py-0.5 mb-1 rounded-md hover:bg-white/[0.04] transition-colors">
              <button
                onClick={() => setTasksCollapsed((v) => !v)}
                className="flex items-center gap-1 text-[12px] text-gray-500 hover:text-gray-300 font-medium transition-colors"
              >
                Tasks
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${tasksCollapsed ? '-rotate-90' : ''}`}
                />
              </button>
              <TaskTools filter={taskFilter} setFilter={setTaskFilter} sort={taskSort} setSort={setTaskSort} less={taskLess} setLess={setTaskLess} onNew={onNewChat} />
            </div>
          )}

          {!collapsed && !tasksCollapsed && (
            <div className="space-y-0.5 pb-2 flex-1 min-h-0 overflow-y-auto stoic-hist">
              {(loadError && orderedItems.length === 0) ? (
                <p className="text-[12px] text-red-400/80 px-2.5 py-1">
                  Couldn't connect. Check your internet connection.
                </p>
              ) : orderedItems.length === 0 ? (
                <p className="text-[13px] text-gray-600 px-2.5 py-1">No chats yet</p>
              ) : (
                <>{/* PINNED-SECTION */}{visibleItems.some((s) => s.is_pinned) ? <><div className="px-2.5 pt-1 pb-1 text-[11.5px] text-gray-500">Pinned</div>{visibleItems.filter((s) => s.is_pinned).map(renderSessionRow)}<div className="mx-2.5 my-1.5 h-px bg-white/[0.06]" /></> : null}{visibleItems.filter((s) => !s.is_pinned).map(renderSessionRow)}</>
              )}
            </div>
          )}
        </div>

        <div className={`relative flex-shrink-0 py-3 flex items-center ${collapsed ? 'justify-center' : 'justify-between px-2.5'}`}>
          <button
            onClick={() => { if (isLoggedIn) { setMenuOpen((v) => !v); } else { setActiveTab('login'); } }}
            className={`flex items-center min-w-0 rounded-md p-1 -m-1 hover:bg-white/[0.05] transition-colors ${collapsed ? '' : 'gap-2.5'}`}
          >
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-white flex-shrink-0 keep-color st-signin-av" style={{ background: 'linear-gradient(135deg,#F6B73C 0%,#F08A24 100%)', fontWeight: 600, fontSize: 13 }}>{isLoggedIn ? String(storedUser?.name || storedUser?.email || 'U').trim().charAt(0).toUpperCase() : <User size={14} />}</div>
            <div className={`min-w-0 text-left ${labelClass}`}>
              <div className="text-[13px] text-white truncate leading-tight">{isLoggedIn ? (storedUser?.name || storedUser?.email || 'Account') : 'Sign in'}</div>
              <div className="text-[11.5px] text-gray-500 leading-tight">{isLoggedIn ? 'Free plan' : 'Not signed in'}</div>
            </div>
          </button>

          <div
            className={`flex items-center gap-0.5 flex-shrink-0 overflow-hidden ${
              collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100'
            }`}
          >
            <button
              onClick={handleDownload}
              className="p-1.5 rounded-md hover:bg-white/[0.06] transition-colors text-gray-400 hover:text-white"
              title="Download this chat"
              tabIndex={collapsed ? -1 : 0}
            >
              <Download size={15} />
            </button>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="p-1.5 rounded-md hover:bg-white/[0.06] transition-colors text-gray-400 hover:text-white"
              title="Account menu"
              tabIndex={collapsed ? -1 : 0}
            >
              <ChevronsUpDown size={14} />
            </button>
          </div>

          {menuOpen && (
            <div
              ref={menuRef}
              className={`absolute bottom-[calc(100%+4px)] ${collapsed ? 'left-2' : 'left-2.5 right-2.5'} bg-[#1a1a1a] border border-[#2a2a2a] rounded-lg shadow-xl py-1 z-50`}
            >
              <button
                onClick={() => { setMenuOpen(false); alert('Help & FAQ - coming soon!'); }}
                className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-gray-200 hover:bg-white/[0.06] hover:text-white transition-colors"
              >
                <CircleHelp size={14} /> Help & FAQ
              </button>
              <div className="border-t border-[#2a2a2a] my-1" />
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-2 px-3 py-2 text-[13px] text-red-400 hover:bg-white/[0.06] hover:text-red-300 transition-colors"
              >
                <LogOut size={14} /> Log out
              </button>
            </div>
          )}
        </div>

        <div
          className="absolute top-0 right-0 h-full w-px bg-[#232323] group-hover:bg-[#3a3a3a] transition-colors duration-150 pointer-events-none"
        />

        <SearchPanel
          open={searchOpen}
          onClose={() => setSearchOpen(false)}
          sessions={historyItems}
          onSelectSession={onSessionClick}
          onNewChat={onNewChat}
        />

        <style>{`
          /* BESIDE-TOP */ aside:has([data-hp-title]), aside:has(.cm-menu){z-index:1000 !important} .stoic-hist{scrollbar-width:thin;scrollbar-color:#3a3a3a transparent;margin-right:-4px;padding-right:4px}.stoic-hist::-webkit-scrollbar{width:6px}.stoic-hist::-webkit-scrollbar-button{display:none;width:0;height:0}.stoic-hist::-webkit-scrollbar-track{background:transparent}.stoic-hist::-webkit-scrollbar-thumb{background:#333;border-radius:3px}.stoic-hist::-webkit-scrollbar-thumb:hover{background:#4a4a4a}
          .row-newchat:hover .icon-newchat {
            animation: penWrite 0.5s ease-in-out;
            transform-origin: 15% 85%;
          }
          @keyframes penWrite {
            0%   { transform: rotate(0deg) translate(0,0); }
            25%  { transform: rotate(-14deg) translate(-1px,1px); }
            50%  { transform: rotate(10deg) translate(1px,-1px); }
            75%  { transform: rotate(-6deg) translate(-0.5px,0.5px); }
            100% { transform: rotate(0deg) translate(0,0); }
          }

          .row-search:hover .icon-search {
            animation: searchPeek 0.5s ease-in-out;
          }
          @keyframes searchPeek {
            0%, 100% { transform: rotate(0deg) scale(1); }
            30%      { transform: rotate(-12deg) scale(1.1); }
            60%      { transform: rotate(8deg) scale(1.05); }
          }

          .row-agent:hover .icon-agent {
            animation: agentBlink 0.7s ease-in-out;
            transform-origin: 50% 50%;
          }
          @keyframes agentBlink {
            0%, 100% { transform: scaleY(1); }
            35%      { transform: scaleY(1); }
            50%      { transform: scaleY(0.12); }
            65%      { transform: scaleY(1); }
          }

          .icon-plugins-a, .icon-plugins-b {
            transform: translate(0,0) rotate(0deg);
          }
          .row-plugins:hover .icon-plugins-a {
            animation: pluginsAttachA 0.55s cubic-bezier(.34,1.56,.64,1);
          }
          .row-plugins:hover .icon-plugins-b {
            animation: pluginsAttachB 0.55s cubic-bezier(.34,1.56,.64,1);
          }
          @keyframes pluginsAttachA {
            0%   { transform: translate(-6px,-5px) rotate(-25deg); }
            65%  { transform: translate(1px,1px) rotate(4deg); }
            100% { transform: translate(0,0) rotate(0deg); }
          }
          @keyframes pluginsAttachB {
            0%   { transform: translate(6px,5px) rotate(25deg); }
            65%  { transform: translate(-1px,-1px) rotate(-4deg); }
            100% { transform: translate(0,0) rotate(0deg); }
          }

          .row-scheduled:hover .icon-scheduled {
            animation: scheduleSpin 0.6s ease-in-out;
          }
          @keyframes scheduleSpin {
            0%   { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          .icon-library-1, .icon-library-2, .icon-library-3 {
            transform: translate(0,0) rotate(0deg);
          }
          .row-library:hover .icon-library-1 { animation: libraryFan1 0.6s ease-in-out; }
          .row-library:hover .icon-library-2 { animation: libraryFan2 0.6s ease-in-out; z-index: 1; }
          .row-library:hover .icon-library-3 { animation: libraryFan3 0.6s ease-in-out; }
          @keyframes libraryFan1 {
            0%, 100% { transform: translate(0,0) rotate(0deg); }
            45%       { transform: translate(-4.5px,1px) rotate(-18deg); }
          }
          @keyframes libraryFan2 {
            0%, 100% { transform: translate(0,0); }
            45%       { transform: translate(0,-1.5px); }
          }
          @keyframes libraryFan3 {
            0%, 100% { transform: translate(0,0) rotate(0deg); }
            45%       { transform: translate(4.5px,1px) rotate(18deg); }
          }

          .icon-projects-top { clip-path: inset(0 0 50% 0); transform: translate(0,0) rotate(0deg); }
          .icon-projects-bottom { clip-path: inset(50% 0 0 0); transform: translate(0,0) rotate(0deg); }
          .icon-projects-flash {
            position: absolute; left: 0; right: 0; top: 50%; height: 1px;
            background: rgba(255,255,255,0.9); opacity: 0; pointer-events: none;
          }
          .row-projects:hover .icon-projects-top { animation: projectCutTop 0.6s ease-in-out; }
          .row-projects:hover .icon-projects-bottom { animation: projectCutBottom 0.6s ease-in-out; }
          .row-projects:hover .icon-projects-flash { animation: cutFlash 0.6s ease-out; }
          @keyframes projectCutTop {
            0%   { clip-path: inset(0 0 50% 0); transform: translate(0,0) rotate(0deg); }
            38%  { clip-path: inset(0 0 50% 0); transform: translate(-4px,-5px) rotate(-9deg); }
            66%  { clip-path: inset(0 0 50% 0); transform: translate(-4px,-5px) rotate(-9deg); }
            100% { clip-path: inset(0 0 50% 0); transform: translate(0,0) rotate(0deg); }
          }
          @keyframes projectCutBottom {
            0%   { clip-path: inset(50% 0 0 0); transform: translate(0,0) rotate(0deg); }
            38%  { clip-path: inset(50% 0 0 0); transform: translate(4px,5px) rotate(9deg); }
            66%  { clip-path: inset(50% 0 0 0); transform: translate(4px,5px) rotate(9deg); }
            100% { clip-path: inset(50% 0 0 0); transform: translate(0,0) rotate(0deg); }
          }
          @keyframes cutFlash {
            0%   { transform: scaleX(0); opacity: 0; }
            12%  { transform: scaleX(1); opacity: 1; }
            28%  { transform: scaleX(1); opacity: 0; }
            100% { transform: scaleX(0); opacity: 0; }
          }

          .icon-artefacts-a, .icon-artefacts-b, .icon-artefacts-c, .icon-artefacts-d {
            opacity: 0;
          }
          .icon-artefacts-a { opacity: 1; }
          .row-artefacts:hover .icon-artefacts-a { animation: reelA 0.9s ease-in-out; }
          .row-artefacts:hover .icon-artefacts-b { animation: reelB 0.9s ease-in-out; }
          .row-artefacts:hover .icon-artefacts-c { animation: reelC 0.9s ease-in-out; }
          .row-artefacts:hover .icon-artefacts-d { animation: reelD 0.9s ease-in-out; }
          @keyframes reelA {
            0%   { opacity: 1; transform: rotateY(0deg) scale(1); }
            18%  { opacity: 1; transform: rotateY(0deg) scale(1); }
            26%  { opacity: 0; transform: rotateY(90deg) scale(0.7); }
            100% { opacity: 0; transform: rotateY(90deg) scale(0.7); }
          }
          @keyframes reelB {
            0%   { opacity: 0; transform: rotateY(-90deg) scale(0.7); }
            18%  { opacity: 0; transform: rotateY(-90deg) scale(0.7); }
            26%  { opacity: 1; transform: rotateY(0deg) scale(1); }
            44%  { opacity: 1; transform: rotateY(0deg) scale(1); }
            52%  { opacity: 0; transform: rotateY(90deg) scale(0.7); }
            100% { opacity: 0; transform: rotateY(90deg) scale(0.7); }
          }
          @keyframes reelC {
            0%   { opacity: 0; transform: rotateY(-90deg) scale(0.7); }
            44%  { opacity: 0; transform: rotateY(-90deg) scale(0.7); }
            52%  { opacity: 1; transform: rotateY(0deg) scale(1); }
            70%  { opacity: 1; transform: rotateY(0deg) scale(1); }
            78%  { opacity: 0; transform: rotateY(90deg) scale(0.7); }
            100% { opacity: 0; transform: rotateY(90deg) scale(0.7); }
          }
          @keyframes reelD {
            0%   { opacity: 0; transform: rotateY(-90deg) scale(0.7); }
            70%  { opacity: 0; transform: rotateY(-90deg) scale(0.7); }
            78%  { opacity: 1; transform: rotateY(0deg) scale(1); }
            100% { opacity: 1; transform: rotateY(0deg) scale(1); }
          }
        `}</style>
      </aside>
    </>
  );
}





function stoicBeside(el, width) {
  if (!el || el.__beside) return;
  el.__beside = true;
  const row = el.parentElement;
  const set = (k, v) => { if (el.style.getPropertyValue(k) !== v || el.style.getPropertyPriority(k) !== 'important') el.style.setProperty(k, v, 'important'); };
  const tick = () => {
    if (!el.isConnected) return;
    const r = row.getBoundingClientRect();
    set('position', 'fixed');
    set('width', width + 'px');
    set('min-width', '0px');
    set('max-width', width + 'px');
    set('height', 'auto');
    set('left', Math.round(r.right + 6) + 'px');
    set('top', Math.round(Math.max(8, Math.min(r.top, window.innerHeight - el.offsetHeight - 8))) + 'px');
    set('right', 'auto');
    set('bottom', 'auto');
    set('margin', '0px');
    set('transform', 'none');
    set('translate', 'none');
    requestAnimationFrame(tick);
  };
  tick();
}