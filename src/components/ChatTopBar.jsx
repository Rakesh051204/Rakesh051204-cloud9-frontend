import { openMenu } from './GeminiMenu'
import { topItems, downloadPdf, exportDoc } from './exportTools'
const chatWrap = () => { const w = document.createElement('div'); document.querySelectorAll('[data-role="assistant"]').forEach((n) => { const a = n.querySelector('.answer-smooth, .answer-content') || n; w.appendChild(a.cloneNode(true)); w.appendChild(document.createElement('hr')); }); return w; };
import IncognitoHatIcon from './IncognitoHat.jsx';
import React, { useState, useRef, useEffect } from 'react';
import StoicSkull from './StoicSkull';

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 2l1.5 5.5L19 9l-4 3 1 6-4-3-4 3 1-6-4-3 5.5-1.5L12 2z" />
    </svg>
  );
}

function PencilIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 20h4l10-10-4-4L4 16v4z" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}

function FolderIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 7a2 2 0 012-2h4l2 2h8a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M3 6h18M8 6V4a1 1 0 011-1h6a1 1 0 011 1v2m2 0v14a2 2 0 01-2 2H8a2 2 0 01-2-2V6h12z" />
    </svg>
  );
}

function ChevronRight() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M9 6l6 6-6 6" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function MoreIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <circle cx="5" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="19" cy="12" r="1.8" />
    </svg>
  );
}

function ShareIconIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M12 15V4" /><path d="M8 8l4-4 4 4" /><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" />
    </svg>
  );
}

const ShareIcon = ShareIconIcon;

function ChatDropdown({ onPin, onMove, onDelete, onClose, projects = [] }) {
  const [showProjects, setShowProjects] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClick(e) {
      if (ref.current && !ref.current.contains(e.target)) onClose();
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [onClose]);

  return (
    <div ref={ref} className="chat-dropdown">
      <button className="dropdown-item" onClick={() => { onPin(); onClose(); }}>
        <PinIcon /> <span>Pin</span>
      </button>

      <div
        className="dropdown-item dropdown-item--nested"
        onMouseEnter={() => setShowProjects(true)}
        onMouseLeave={() => setShowProjects(false)}
      >
        <FolderIcon /> <span>Move to Project</span>
        <span className="spacer" />
        <ChevronRight />

        {showProjects && (
          <div className="dropdown-submenu">
            {projects.length === 0 && (
              <div className="submenu-empty">No projects yet</div>
            )}
            {projects.map((p) => (
              <button
                key={p.id}
                className="submenu-item"
                onClick={() => { onMove(p.id); onClose(); }}
              >
                {p.name}
              </button>
            ))}
          </div>
        )}
      </div>

      <button className="dropdown-item dropdown-item--danger" onClick={() => { onDelete(); onClose(); }}>
        <TrashIcon /> <span>Delete Chat</span>
      </button>

      <style>{`
        .chat-dropdown {
          position: absolute;
          top: calc(100% + 6px);
          right: 0;
          min-width: 190px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 6px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.5);
          z-index: 40;
        }
        .dropdown-item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 8px 10px;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: #E5E5E5;
          font-size: 13.5px;
          text-align: left;
          cursor: pointer;
          position: relative;
        }
        .dropdown-item:hover { background: rgba(255,255,255,0.06); }
        .dropdown-item--danger { color: #E5776B; }
        .dropdown-item--danger:hover { background: rgba(229,119,107,0.10); }
        .spacer { flex: 1; }
        .dropdown-submenu {
          position: absolute;
          top: -6px;
          right: calc(100% + 6px);
          min-width: 160px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.08);
          border-radius: 10px;
          padding: 6px;
          box-shadow: 0 8px 24px rgba(0,0,0,0.5);
        }
        .submenu-item {
          display: block;
          width: 100%;
          padding: 8px 10px;
          background: transparent;
          border: none;
          border-radius: 6px;
          color: #E5E5E5;
          font-size: 13.5px;
          text-align: left;
          cursor: pointer;
        }
        .submenu-item:hover { background: rgba(255,255,255,0.06); }
        .submenu-empty {
          padding: 8px 10px;
          font-size: 12.5px;
          color: #6B6B6B;
        }
      `}</style>
    </div>
  );
}

