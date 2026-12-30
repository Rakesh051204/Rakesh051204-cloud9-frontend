import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';

function hostOf(s) {
  try { return new URL(s.url).hostname.replace(/^www\./, ''); } catch (_) { return String(s.domain || '').replace(/^www\./, ''); }
}
const NICE = { wikipedia: 'Wikipedia', nbcnews: 'NBC News', cnbc: 'CNBC', cnn: 'CNN', bbc: 'BBC', nytimes: 'NY Times', wsj: 'WSJ', reuters: 'Reuters', apnews: 'AP News', techcrunch: 'TechCrunch', theverge: 'The Verge', theguardian: 'The Guardian', forbes: 'Forbes', bloomberg: 'Bloomberg', wired: 'WIRED', time: 'TIME', linkedin: 'LinkedIn', youtube: 'YouTube', github: 'GitHub', medium: 'Medium', businessinsider: 'Business Insider', reddit: 'Reddit', anthropic: 'Anthropic', openai: 'OpenAI', britannica: 'Britannica', nasa: 'NASA', indiatoday: 'India Today', hindustantimes: 'Hindustan Times', timesofindia: 'Times of India', ndtv: 'NDTV', thehindu: 'The Hindu', google: 'Google', x: 'X' };
const imgOf = (s) => (s && (s.image || s.thumb || s.thumbnail)) || '';
function baseOf(s) {
  const h = hostOf(s);
  const p = h.split('.');
  return p.length > 2 && /^(co|com|org|ac|gov|edu)$/.test(p[p.length - 2]) && p[p.length - 1].length === 2 ? p[p.length - 3] : p.length > 1 ? p[p.length - 2] : h;
}
const nameOf = (s) => NICE[baseOf(s)] || hostOf(s) || '';
const isInv = () => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } };

if (typeof document !== 'undefined' && !document.getElementById('st-cite-css3')) {
  const st = document.createElement('style');
  st.id = 'st-cite-css3';
  st.textContent = '.st-cite{display:inline-flex;align-items:center;margin:0 3px;padding:1px 9px;border-radius:999px;background:rgba(128,128,128,0.16);color:inherit;font-size:.78em;font-weight:500;line-height:1.55;white-space:nowrap;vertical-align:baseline;cursor:pointer;transition:background .15s}.st-cite:hover{background:rgba(128,128,128,0.3)}.st-cite .nm{max-width:none}';
  document.head.appendChild(st);
}

if (typeof document !== 'undefined' && !document.getElementById('st-cite-css4')) {
  const st4 = document.createElement('style');
  st4.id = 'st-cite-css4';
  st4.textContent = '.st-cite{background:rgba(128,128,128,0.13)!important;font-family:"Google Sans","DM Sans",Inter,system-ui,sans-serif!important;font-size:12px!important;font-weight:400!important;padding:2px 10px!important;margin:0 0 0 6px!important;color:rgba(128,128,128,1)!important;border-radius:999px!important;transition:background .15s!important}.st-cite:hover,.st-cite:active{background:rgba(128,128,128,0.24)!important}::highlight(stoic-cite){background:transparent!important;color:inherit!important}';
  document.head.appendChild(st4);
}
if (typeof document !== 'undefined' && !document.getElementById('st-cite-css5')) {
  const st5 = document.createElement('style');
  st5.id = 'st-cite-css5';
  st5.textContent = '.st-cite{background:rgba(128,128,128,0.26)!important;color:inherit!important;opacity:.92;font-size:12.5px!important;font-weight:500!important;padding:3px 11px!important}.st-cite:hover,.st-cite:active{background:rgba(128,128,128,0.38)!important;opacity:1}';
  document.head.appendChild(st5);
}
if (typeof document !== 'undefined' && !document.getElementById('st-cite-nohl')) { const sh = document.createElement('style'); sh.id = 'st-cite-nohl'; sh.textContent = '::highlight(stoic-cite){background:transparent!important;color:inherit!important}'; document.head.appendChild(sh); }
function clearHighlight() {
  try { if (window.CSS && CSS.highlights) CSS.highlights.delete('stoic-cite'); } catch (e) {}
}

