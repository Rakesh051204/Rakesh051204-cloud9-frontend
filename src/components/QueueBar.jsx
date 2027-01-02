import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

const plain = { border: 0, background: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer', padding: 6, borderRadius: 8 };

export default function QueueBar({ items = [], onEdit, onSendNow, onRemove, onClear, onReorder }) {
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(-1);
  const [drag, setDrag] = useState(-1);
  const [pos, setPos] = useState(null);

  useEffect(() => {
    const place = () => {
      const box = document.getElementById('search-box');
      if (!box) return setPos(null);
      const r = box.getBoundingClientRect();
      const flip = [document.documentElement, document.body].map((n) => getComputedStyle(n).filter).find((x) => x.includes('invert'));
      const next = { left: Math.round(r.left), width: Math.round(r.width), bottom: Math.round(window.innerHeight - r.top + 8), filter: flip || 'none' };
      setPos((p) => (p && p.left === next.left && p.width === next.width && p.bottom === next.bottom && p.filter === next.filter ? p : next));
    };
    place();
    const id = setInterval(place, 150);
    return () => clearInterval(id);
  }, []);

  if (!pos || !items.length) return null;
  const n = items.length;
  const many = n > 1;
  const run = (fn, i) => { setMenu(-1); if (fn) fn(i); };
  const clip = { flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

  return createPortal(
    <div style={{ position: 'fixed', ...pos, zIndex: 8000, background: '#f4f4f3', color: '#1f1f1f', borderRadius: 14, fontSize: 14, boxSizing: 'border-box' }}>
      <div onClick={() => many && setOpen(!open)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px 8px 16px', cursor: many ? 'pointer' : 'default' }}>
        <span style={{ flexShrink: 0 }}>{n + (many ? ' messages queued' : ' message queued')}</span>
        <span style={{ ...clip, color: '#6b6b6b' }}>{open ? '' : (many ? 'Next: ' : '') + items[0].text}</span>
        {many ? <span style={{ padding: 6 }}>{open ? '\u2303' : '\u2304'}</span> : (
          <>
            <button type="button" title="Edit" style={plain} onClick={() => run(onEdit, 0)}>{'\u270E'}</button>
            <button type="button" title="Remove" style={plain} onClick={() => run(onRemove, 0)}>{'\u2715'}</button>
          </>
        )}
      </div>
      {many && open ? (
        <div>
          <div style={{ maxHeight: 240, overflowY: menu < 0 ? 'auto' : 'visible' }}>
            {items.map((it, i) => (
              <div key={it.id} draggable onDragStart={() => setDrag(i)} onDragOver={(e) => e.preventDefault()} onDrop={() => { if (drag >= 0 && drag !== i && onReorder) onReorder(drag, i); setDrag(-1); }}
                style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px 7px 16px', borderTop: '1px solid #e3e3e1', cursor: 'grab' }}>
                <span style={clip}>{it.text}</span>
                <button type="button" title="Actions" style={plain} onClick={() => setMenu(menu === i ? -1 : i)}>{'\u22EF'}</button>
                {menu === i ? (
                  <div style={{ position: 'absolute', right: 8, bottom: '100%', zIndex: 2, background: '#fff', border: '1px solid #e3e3e1', borderRadius: 12, padding: 6, boxShadow: '0 8px 24px rgba(0,0,0,.12)', display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                    <button type="button" style={plain} onClick={() => run(onEdit, i)}>Edit in composer</button>
                    <button type="button" style={plain} onClick={() => run(onSendNow, i)}>Send now</button>
                    <button type="button" style={{ ...plain, color: '#c0392b' }} onClick={() => run(onRemove, i)}>Remove from queue</button>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '4px 10px', borderTop: '1px solid #e3e3e1' }}>
            <button type="button" style={plain} onClick={() => { setOpen(false); if (onClear) onClear(); }}>Clear all</button>
          </div>
        </div>
      ) : null}
    </div>,
    document.body
  );
}