function TitleMenu({ title, onPin, onRename, onShare, onMoveToProject, onDelete, onCreateProject, projects = [] }) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [showProjects, setShowProjects] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);
  const [q, setQ] = useState('');
  const wrapRef = useRef(null);
  const inputRef = useRef(null);
  const doneRef = useRef(true);

  const close = () => { setOpen(false); setShowProjects(false); setConfirmDel(false); };
  const startRename = () => { doneRef.current = false; setDraft(title); setEditing(true); close(); };
  const commitRename = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    const t = draft.trim();
    setEditing(false);
    if (t && t !== title && onRename) onRename(t);
  };
  const askDelete = () => {
    
    close();
    if (onDelete) onDelete();
  };

  useEffect(() => {
    if (editing && inputRef.current) { inputRef.current.focus(); inputRef.current.select(); }
  }, [editing]);

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (wrapRef.current && !wrapRef.current.contains(e.target)) close(); };
    const onKey = (e) => {
      if (e.key === 'Escape') { close(); return; }
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target && e.target.tagName === 'INPUT') return;
      const k = String(e.key || '').toLowerCase();
      if (k === 'p') { e.preventDefault(); close(); if (onPin) onPin(); }
      else if (k === 'r') { e.preventDefault(); startRename(); }
      else if (k === 'd') { e.preventDefault(); askDelete(); }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  });

  return (
    <div className="tm-wrap" ref={wrapRef}>
      {editing ? (
        <input
          ref={inputRef}
          className="tm-input"
          value={draft}
          maxLength={80}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); commitRename(); }
            else if (e.key === 'Escape') { doneRef.current = true; setEditing(false); }
          }}
          onBlur={commitRename}
        />
      ) : (
        <button
          className={'title-btn' + (open ? ' title-btn--open' : '')}
          title={title}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="title-text">{title}</span>
          <ChevronDown />
        </button>
      )}

      {open && (
        <div className="tm-menu" role="menu">
          <button className="tm-item" onClick={() => { close(); if (onPin) onPin(); }}>
            <PinIcon /><span>Pin</span><span className="tm-key">P</span>
          </button>
          <button className="tm-item" onClick={startRename}>
            <PencilIcon /><span>Rename</span><span className="tm-key">R</span>
          </button>
          <div
            className="tm-item tm-nested"
            onMouseEnter={() => setShowProjects(true)}
            onMouseLeave={() => setShowProjects(false)}
            onClick={() => setShowProjects((v) => !v)}
          >
            <FolderIcon /><span>Add to project</span><span className="tm-key"><ChevronRight /></span>
            {showProjects && (
              <div className="tm-sub" onClick={(e) => e.stopPropagation()}>
                <input className="tm-search" placeholder="Search or create a project" value={q} onChange={(e) => setQ(e.target.value)} />
                <button className="tm-item" onClick={() => { const n = window.prompt('Project name', q); if (n && n.trim()) { close(); if (onCreateProject) onCreateProject(n.trim()); } }}><span>+</span><span>New project</span></button>
                <div className="tm-sep" />
                {projects.length === 0 && <div className="tm-empty">No projects yet</div>}
                {projects.filter((p) => String(p.name || "").toLowerCase().includes(q.toLowerCase())).map((p) => (<button key={p.id} className="tm-item"
                    onClick={() => { close(); if (onMoveToProject) onMoveToProject(p.id); }}
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <button className="tm-item" onClick={() => { close(); if (onShare) onShare(); }}>
            <ShareIcon /><span>Share chat</span>
          </button>
          <div className="tm-sep" />
          <button className="tm-item tm-danger" onClick={askDelete}>
            <TrashIcon /><span>{confirmDel ? 'Click again to delete' : 'Delete'}</span><span className="tm-key">D</span>
          </button>
        </div>
      )}

      <style>{`
        .tm-wrap { position: relative; min-width: 0; }
        .title-btn--open { background: rgba(255,255,255,0.06); }
        .tm-input {
          width: 280px;
          max-width: 100%;
          padding: 6px 10px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.22);
          border-radius: 8px;
          color: #F2F2F0;
          font-size: 14px;
          font-weight: 500;
          outline: none;
        }
        .tm-input:focus { border-color: #7C83DB; }
        .tm-menu {
          position: absolute;
          top: calc(100% + 6px);
          left: 0;
          min-width: 230px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 12px;
          padding: 6px;
          box-shadow: 0 12px 32px rgba(0,0,0,0.55);
          z-index: 50;
        }
        .tm-item {
          display: flex;
          align-items: center;
          gap: 10px;
          width: 100%;
          padding: 8px 10px;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #E5E5E5;
          font-size: 13.5px;
          text-align: left;
          cursor: pointer;
          position: relative;
        }
        .tm-item:hover { background: rgba(255,255,255,0.06); }
        .tm-key { margin-left: auto; color: #6B6B6B; font-size: 12px; display: flex; align-items: center; }
        .tm-sep { height: 1px; background: rgba(255,255,255,0.08); margin: 6px 4px; }
        .tm-danger { color: #E5776B; }
        .tm-danger:hover { background: rgba(229,119,107,0.10); }
        .tm-sub {
          position: absolute;
          top: -6px;
          left: calc(100% + 6px);
          min-width: 170px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 12px;
          padding: 6px;
          box-shadow: 0 12px 32px rgba(0,0,0,0.55);
        }
        .tm-empty { padding: 8px 10px; font-size: 12.5px; color: #6B6B6B; }
        .tm-search { width: 100%; box-sizing: border-box; padding: 8px 10px; margin-bottom: 4px; background: transparent; border: none; border-bottom: 1px solid rgba(255,255,255,0.08); color: #E5E5E5; font-size: 13.5px; outline: none; }
        .tm-sub { min-width: 230px; }
        .top-bar-left .title-btn { padding: 6px 4px 6px 8px; }
        .top-bar-left .title-btn svg { box-sizing: content-box; padding: 5px; border-radius: 7px; background: rgba(255,255,255,0.06); }
        .top-bar-left .title-btn:hover { background: transparent; }
        .top-bar-left .title-btn:hover svg { background: rgba(255,255,255,0.12); }
      `}</style>
    </div>
  );
}

function shortTitle(raw) {
  let s = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!s) return '';
  const base = s;
  s = s.replace(/[?!.]+$/, '').replace(/^(who|what|when|where|why|how)\s+(is|are|was|were|do|does|did|to|can|should)\s+(the\s+|a\s+|an\s+)?/i, '');
  const out = s.split(' ').slice(0, 5).join(' ');
  if (!out) return base.slice(0, 40);
  return out.charAt(0).toUpperCase() + out.slice(1);
}
function IncognitoBoxMarker({ onExit }) {
  useEffect(() => {
    const apply = () => {
      document.querySelectorAll('textarea, [contenteditable="true"]').forEach((ta) => {
        let e = ta.parentElement;
        for (let i = 0; i < 7 && e && e !== document.body; i++, e = e.parentElement) {
          const c = getComputedStyle(e);
          if (parseFloat(c.borderTopWidth) > 0 && c.borderTopStyle !== 'none' && e.offsetWidth > 300) { e.setAttribute('data-incog-box', '1'); break; }
        }
      });
    };
    apply();
    const mo = new MutationObserver(apply);
    mo.observe(document.body, { childList: true, subtree: true });
    const strip = document.createElement('div');
        strip.style.cssText = 'position:fixed;z-index:25;display:none;align-items:center;justify-content:space-between;padding:0 18px;box-sizing:border-box;height:38px;border-radius:18px 18px 0 0;background:#1c1c1b;color:#a3a3a0;font:400 13px/1 system-ui,Segoe UI,sans-serif';
        const sl = document.createElement('span'); sl.textContent = 'You\u2019re incognito.';
        const sr = document.createElement('button'); sr.type = 'button'; sr.textContent = 'Exit incognito';
        sr.style.cssText = 'border:0;background:transparent;color:#e8e8e6;font:inherit;cursor:pointer;padding:6px 0';
        sr.onclick = () => { if (onExit) onExit(); };
        strip.appendChild(sl); strip.appendChild(sr); document.body.appendChild(strip);
        const place = () => {
          const b = document.querySelector('[data-incog-box]');
          if (!b || !window.__stoicInChat) { strip.style.display = 'none'; return; }
          const q = b.getBoundingClientRect();
          strip.style.display = 'flex'; strip.style.left = (q.left - 8) + 'px'; strip.style.top = (q.top - 38) + 'px'; strip.style.width = (q.width + 16) + 'px';
        };
        const ti = setInterval(place, 100); place();
        return () => { clearInterval(ti); strip.remove(); mo.disconnect(); document.querySelectorAll('[data-incog-box]').forEach((x) => x.removeAttribute('data-incog-box')); };
  }, []);
  return null;
}

function IncognitoTakeover({ onExit }) {
  const inv = (() => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } })();
  const bar = inv ? '#ffffff' : '#0b0b0b';
  const txt = inv ? '#000000' : '#f2f2f0';
  useEffect(() => {
    document.body.classList.add('stoic-incognito');
    return () => { document.body.classList.remove('stoic-incognito'); };
  }, []);
  return (
    <div className="incog-bar" style={{ background: bar, color: txt }}>
      <div className="incog-left">
        <IncognitoHatIcon size={18} filled />
        <span>Incognito chat</span>
      </div>
      <button className="incog-x" onClick={onExit} aria-label="Exit incognito" title="Exit incognito" style={{ color: txt }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
      </button>
      <IncognitoBoxMarker onExit={onExit} /><div className="incog-frame" style={{ borderColor: bar }} />
      <style>{`
        body.stoic-incognito .stoic-hist > * { display: none !important; } body.stoic-incognito .stoic-hist::before { content: "No recent sessions"; display: block; font-size: 13px; color: #8A8A86; padding: 4px 10px; }
        /* sidebar stays visible in incognito */
        .incog-bar { display: flex; align-items: center; justify-content: space-between; padding: 9px 14px; position: relative; z-index: 30; }
        .incog-left { display: flex; align-items: center; gap: 8px; font-size: 14px; font-weight: 500; }
        .incog-x { width: 32px; height: 32px; border-radius: 8px; border: 0; background: transparent; display: flex; align-items: center; justify-content: center; cursor: pointer; }
        .incog-x:hover { background: rgba(128,128,128,0.28); }
        .incog-frame { position: fixed; left: 0; right: 0; bottom: 0; top: 0; border: 6px solid; border-top: 0; pointer-events: none; z-index: 60; }
        body.stoic-incognito [data-incog-box] { border-color: transparent !important; outline: none !important; box-shadow: none !important; } .incog-frame { display: none !important; } .incog-bar { display: none !important; } .incognito-banner { display: none !important; }
      `}</style>
    </div>
  );
}
export default function ChatTopBar({
  title: rawTitle = '', titleIsAi = false,
  incognito = false,
  onToggleIncognito,
  planLabel = 'Free plan',
  onShare,
  onPin,
  onRename,
  onMoveToProject,
  onDelete,
  onUpgrade,
  onCreateProject,
  projects = [],
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  useEffect(() => { setCustomTitle(''); }, [rawTitle]);
  const [barEl, setBarEl] = useState(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    if (!barEl || typeof ResizeObserver === 'undefined') return;
    const upd = () => setCompact(barEl.offsetWidth < 760);
    const ro = new ResizeObserver(upd);
    ro.observe(barEl); upd();
    return () => ro.disconnect();
  }, [barEl, incognito]);
  const title = customTitle || (titleIsAi ? rawTitle : shortTitle(rawTitle));
  /* incognito keeps the normal top bar */

  return (
    <div className="chat-top-bar" ref={setBarEl} data-compact={compact ? "1" : "0"}>{incognito && <IncognitoTakeover onExit={onToggleIncognito} />}
      <div className="top-bar-left" data-slot="1" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {title && (
          <TitleMenu
            title={title}
            onPin={onPin}
            onCreateProject={onCreateProject} onRename={(nt) => { setCustomTitle(nt); if (onRename) onRename(nt); }}
            onShare={onShare}
            onMoveToProject={onMoveToProject}
            onDelete={onDelete}
            projects={projects}
          />
        )}
      </div>

      <div className="top-bar-center">
        <div className="plan-pill">
          <button className="icon-btn" title="Dismiss" aria-label="Dismiss" style={{ order: 99, width: 20, height: 20, marginLeft: 2 }} onClick={(e) => { const p = e.currentTarget.closest('.plan-pill'); if (p) p.style.display = 'none'; }}>&times;</button>
          <span className="plan-label">{planLabel}</span>
          <span className="pill-dot">&middot;</span>
          <button ref={stoicBlueText} className="upgrade-link" onClick={onUpgrade}>
            Upgrade
          </button>
        </div>
      </div>

      {title && (<button className="icon-btn" title="Share" aria-label="Share" onClick={onShare} style={{ position: 'absolute', right: 56, top: '50%', transform: 'translateY(-50%)', width: 'auto', height: 32, padding: '0 12px', gap: 6, fontSize: 13, border: '1px solid rgba(255,255,255,0.14)' }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V4" /><path d="M8 8l4-4 4 4" /><path d="M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" /></svg>Share</button>)}
      {title && (<button className="icon-btn" title="Toggle side panel" aria-label="Toggle side panel" style={{ position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)' }} onClick={() => window.dispatchEvent(new CustomEvent('stoic:toggle-canvas'))}><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M15 4v16" /></svg></button>)}
      <div className="top-bar-right" style={title ? { display: "none" } : undefined}>
        <button className="text-btn" onClick={onShare} aria-label="Share" title="Share" style={{ width: 'auto', padding: '0 12px', gap: 6, fontSize: 13 }}><ShareIcon />Share
        </button>

        <div className="menu-wrap">
          <button className="icon-btn" onClick={(e) => openMenu(e.currentTarget, topItems({ onShare: onShare, onPin: onPin, onRename: onRename ? () => { const nt = window.prompt('Rename chat', title || ''); if (nt && nt.trim()) { setCustomTitle(nt.trim()); onRename(nt.trim()); } } : undefined, onPdf: () => downloadPdf(chatWrap(), title || 'Stoic chat'), onDocs: () => exportDoc(chatWrap(), title || 'Stoic chat'), onDelete: onDelete }), { align: 'right' })}>
            <MoreIcon />
          </button>
          {menuOpen && (
            <ChatDropdown
              onPin={onPin}
              onMove={onMoveToProject}
              onDelete={onDelete}
              onClose={() => setMenuOpen(false)}
              projects={projects}
            />
          )}
        </div>

        <button
          className={`icon-btn incognito-toggle ${incognito ? 'incognito-toggle--active' : ''}`}
          onClick={onToggleIncognito}
          aria-label="Private mode"
          title={incognito ? "Exit incognito" : "Private mode - this chat won't be saved or used to train models"}
        >
          <IncognitoHatIcon size={22} />
        </button>
      </div>

      {incognito && (
        <div className="incognito-banner">
          <StoicSkull as="span" size={26} active />
          <span>This chat won't appear in your history and won't be used to train models.</span>
        </div>
      )}

      <style>{`
        .chat-top-bar { border-bottom: 1px solid #232326 !important; }
        .chat-top-bar {
          position: relative;
          flex-shrink: 0;
          display: grid;
          grid-template-columns: 1fr auto 1fr;
          align-items: center;
          padding: 10px 24px 10px 16px;
          background: #000000;
          z-index: 10;
        }
        .top-bar-left { justify-self: start; min-width: 0; max-width: 100%; } .tm-wrap { max-width: 100%; } .chat-top-bar { column-gap: 14px; }
        .title-btn {
          display: flex;
          align-items: center;
          gap: 5px;
          max-width: min(320px, 100%); min-width: 0;
          padding: 6px 8px;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #F2F2F0;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
        }
        .title-btn:hover { background: rgba(255,255,255,0.06); }
        .title-text {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
        .title-btn svg { color: #8A8A85; flex-shrink: 0; }
        .top-bar-center { justify-self: center; }
        .chat-top-bar[data-compact="1"] .top-bar-center { display: none; }
        .chat-top-bar[data-compact="1"] .top-bar-left { padding-right: 100px; }
        .chat-top-bar[data-compact="1"] .title-btn { max-width: 100%; }
        .chat-top-bar[data-compact="1"] button[title="Share"] { font-size: 0 !important; width: 32px !important; padding: 0 !important; gap: 0 !important; }
        .top-bar-right {
          justify-self: end;
          display: flex;
          align-items: center;
          gap: 14px;
        }
        .plan-pill { white-space: nowrap; flex-shrink: 0;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          background: #111111;
          border: 1px solid rgba(255,255,255,0.10);
          border-radius: 999px;
          font-size: 13px;
        }
        .plan-label { color: #9A9A9A; }
        .pill-dot { color: #555555; }
        .upgrade-link {
          background: none;
          border: none;
          padding: 0;
          color: #FFFFFF;
          font-size: 13px;
          font-weight: 600;
          text-decoration: underline;
          text-decoration-color: rgba(255,255,255,0.4);
          cursor: pointer;
        }
        .upgrade-link:hover { color: #CCCCCC; }
        .icon-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          background: transparent;
          border: none;
          border-radius: 8px;
          color: #A0A0A0;
          cursor: pointer;
        }
        .icon-btn:hover { background: rgba(255,255,255,0.06); color: #FFFFFF; }

        .incognito-toggle {
          width: 40px;
          height: 40px;
        }
        .incognito-toggle--active {
          background: #1a1a1a;
          color: #FFFFFF;
        }
        .text-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          padding: 0;
          background: transparent;
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 8px;
          color: #E5E5E5;
          cursor: pointer;
        }
        .text-btn:hover { background: rgba(255,255,255,0.06); }
        .menu-wrap { position: relative; }

        .incognito-banner {
          grid-column: 1 / -1;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 8px 16px;
          background: #0A0A0A;
          color: #B5B5B5;
          font-size: 12.5px;
        }
      `}</style>
    </div>
  );
}
function stoicBlueText(el) {
  if (!el) return;
  let flip = '';
  for (let p = el.parentElement; p; p = p.parentElement) {
    const x = getComputedStyle(p).filter;
    if (x && x.includes('invert')) { flip = x; break; }
  }
  el.style.setProperty('filter', flip || 'none', 'important');
  el.style.setProperty('color', '#2F66C8', 'important');
  el.style.setProperty('text-decoration-color', '#2F66C8', 'important');
}