function highlight(chip, inv) {
  try {
    if (!(window.CSS && CSS.highlights) || typeof Highlight === 'undefined') return;
    const blk = chip.closest('p, li, td, th, h1, h2, h3, h4') || chip.parentElement;
    if (!blk) return;
    const w = document.createTreeWalker(blk, NodeFilter.SHOW_TEXT);
    const parts = [];
    let t;
    while ((t = w.nextNode())) {
      if (chip.compareDocumentPosition(t) & Node.DOCUMENT_POSITION_FOLLOWING) break;
      if (t.parentElement && t.parentElement.closest('.st-cite')) continue;
      parts.push(t);
    }
    if (!parts.length) return;
    const full = parts.map((p) => p.data).join('');
    const end = full.replace(/\s+$/, '').length;
    if (end < 2) return;
    let cut = 0;
    const re = /[.!?]["'\u201d\u2019)\]]*\s+(?=\S)/g;
    const body = full.slice(0, end);
    let m;
    while ((m = re.exec(body))) { const e2 = m.index + m[0].length; if (e2 < end) cut = e2; }
    while (cut < end && /\s/.test(full[cut])) cut += 1;
    const at = (off) => {
      let acc = 0;
      for (const p of parts) { if (off <= acc + p.data.length) return [p, off - acc]; acc += p.data.length; }
      const l = parts[parts.length - 1];
      return [l, l.data.length];
    };
    const a = at(cut);
    const b = at(end);
    const rg = document.createRange();
    rg.setStart(a[0], a[1]);
    rg.setEnd(b[0], b[1]);
    document.documentElement.style.setProperty('--stoic-cite-hl', inv ? 'rgb(44,28,2)' : 'rgba(76,154,255,0.3)');
    CSS.highlights.set('stoic-cite', new Highlight(rg));
  } catch (e) {}
}

function Chip({ list, onOpen }) {
  const [show, setShow] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0, above: false });
  const ref = useRef(null);
  const tm = useRef(null);
  const inv = isInv();
  const C = (r, g, b, a = 1) => 'rgba(' + (inv ? 255 - r : r) + ',' + (inv ? 255 - g : g) + ',' + (inv ? 255 - b : b) + ',' + a + ')';
  const first = list[0];
  const more = list.length - 1;
  const _chipName = (() => { const n = nameOf(first) || ''; if (n.length <= 16) return n; const h = String(hostOf(first) || '').replace(/^www\./, ''); const p = h.split('.'); const b = p.length > 1 ? p[p.length - 2] : ''; const s = (b && b.length <= 18) ? b : n.slice(0, 14); return s.charAt(0).toUpperCase() + s.slice(1); })(); const label = _chipName + (more > 0 ? ' + ' + more : '');
  const enter = () => {
    clearTimeout(tm.current);
    if (ref.current) {
      const r = ref.current.getBoundingClientRect();
      const left = Math.min(Math.max(8, r.left), Math.max(8, window.innerWidth - 348));
      const above = r.bottom + 300 > window.innerHeight && r.top > 320;
      setPos({ left, above, top: above ? r.top - 8 : r.bottom + 8 });
      /* no-hl */
    }
    tm.current = setTimeout(() => setShow(true), 160);
  };
  const leave = () => { clearTimeout(tm.current); clearHighlight(); tm.current = setTimeout(() => setShow(false), 180); };
  return (
    <span ref={ref} className="st-cite" onMouseEnter={enter} onMouseLeave={leave} onClick={() => onOpen && onOpen(first)}>
      <span className="nm">{label}</span>
      {show && createPortal(
        <div
          onMouseEnter={enter}
          onMouseLeave={leave}
          onClick={(e) => e.stopPropagation()}
          style={{ position: 'fixed', zIndex: 9999, width: 340, top: pos.top, left: pos.left, transform: pos.above ? 'translateY(-100%)' : 'none', background: C(255, 255, 255), border: '1px solid ' + C(0, 0, 0, 0.08), borderRadius: 18, boxShadow: '0 8px 30px rgba(0,0,0,.16)', padding: 6, maxHeight: 420, overflowY: 'auto', fontFamily: '"DM Sans", Inter, system-ui, sans-serif' }}
        >
          {list.map((s, i) => {
            const h = hostOf(s);
            const fav = s.favicon || (h ? 'https://www.google.com/s2/favicons?domain=' + h + '&sz=64' : '');
            const u = s.url || (s.domain ? 'https://' + s.domain : '');
            return (
              <div key={i} onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(128,128,128,0.14)"; }} onMouseLeave={(e) => { e.currentTarget.style.background = "transparent"; }} onClick={() => { setShow(false); clearHighlight(); if (onOpen) onOpen(s); }} style={{ padding: '10px 12px', borderRadius: 12, cursor: 'pointer', borderTop: i ? '1px solid ' + C(0, 0, 0, 0.07) : 'none' }}>
                {imgOf(s) ? <img src={imgOf(s)} alt="" referrerPolicy="no-referrer" style={{ width: '100%', maxHeight: 180, objectFit: 'cover', borderRadius: 10, marginBottom: 8, display: 'block' }} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}
                <div style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: C(95, 99, 104), marginBottom: 5 }}>
                  {fav ? <img className="keep-color" src={fav} alt="" width={16} height={16} style={{ borderRadius: '50%', flexShrink: 0 }} onError={(e) => { e.currentTarget.style.display = 'none'; }} /> : null}
                  <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{nameOf(s)}</span>
                  {u ? (
                    <span title="Open website" onClick={(e) => { e.stopPropagation(); window.open(u, '_blank', 'noopener,noreferrer'); }} style={{ display: 'flex', cursor: 'pointer' }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7" /><path d="M8 7h9v9" /></svg>
                    </span>
                  ) : null}
                </div>
                <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.35, color: C(32, 33, 36), display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{s.title || h}</div>
                {s.snippet ? <div style={{ fontSize: 12.5, lineHeight: 1.5, color: C(95, 99, 104), marginTop: 5, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{"\u201C" + s.snippet + "\u201D"}</div> : null}
              </div>
            );
          })}
        </div>,
        document.body
      )}
    </span>
  );
}

export default function InlineCitation({ source, extra = [], onOpen }) {
  if (!source) return null;
  const seen = new Set();
  const list = [source].concat(Array.isArray(extra) ? extra : []).filter(Boolean).filter((s) => {
    const k = hostOf(s) || s.url;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  }).slice(0, 4);
  return <Chip list={list} onOpen={onOpen} />;
}