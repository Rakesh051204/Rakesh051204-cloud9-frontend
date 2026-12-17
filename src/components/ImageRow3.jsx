import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const isInv = () => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } };
const px = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(String(u).replace(/^https?:\/\//, '')) + '&default=404';
const full = (x) => (x && (x.url || x.src)) || '';
const thumb = (x) => x.thumb || x.thumbnail || full(x);
const pageOf = (x) => x.page || x.sourceUrl || x.link || '';
const host = (x) => { try { return new URL(pageOf(x) || full(x)).hostname.replace(/^www\./, ''); } catch (e) { return ''; } };
const favOf = (h) => 'https://www.google.com/s2/favicons?domain=' + h + '&sz=64';

const CSS = '.irx-tile img{pointer-events:none}.irx-wrap{margin:10px 0 14px;max-width:640px;color:inherit}.irx-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:6px}.irx-tile{position:relative;aspect-ratio:1/1;border-radius:14px;overflow:hidden;cursor:pointer;background:rgba(128,128,128,.15)}.irx-main{width:100%;height:100%;object-fit:cover;display:block}.irx-hov{position:absolute;left:0;right:0;bottom:0;display:flex;align-items:center;gap:7px;padding:26px 10px 9px;opacity:0;transition:opacity .15s}.irx-tile:hover .irx-hov{opacity:1}@media (hover:none){.irx-hov{opacity:1}}.irx-hov span{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font:500 12.5px/1 Inter,system-ui,sans-serif}.irx-fav{width:16px;height:16px;border-radius:50%;flex-shrink:0;background:#fff}.irx-go{flex-shrink:0;display:flex;border:0;background:transparent;color:inherit;padding:0;cursor:pointer}.irx-more{margin-top:6px;border:0;background:transparent;padding:2px 0;font:500 12.5px/1 Inter,system-ui,sans-serif;opacity:.65;cursor:pointer;color:inherit}.irx-more:hover{opacity:1}.irx-spin{width:28px;height:28px;border:3px solid rgba(128,128,128,.28);border-top-color:rgba(128,128,128,.95);border-radius:50%;animation:irxs .7s linear infinite}@keyframes irxs{to{transform:rotate(360deg)}}.irx-noscroll{scrollbar-width:none}.irx-noscroll::-webkit-scrollbar{display:none}.irx-strip{scrollbar-width:none}.irx-strip::-webkit-scrollbar{display:none}';

const EXTRA_X2 = '.irx-wrap{max-width:780px!important}.irx-grid{grid-template-columns:repeat(3,1fr)!important;grid-template-rows:none!important;grid-auto-rows:180px;gap:8px!important}.irx-tile{aspect-ratio:auto!important;border-radius:20px!important;min-height:0}.irx-tile:first-child{grid-column:span 2;grid-row:span 2}.irx-tile:nth-child(2):last-child{grid-row:span 2}.irx-tile:only-child{grid-column:1/-1;grid-row:span 2}.irx-main{position:absolute!important;inset:0;width:100%!important;height:100%!important;object-fit:cover!important;object-position:50% 18%!important}@media (max-width:520px){.irx-grid{grid-auto-rows:110px}}';
function Tile({ img, onOpen, onFail }) {
  const [stage, setStage] = useState(0);
  const inv = isInv();
  const src = stage === 0 ? thumb(img) : px(thumb(img));
  const pg = pageOf(img);
  const h = host(img);
  const label = img.title || img.alt || img.description || img.source || h;
  const go = (e) => { e.stopPropagation(); if (pg) window.open(pg, '_blank', 'noopener,noreferrer'); };
  const open = (e) => { e.stopPropagation(); try { e.nativeEvent.stopImmediatePropagation(); } catch (x) {} onOpen(); };
  return (
    <div className="irx-tile" onClick={open}>
      <img className="irx-main" src={src} alt={img.title || img.alt || ''} referrerPolicy="no-referrer" onError={() => (stage === 0 ? setStage(1) : onFail())} />
      <div className="irx-hov" onClick={open} style={{ background: inv ? 'linear-gradient(to bottom, rgba(255,255,255,0), rgba(255,255,255,0.85))' : 'linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.75))', color: inv ? '#000000' : '#ffffff' }}>
        {h ? <img className="irx-fav keep-color" src={favOf(h)} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}
        <span>{label}</span>
        {pg ? (
          <button type="button" className="irx-go" onClick={go} aria-label="Open source">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7" /><path d="M8 7h9v9" /></svg>
          </button>
        ) : null}
      </div>
    </div>
  );
}

function Lightbox({ list, index, setIndex, onClose }) {
  const inv = isInv();
  const C = (r, g, b, a = 1) => 'rgba(' + (inv ? 255 - r : r) + ',' + (inv ? 255 - g : g) + ',' + (inv ? 255 - b : b) + ',' + a + ')';
  const [stage, setStage] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [nat, setNat] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [menu, setMenu] = useState(false);
  const strip = useRef(null);
  const n = list.length;
  useEffect(() => { setStage(0); setLoaded(false); setNat({ w: 0, h: 0 }); setZoom(1); setMenu(false); }, [index]);
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') setIndex((i) => (i + 1) % n);
      else if (e.key === 'ArrowLeft') setIndex((i) => (i - 1 + n) % n);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [n]);
  useEffect(() => {
    const s = strip.current;
    const el = s && s.children[index];
    if (s && el) s.scrollLeft = el.offsetLeft - s.clientWidth / 2 + el.clientWidth / 2;
  }, [index]);
  const img = list[index];
  if (!img) return null;
  const big = stage === 0 ? full(img) : stage === 1 ? px(full(img)) : thumb(img);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fit = nat.w ? Math.min((vw * 0.9) / nat.w, (vh * 0.7) / nat.h, 1.5) : 1;
  const dw = Math.round(nat.w * fit * zoom);
  const dh = Math.round(nat.h * fit * zoom);
  const page = pageOf(img);
  const h = host(img);
  const cap = img.title || img.alt || img.description || h || 'Image';
  const ink = C(20, 20, 20);
  const pill = { background: C(255, 255, 255, 0.92), border: '1px solid ' + C(0, 0, 0, 0.12), color: ink, borderRadius: 999 };
  const circ = { ...pill, width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', padding: 0 };
  const stop = (e) => e.stopPropagation();
  const next = (e) => { e.stopPropagation(); setIndex((index + 1) % n); };
  const prev = (e) => { e.stopPropagation(); setIndex((index - 1 + n) % n); };
  return createPortal(
    <div onClick={() => (menu ? setMenu(false) : onClose())} style={{ position: 'fixed', inset: 0, zIndex: 2147483000, background: C(255, 255, 255, 0.86), backdropFilter: 'blur(22px)', WebkitBackdropFilter: 'blur(22px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: ink, fontFamily: 'Inter, system-ui, sans-serif' }}>
      <div onClick={stop} style={{ position: 'absolute', top: 16, right: 16, display: 'flex', gap: 10, alignItems: 'center' }}>
        <div style={{ position: 'relative' }}>
          <button type="button" onClick={(e) => { e.stopPropagation(); setMenu(!menu); }} style={{ ...pill, height: 36, padding: '0 12px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, cursor: 'pointer' }}>
            {Math.round(zoom * 100) + '%'}
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
          </button>
          {menu && (
            <div style={{ ...pill, borderRadius: 12, position: 'absolute', top: 42, right: 0, padding: 4, minWidth: 92, boxShadow: '0 6px 18px rgba(0,0,0,.15)' }}>
              {[0.5, 0.75, 1, 1.5, 2].map((z) => (
                <div key={z} onClick={(e) => { e.stopPropagation(); setZoom(z); setMenu(false); }} style={{ padding: '7px 12px', fontSize: 13, cursor: 'pointer', borderRadius: 8, fontWeight: z === zoom ? 600 : 400 }}>{Math.round(z * 100) + '%'}</div>
              ))}
            </div>
          )}
        </div>
        <button type="button" onClick={onClose} aria-label="Close" style={{ ...circ, width: 36, height: 36 }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M18 6L6 18" /><path d="M6 6l12 12" /></svg>
        </button>
      </div>
      <button type="button" onClick={prev} aria-label="Previous" style={{ ...circ, position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
      </button>
      <button type="button" onClick={next} aria-label="Next" style={{ ...circ, position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)' }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </button>
      <div onClick={stop} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', maxWidth: '100vw' }}>
        <div style={{ position: 'relative', height: '74vh', maxWidth: '92vw', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {!loaded && <div className="irx-spin" />}
          <div className="irx-noscroll" style={{ display: loaded ? 'flex' : 'none', maxWidth: '92vw', maxHeight: '100%', overflow: 'auto', borderRadius: 14 }}>
            <img
              key={index + '-' + stage}
              src={big}
              alt=""
              referrerPolicy="no-referrer"
              onLoad={(e) => { setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight }); setLoaded(true); }}
              onError={() => { if (stage < 2) setStage(stage + 1); else setLoaded(true); }}
              style={nat.w ? { width: dw, height: dh, margin: 'auto', flex: 'none', display: 'block', borderRadius: 12 } : { maxWidth: '90vw', maxHeight: '58vh', display: 'block' }}
            />
          </div>
        </div>
        <div style={{ ...pill, marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, padding: '7px 12px', fontSize: 12.5, maxWidth: '86vw' }}>
          {h ? <img className="keep-color" src={favOf(h)} alt="" referrerPolicy="no-referrer" width="14" height="14" style={{ borderRadius: 3, flexShrink: 0 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 560 }}>{cap}</span>
          {page ? (
            <button type="button" aria-label="Open source" onClick={() => window.open(page, '_blank', 'noopener,noreferrer')} style={{ display: 'flex', border: 0, background: 'transparent', color: 'inherit', padding: 0, cursor: 'pointer' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7" /><path d="M8 7h9v9" /></svg>
            </button>
          ) : null}
        </div>
        <div ref={strip} className="irx-strip" style={{ position: 'relative', display: 'flex', gap: 8, marginTop: 12, padding: 4, maxWidth: '86vw', overflowX: 'auto' }}>
          {list.map((x, i) => (
            <img key={full(x)} src={thumb(x)} alt="" referrerPolicy="no-referrer" onClick={() => setIndex(i)} onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} style={{ width: 38, height: 38, flex: 'none', objectFit: 'cover', borderRadius: 8, cursor: 'pointer', opacity: i === index ? 1 : 0.65, outline: i === index ? '2px solid ' + C(0, 0, 0, 0.85) : '2px solid transparent', outlineOffset: 1 }} />
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}

export default function ImageRow3({ images = [] }) {
  const [bad, setBad] = useState({});
  const [open, setOpen] = useState(null);
  const [all, setAll] = useState(false);
  const list = images.filter((x) => full(x) && !bad[full(x)]);
  if (!list.length) return null;
  const shown = all ? list : list.slice(0, 3);
  const extra = list.length - 3;
  return (
    <div className="irx-wrap">
      <style>{CSS + EXTRA_X2}</style>
      <div className="irx-grid">
        {shown.map((im, i) => (
          <Tile key={full(im)} img={im} onOpen={() => setOpen(i)} onFail={() => setBad((b) => ({ ...b, [full(im)]: 1 }))} />
        ))}
      </div>
      {extra > 0 && <button type="button" className="irx-more" onClick={() => setAll(!all)}>{all ? 'Show less' : '+' + extra + ' more'}</button>}
      {open !== null && <Lightbox list={list} index={open} setIndex={setOpen} onClose={() => setOpen(null)} />}
    </div>
  );
}