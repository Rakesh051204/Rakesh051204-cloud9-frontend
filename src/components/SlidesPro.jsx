import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Plus, Copy, Trash2, ArrowUp, ArrowDown, Play, Palette, Smile, LayoutTemplate, ChevronLeft, ChevronRight, X, Rocket, Sun, Zap, Leaf, Globe, Lightbulb, Target, TrendingUp, Users, Star, Heart, Shield } from 'lucide-react';

const ICONS = { Rocket, Sun, Zap, Leaf, Globe, Lightbulb, Target, TrendingUp, Users, Star, Heart, Shield };
const THEMES = [['#ffffff', '#1f2937', '#2F66C8'], ['#0f172a', '#f8fafc', '#38bdf8'], ['#fff7ed', '#431407', '#ea580c'], ['#f0fdf4', '#14532d', '#16a34a']];
const LAYOUTS = ['title', 'bullets', 'columns'];
const make = (layout) => ({ layout, head: layout === 'title' ? 'Presentation title' : 'Slide heading', body: layout === 'title' ? 'Subtitle' : 'First point\nSecond point\nThird point', icon: '' });

function unflip(el) {
  if (!el) return;
  let f = '';
  for (let p = el.parentElement; p; p = p.parentElement) { const x = getComputedStyle(p).filter; if (x && x.includes('invert')) { f = x; break; } }
  el.style.filter = f || 'none';
}

function Slide({ s, theme, set }) {
  const [bg, fg, ac] = THEMES[theme];
  const title = s.layout === 'title';
  const Icon = ICONS[s.icon];
  const field = { background: 'transparent', border: 'none', outline: 'none', color: fg, width: '100%', resize: 'none', fontFamily: 'inherit', padding: 0, textAlign: title ? 'center' : 'left' };
  const body = { fontSize: '2.7cqw', lineHeight: 1.8 };
  return (
    <div style={{ containerType: 'inline-size', width: '100%' }}>
      <div style={{ aspectRatio: '16 / 9', background: bg, color: fg, boxSizing: 'border-box', padding: '6% 7%', display: 'flex', flexDirection: 'column', alignItems: title ? 'center' : 'stretch', justifyContent: title ? 'center' : 'flex-start', gap: '2cqw', overflow: 'hidden' }}>
        {Icon ? <Icon color={ac} style={{ width: '8cqw', height: '8cqw', flexShrink: 0 }} /> : null}
        {set ? <input value={s.head} onChange={(e) => set({ head: e.target.value })} style={{ ...field, fontSize: title ? '6cqw' : '4.4cqw', fontWeight: 700 }} /> : <div style={{ fontSize: title ? '6cqw' : '4.4cqw', fontWeight: 700 }}>{s.head}</div>}
        <div style={{ width: '10cqw', height: '0.6cqw', background: ac, flexShrink: 0 }} />
        {set ? <textarea value={s.body} onChange={(e) => set({ body: e.target.value })} rows={title ? 2 : 6} style={{ ...field, ...body }} />
          : title ? <div style={{ ...body, textAlign: 'center', whiteSpace: 'pre-line' }}>{s.body}</div>
            : <ul style={{ ...body, margin: 0, paddingLeft: '3cqw', listStyle: 'disc', columns: s.layout === 'columns' ? 2 : 1 }}>{s.body.split('\n').filter(Boolean).map((l, i) => <li key={i}>{l}</li>)}</ul>}
      </div>
    </div>
  );
}

