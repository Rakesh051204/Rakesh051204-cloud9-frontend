import React, { useState, useEffect } from 'react';

const isInv = () => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } };
const flip = (hex) => (isInv() ? '#' + (0xffffff - parseInt(hex.slice(1), 16)).toString(16).padStart(6, '0') : hex);

if (typeof document !== 'undefined' && !document.getElementById('gic-css')) {
  const st = document.createElement('style');
  st.id = 'gic-css';
  st.textContent = [
    '.gic{position:relative;width:min(300px,78vw);border:1px solid rgba(128,128,128,.3);border-radius:16px;margin:8px 0 14px}',
    '.gic-pad{padding:24px 24px 56px;cursor:zoom-in}',
    '.gic-img{width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:14px;display:block;box-shadow:0 8px 22px rgba(0,0,0,.22)}',
    '.gic-bar{position:absolute;left:0;right:0;bottom:0;height:48px;border-radius:0 0 15px 15px;background:linear-gradient(to bottom,rgba(255,255,255,0),rgba(110,110,110,.8));display:flex;align-items:center;justify-content:space-between;padding:0 12px;color:#fff;font:500 13px/1 Inter,system-ui,sans-serif}',
    '.gic-lab{display:flex;align-items:center;gap:7px}',
    '.gic-btns{display:flex;align-items:center;gap:4px;position:relative}',
    '.gic-b{position:relative;width:30px;height:30px;border:0;border-radius:8px;background:transparent;color:inherit;display:flex;align-items:center;justify-content:center;cursor:pointer}',
    '.gic-b:hover{background:rgba(255,255,255,.18)}',
    '.gic-b[data-tip]:hover::after{content:attr(data-tip);position:absolute;bottom:36px;right:0;background:#161616;color:#fff;font-size:11.5px;padding:5px 9px;border-radius:8px;white-space:nowrap;pointer-events:none}',
    '.gic-menu{position:absolute;top:36px;right:34px;z-index:30;display:flex;align-items:center;gap:8px;padding:8px 14px;border-radius:10px;font:500 13px/1 Inter,system-ui,sans-serif;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.2)}'
  ].join('');
  document.head.appendChild(st);
}

const Ic = ({ children }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
);

export default function GenImageCard({ url, alt = '', onRegenerate, onOpen }) {
  const [menu, setMenu] = useState(false);
  const [msg, setMsg] = useState('');
  useEffect(() => {
    if (!menu) return undefined;
    const h = () => setMenu(false);
    window.addEventListener('click', h);
    return () => window.removeEventListener('click', h);
  }, [menu]);
  const flash = (t) => { setMsg(t); setTimeout(() => setMsg(''), 1400); };
  const getBlob = async () => { const r = await fetch(url); return await r.blob(); };
  const copy = async () => {
    setMenu(false);
    try {
      let b = await getBlob();
      if (b.type !== 'image/png') {
        const bmp = await createImageBitmap(b);
        const cv = document.createElement('canvas'); cv.width = bmp.width; cv.height = bmp.height;
        cv.getContext('2d').drawImage(bmp, 0, 0);
        b = await new Promise((res) => cv.toBlob(res, 'image/png'));
      }
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': b })]);
      flash('Copied');
    } catch (e) {
      try { await navigator.clipboard.writeText(url); flash('Link copied'); } catch (e2) { flash('Copy failed'); }
    }
  };
  const download = async () => {
    try {
      const b = await getBlob();
      const ext = (b.type.split('/')[1] || 'png').replace('jpeg', 'jpg');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(b); a.download = 'stoic-image.' + ext;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    } catch (e) { window.open(url, '_blank'); }
  };
  return (
    <div className="gic" style={{ background: flip('#ffffff') }}>
      <div className="gic-pad" onClick={() => onOpen && onOpen()}>
        <img className="gic-img keep-color" src={url} alt={alt} />
      </div>
      <div className="gic-bar" style={{ color: isInv() ? '#000000' : '#ffffff', background: isInv() ? 'linear-gradient(to bottom, rgba(0,0,0,0), rgba(145,145,145,0.8))' : undefined }}>
        <span className="gic-lab">
          <Ic><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></Ic>
          {msg || 'Image'}
        </span>
        <span className="gic-btns">
          <button className="gic-b" onClick={(e) => { e.stopPropagation(); setMenu(!menu); }} aria-label="More">
            <Ic><circle cx="5" cy="12" r="1" /><circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /></Ic>
          </button>
          <button className="gic-b" data-tip="Regenerate" style={onRegenerate ? undefined : { display: 'none' }} onClick={(e) => { e.stopPropagation(); onRegenerate && onRegenerate(); }} aria-label="Regenerate">
            <Ic><path d="M17 1l4 4-4 4" /><path d="M3 11V9a4 4 0 0 1 4-4h14" /><path d="M7 23l-4-4 4-4" /><path d="M21 13v2a4 4 0 0 1-4 4H3" /></Ic>
          </button>
          <button className="gic-b" data-tip="Download" onClick={(e) => { e.stopPropagation(); download(); }} aria-label="Download">
            <Ic><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="M7 10l5 5 5-5" /><path d="M12 15V3" /></Ic>
          </button>
          {menu && (
            <div className="gic-menu" style={{ background: flip('#ffffff'), color: flip('#222222') }} onClick={(e) => { e.stopPropagation(); copy(); }}>
              <Ic><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></Ic>
              Copy
            </div>
          )}
        </span>
      </div>
    </div>
  );
}