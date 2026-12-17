import React, { useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';

const isInv = () => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } };
const rgb = (r, g, b, a = 1) => { const f = isInv(); return 'rgba(' + (f ? 255 - r : r) + ',' + (f ? 255 - g : g) + ',' + (f ? 255 - b : b) + ',' + a + ')'; };
const FONT = '"DM Sans", Inter, system-ui, sans-serif';

const ICONS = {
  share: '<path d="M4 12v7a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-7"/><path d="M16 6l-4-4-4 4"/><path d="M12 2v13"/>',
  pin: '<path d="M12 17v5"/><path d="M9 3h6l-1 7 3 3v2H7v-2l3-3z"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h6"/>',
  trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>',
  branch: '<circle cx="6" cy="6" r="2"/><circle cx="6" cy="18" r="2"/><circle cx="18" cy="12" r="2"/><path d="M6 8v8"/><path d="M8 12h8"/>',
  listen: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
  flag: '<path d="M5 22V4"/><path d="M5 4h12l-2 4 2 4H5"/>',
  link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
  steps: '<circle cx="6" cy="5" r="2"/><circle cx="18" cy="19" r="2"/><path d="M6 7v3a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4"/>',
  sheet: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>'
};

let host = null;
let root = null;
let cleanup = null;
let lastAnchor = null;

export function closeMenu() {
  if (cleanup) { cleanup(); cleanup = null; }
  if (root) { try { root.unmount(); } catch (e) {} root = null; }
  if (host) { host.remove(); host = null; }
}

function Menu({ rect, items, align, width, side }) {
  const ref = useRef(null);
  const [pos, setPos] = useState({ left: -9999, top: -9999 });
  const [hover, setHover] = useState(-1);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const h = el.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let left = align === 'right' ? rect.right - width : rect.left;
    left = Math.max(8, Math.min(left, vw - width - 8));
    let top = rect.bottom + 8; if (side === 'right' && rect.right + 8 + width <= vw - 8) { left = rect.right + 8; top = rect.top; }
    if (top + h > vh - 8) top = Math.max(8, rect.top - h - 8);
    setPos({ left, top });
  }, []);
  return (
    <div ref={ref} role="menu" style={{ position: 'fixed', left: pos.left, top: pos.top, width, zIndex: 2147483600, background: rgb(255, 255, 255), color: rgb(20, 20, 20), borderRadius: 22, padding: 8, boxShadow: '0 6px 28px ' + rgb(0, 0, 0, 0.2), border: '1px solid ' + rgb(0, 0, 0, 0.1), fontFamily: FONT }}>
      {items.map((it, i) => it.divider ? (
        <div key={i} style={{ height: 1, margin: '6px 10px', background: rgb(0, 0, 0, 0.08) }} />
      ) : (
        <div key={i} role="menuitem" onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(-1)} onClick={(e) => { e.stopPropagation(); closeMenu(); if (it.onClick) it.onClick(); }} style={{ display: 'flex', alignItems: 'center', gap: 14, height: 44, padding: '0 14px', borderRadius: 14, cursor: 'pointer', fontSize: 14.5, background: hover === i ? rgb(0, 0, 0, 0.07) : 'transparent', color: it.danger ? rgb(217, 48, 37) : 'inherit' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} dangerouslySetInnerHTML={{ __html: ICONS[it.icon] || '' }} />
          <span>{it.label}</span>
        </div>
      ))}
    </div>
  );
}

export function openMenu(anchor, items, opts = {}) {
  const same = !!host && lastAnchor === anchor;
  closeMenu();
  if (same) { lastAnchor = null; return; }
  if (!items || !items.length) return;
  lastAnchor = anchor;
  const r = anchor && anchor.getBoundingClientRect ? anchor.getBoundingClientRect() : { left: 0, right: 0, top: 0, bottom: 0 };
  host = document.createElement('div');
  host.id = 'stoic-gem-menu';
  document.body.appendChild(host);
  root = createRoot(host);
  root.render(<Menu rect={{ left: r.left, right: r.right, top: r.top, bottom: r.bottom }} items={items} align={opts.align || 'left'} width={opts.width || 250} side={opts.side} />);
  const off = (e) => { if (host && host.contains(e.target)) return; if (anchor && anchor.contains && anchor.contains(e.target)) return; closeMenu(); };
  const key = (e) => { if (e.key === 'Escape') closeMenu(); };
  const t = setTimeout(() => document.addEventListener('mousedown', off, true), 0);
  document.addEventListener('keydown', key, true);
  window.addEventListener('resize', closeMenu);
  window.addEventListener('scroll', closeMenu, true);
  cleanup = () => { clearTimeout(t); document.removeEventListener('mousedown', off, true); document.removeEventListener('keydown', key, true); window.removeEventListener('resize', closeMenu); window.removeEventListener('scroll', closeMenu, true); };
}

export function toast(text, actionLabel, onAction) {
  const el = document.createElement('div');
  el.style.cssText = 'position:fixed;top:16px;left:50%;transform:translateX(-50%);z-index:2147483647;display:flex;align-items:center;gap:14px;padding:10px 12px 10px 18px;border-radius:12px;font:500 14px/1 ' + FONT + ';box-shadow:0 4px 18px ' + rgb(0, 0, 0, 0.25) + ';background:' + rgb(32, 33, 36) + ';color:' + rgb(255, 255, 255);
  const sp = document.createElement('span');
  sp.textContent = text;
  el.appendChild(sp);
  if (actionLabel) {
    const b = document.createElement('button');
    b.textContent = actionLabel;
    b.style.cssText = 'border:0;background:transparent;cursor:pointer;font:inherit;padding:6px 8px;border-radius:8px;color:' + rgb(138, 180, 248);
    b.onclick = () => { try { if (onAction) onAction(); } catch (e) {} el.remove(); };
    el.appendChild(b);
  }
  const x = document.createElement('button');
  x.textContent = '\u2715';
  x.style.cssText = 'border:0;background:transparent;cursor:pointer;font:inherit;padding:6px 8px;color:' + rgb(200, 200, 200);
  x.onclick = () => el.remove();
  el.appendChild(x);
  document.body.appendChild(el);
  setTimeout(() => { try { el.remove(); } catch (e) {} }, 4500);
}