function Show({ slides, theme, start, onClose }) {
  const [i, setI] = useState(start);
  const go = (n) => setI((c) => Math.max(0, Math.min(slides.length - 1, c + n)));
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape') onClose(); else if (e.key === 'ArrowRight' || e.key === ' ') go(1); else if (e.key === 'ArrowLeft') go(-1); };
    window.addEventListener('keydown', k);
    document.documentElement.requestFullscreen?.().catch(() => {});
    return () => { window.removeEventListener('keydown', k); if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); };
  }, []);
  const b = { border: 'none', background: 'rgba(255,255,255,0.16)', color: '#fff', borderRadius: 999, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' };
  return createPortal(
    <div ref={unflip} style={{ position: 'fixed', inset: 0, zIndex: 100000, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <style>{'@keyframes spIn{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}'}</style>
      <div key={i} onClick={() => go(1)} style={{ width: 'min(100vw, 177vh)', animation: 'spIn .35s ease' }}><Slide s={slides[i]} theme={theme} /></div>
      <div style={{ position: 'absolute', bottom: 14, display: 'flex', alignItems: 'center', gap: 12, color: '#fff', background: 'rgba(0,0,0,0.6)', padding: 6, borderRadius: 999 }}>
        <button style={b} onClick={() => go(-1)}><ChevronLeft size={18} /></button>{i + 1} / {slides.length}<button style={b} onClick={() => go(1)}><ChevronRight size={18} /></button><button style={b} onClick={onClose}><X size={18} /></button>
      </div>
    </div>, document.body);
}

export default function SlidesPro() {
  const [slides, setSlides] = useState([make('title')]);
  const [cur, setCur] = useState(0);
  const [theme, setTheme] = useState(0);
  const [pick, setPick] = useState(false);
  const [show, setShow] = useState(false);
  const s = slides[cur];
  const set = (patch) => setSlides((a) => a.map((x, i) => (i === cur ? { ...x, ...patch } : x)));
  const insert = (slide) => { setSlides((a) => [...a.slice(0, cur + 1), slide, ...a.slice(cur + 1)]); setCur(cur + 1); };
  const move = (n) => { const to = cur + n; if (to < 0 || to >= slides.length) return; setSlides((a) => { const c = a.slice(); [c[cur], c[to]] = [c[to], c[cur]]; return c; }); setCur(to); };
  const del = () => { if (slides.length < 2) return; setSlides((a) => a.filter((_, i) => i !== cur)); setCur(Math.max(0, cur - 1)); };
  const btn = { border: '1px solid #e5e7eb', background: '#fff', color: '#1f2937', borderRadius: 8, height: 34, minWidth: 34, padding: '0 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, cursor: 'pointer', fontSize: 13 };
  const tools = [['New slide', Plus, () => insert(make('bullets'))], ['Duplicate', Copy, () => insert({ ...s })], ['Delete', Trash2, del], ['Move up', ArrowUp, () => move(-1)], ['Move down', ArrowDown, () => move(1)],
    ['Layout', LayoutTemplate, () => set({ layout: LAYOUTS[(LAYOUTS.indexOf(s.layout) + 1) % LAYOUTS.length] })], ['Theme', Palette, () => setTheme((theme + 1) % THEMES.length)], ['Icons', Smile, () => setPick((v) => !v)]];
  return (
    <div ref={unflip} style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 10, background: '#fff' }}>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
        {tools.map(([name, I, run]) => <button key={name} title={name} onClick={run} style={btn}><I size={16} /></button>)}
        <button onClick={() => setShow(true)} style={{ ...btn, background: '#D24726', borderColor: '#D24726', color: '#fff', marginLeft: 'auto', padding: '0 14px' }}><Play size={15} />Slideshow</button>
      </div>
      {pick ? <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>{Object.entries(ICONS).map(([n, I]) => <button key={n} title={n} style={btn} onClick={() => { set({ icon: s.icon === n ? '' : n }); setPick(false); }}><I size={17} /></button>)}</div> : null}
      <div style={{ flex: 1, minHeight: 0, display: 'flex', gap: 10 }}>
        <div style={{ width: 118, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8, flexShrink: 0 }}>
          {slides.map((x, i) => (
            <div key={i} onClick={() => setCur(i)} style={{ display: 'flex', gap: 4, alignItems: 'flex-start', cursor: 'pointer', fontSize: 11, color: '#6b7280' }}>
              <span style={{ width: 14 }}>{i + 1}</span>
              <div style={{ width: 92, borderRadius: 5, overflow: 'hidden', pointerEvents: 'none', border: i === cur ? '2px solid #D24726' : '1px solid #d1d5db' }}><Slide s={x} theme={theme} /></div>
            </div>
          ))}
        </div>
        <div style={{ flex: 1, minWidth: 0, background: '#f3f4f6', borderRadius: 10, padding: 14, display: 'flex', alignItems: 'center' }}>
          <div style={{ width: '100%', boxShadow: '0 8px 28px rgba(0,0,0,0.16)' }}><Slide s={s} theme={theme} set={set} /></div>
        </div>
      </div>
      {show ? <Show slides={slides} theme={theme} start={cur} onClose={() => setShow(false)} /> : null}
    </div>
  );
}