import { useState, useEffect, useRef } from 'react';
import NewPane from './NewPane';
import { KindIcon, KIND_ORDER, KIND_META } from './CanvasIcons';

export default function SideCanvas() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState(null);
  const openRef = useRef(false);
  useEffect(() => { openRef.current = open; }, [open]);
  const show = (v) => {
    if (v) { window.__stoicSwapUntil = Date.now() + 500; window.__stoicCanvasSelf = Date.now() + 150; window.dispatchEvent(new CustomEvent('stoic:close-panel')); }
    setOpen(v);
  };
  useEffect(() => {
    const t = () => show(!openRef.current);
    const o = () => show(true);
    const c = () => { if (window.__stoicCanvasSelf && Date.now() < window.__stoicCanvasSelf) return; setOpen(false); };
    const f = () => setOpen(false);
    window.addEventListener('stoic:toggle-canvas', t);
    window.addEventListener('stoic:open-canvas', o);
    window.addEventListener('stoic:close-panel', c);
    window.addEventListener('stoic:close-file', f);
    return () => { window.removeEventListener('stoic:toggle-canvas', t); window.removeEventListener('stoic:open-canvas', o); window.removeEventListener('stoic:close-panel', c); window.removeEventListener('stoic:close-file', f); };
  }, []);
  return (
    <div data-stoic-canvas={open ? 'open' : 'closed'} className="h-full flex-shrink-0 overflow-hidden transition-[width] duration-300 ease-out" style={{ width: open ? '36vw' : 0, maxWidth: '90vw' }}>
      <div className="h-full flex flex-col" style={{ width: '36vw', maxWidth: '90vw', background: '#000000', borderLeft: '1px solid rgba(255,255,255,0.1)', padding: '12px 16px 16px', boxSizing: 'border-box', gap: 12, opacity: open ? 1 : 0, transition: 'opacity .25s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button onClick={() => show(false)} title="Close" style={{ border: 'none', background: 'transparent', color: 'rgba(255,255,255,0.65)', fontSize: 20, lineHeight: 1, cursor: 'pointer', padding: '2px 8px' }}>{'\u00D7'}</button>
        </div>
        {kind ? <NewPane kind={kind} onBack={() => setKind(null)} /> : (
          <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', display: 'flex' }}>
            <div style={{ margin: 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 22 }}>
              <div>
                <div style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, marginBottom: 10 }}>Make something new</div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4px 28px' }}>
                  {KIND_ORDER.map((k) => (
                    <button key={k} onClick={() => setKind(k)} onMouseEnter={(e) => { e.currentTarget.style.background = 'rgba(255,255,255,0.07)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }} style={{ border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, color: '#e8e8e4', fontSize: 14, padding: '7px 10px 7px 6px', borderRadius: 12, textAlign: 'left', transition: 'background .15s ease' }}>
                      <KindIcon kind={k} size={18} />{KIND_META[k].label}
                    </button>
                  ))}
                </div>
              </div>
              <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 12.5 }}>Open a file, artifact, or page to see it here.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}