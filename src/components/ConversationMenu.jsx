// ConversationMenu v3 (compact, Claude-style)
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pencil, Pin, PinOff, FolderInput, FolderPlus, Plus, Archive, ArchiveRestore, Trash2 } from "lucide-react";

export default function ConversationMenu({
  session,
  projects = [],
  onClose,
  onShare,
  onRename,
  onOpenNewTab,
  onTogglePin,
  onToggleFavorite,
  onMoveToProject,
  onCreateProject,
  onArchive,
  onDelete,
}) {
  const menuRef = useRef(null);
  const [pos, setPos] = useState(null);
  const [showProjects, setShowProjects] = useState(false);

  const isPinned = !!(session && (session.pinned || session.is_pinned));
  const isArchived = !!(session && (session.archived || session.is_archived));

  useLayoutEffect(() => {
    const el = menuRef.current;
    const row = el && el.parentElement;
    if (!el || !row) return;
    const r = row.getBoundingClientRect();
    const h = el.offsetHeight;
    const w = 184;
    let left = r.right - 8;
    if (left + w > window.innerWidth - 8) left = Math.max(8, window.innerWidth - w - 8);
    let top = r.bottom + 4;
    if (top + h > window.innerHeight - 8) top = Math.max(8, r.top - h - 4);
    setPos({ left, top });
  }, [showProjects, projects.length]);

  useEffect(() => {
    const down = (e) => { if (menuRef.current && !menuRef.current.contains(e.target)) onClose && onClose(); };
    document.addEventListener("mousedown", down);
    return () => document.removeEventListener("mousedown", down);
  }, [onClose]);

  const done = (fn) => { try { fn && fn(); } finally { onClose && onClose(); } };

  useEffect(() => {
    const key = (e) => {
      if (e.key === "Escape") { onClose && onClose(); return; }
      const tg = e.target;
      if (tg && (tg.tagName === "INPUT" || tg.tagName === "TEXTAREA" || tg.isContentEditable)) return;
      if (e.ctrlKey || e.metaKey || e.altKey || !session) return;
      const k = e.key.toLowerCase();
      if (k === "p") { e.preventDefault(); done(() => onTogglePin && onTogglePin(session.id, !isPinned)); }
      else if (k === "r") { e.preventDefault(); done(() => onRename && onRename(session.id)); }
      else if (k === "d") { e.preventDefault(); done(() => onDelete && onDelete(session.id)); }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  });

  if (!session) return null;

  const base = "flex items-center gap-3 w-full px-3 py-2 text-[14px] rounded-lg transition-colors text-left";
  const normal = base + " text-gray-200 hover:bg-white/[0.07] hover:text-white";
  const Row = ({ icon, label, onClick, cls }) => (
    <button
      onClick={(e) => { e.stopPropagation(); onClick && onClick(); }}
      className={cls || normal}
    >
      <span className="flex-shrink-0 flex items-center">{icon}</span>
      <span className="flex-1 truncate">{label}</span>
    </button>
  );

  return (
    <div
      ref={(el) => { menuRef.current = el; stoicBeside(el, 200); }}
      onClick={(e) => e.stopPropagation()}
      className="cm-menu z-[200] w-[184px] rounded-xl border border-white/[0.08] p-1.5 shadow-xl shadow-black/40"
      style={{
        position: "fixed",
        left: pos ? pos.left : -9999,
        top: pos ? pos.top : -9999,
        backgroundColor: "#262624",
        maxHeight: "calc(100vh - 16px)",
        overflowY: "auto",
      }}
    >
      <Row icon={isPinned ? <PinOff size={15} /> : <Pin size={15} />} label={isPinned ? "Unpin" : "Pin"}
        onClick={() => done(() => onTogglePin && onTogglePin(session.id, !isPinned))} />
      <Row icon={<Plus size={15} />} label="Add to project"
        onClick={() => setShowProjects((v) => !v)} />
      {showProjects ? (
        <div className="ml-4 mb-1 border-l border-white/[0.08] pl-1">
          {projects.map((pr) => (
            <button
              key={pr.id}
              onClick={(e) => { e.stopPropagation(); done(() => onMoveToProject && onMoveToProject(session.id, pr.id)); }}
              className={"flex items-center gap-2.5 w-full px-2.5 py-[7px] text-[13px] rounded-lg text-left transition-colors " +
                (session.projectId === pr.id ? "text-[#7C83DB]" : "text-gray-300 hover:bg-white/[0.07] hover:text-white")}
            >
              <FolderInput size={14} className="flex-shrink-0" />
              <span className="truncate">{pr.name}</span>
            </button>
          ))}
          <button
            onClick={(e) => { e.stopPropagation(); done(() => onCreateProject && onCreateProject()); }}
            className="flex items-center gap-2.5 w-full px-2.5 py-[7px] text-[13px] rounded-lg text-left text-gray-300 hover:bg-white/[0.07] hover:text-white transition-colors"
          >
            <FolderPlus size={14} className="flex-shrink-0" />
            <span>New project{"\u2026"}</span>
          </button>
        </div>
      ) : null}
      <Row icon={<Pencil size={15} />} label="Rename"
        onClick={() => done(() => onRename && onRename(session.id))} />
      <Row icon={isArchived ? <ArchiveRestore size={15} /> : <Archive size={15} />} label={isArchived ? "Unarchive" : "Archive"}
        onClick={() => done(() => onArchive && onArchive(session.id, !isArchived))} />
      <Row icon={<Trash2 size={15} />} label="Delete"
        cls={base + " text-[#e06c75] hover:bg-red-500/10"}
        onClick={() => done(() => onDelete && onDelete(session.id))} />
    </div>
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