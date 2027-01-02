import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronRight } from 'lucide-react';

const LANGS = [
  ['Auto', ''], ['English', 'en-US'], ['English (India)', 'en-IN'], ['English (United Kingdom)', 'en-GB'],
  ['Arabic', 'ar-SA'], ['Bengali', 'bn-IN'], ['Cantonese', 'yue-Hant-HK'], ['Chinese (Mandarin)', 'zh-CN'],
  ['Danish', 'da-DK'], ['Dutch', 'nl-NL'], ['Finnish', 'fi-FI'], ['French', 'fr-FR'], ['French (Canada)', 'fr-CA'],
  ['German', 'de-DE'], ['German (Austria)', 'de-AT'], ['Hebrew', 'he-IL'], ['Hindi', 'hi-IN'],
  ['Indonesian', 'id-ID'], ['Italian', 'it-IT'], ['Japanese', 'ja-JP'], ['Kannada', 'kn-IN'], ['Korean', 'ko-KR'],
  ['Malayalam', 'ml-IN'], ['Marathi', 'mr-IN'], ['Portuguese (Brazil)', 'pt-BR'], ['Russian', 'ru-RU'],
  ['Spanish', 'es-ES'], ['Swedish', 'sv-SE'], ['Tamil', 'ta-IN'], ['Telugu', 'te-IN'], ['Thai', 'th-TH'],
  ['Turkish', 'tr-TR'], ['Urdu', 'ur-IN'], ['Vietnamese', 'vi-VN'],
];

const __stoicFilter = () => { try { const els = [document.documentElement, document.body, document.getElementById('root')]; for (const el of els) { if (!el) continue; const f = getComputedStyle(el).filter; if (f && f !== 'none') return f; } } catch (e) {} return ''; };

const __stoicLight = () => {
  try {
    const els = [document.querySelector('aside'), document.getElementById('root'), document.body, document.documentElement];
    for (const el of els) {
      if (!el) continue;
      const m = getComputedStyle(el).backgroundColor.match(/[\d.]+/g);
      if (!m || m.length < 3) continue;
      const a = m.length > 3 ? parseFloat(m[3]) : 1;
      if (a < 0.5) continue;
      return (0.299 * m[0] + 0.587 * m[1] + 0.114 * m[2]) / 255 > 0.6;
    }
  } catch (e) {}
  return false;
};

const mkCss = (L, F) => `
*{box-sizing:border-box}
*::-webkit-scrollbar{width:8px;height:8px}
*::-webkit-scrollbar-track{background:transparent}
*::-webkit-scrollbar-thumb{background:${L ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.28)'};border-radius:4px}
*::-webkit-scrollbar-button{display:none;width:0;height:0}
.pop{filter:${F || 'none'};font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;background:${L ? '#ffffff' : '#262624'};color:${L ? '#1f1f1e' : '#f2f2f0'};border:1px solid ${L ? 'rgba(0,0,0,0.12)' : 'rgba(255,255,255,0.14)'};box-shadow:0 10px 30px rgba(0,0,0,${L ? '0.14' : '0.3'})}
.muted{color:${L ? '#8a8a86' : '#8A8A8E'}}
button{font:inherit;color:inherit;border:0;background:transparent;cursor:pointer}
.item{display:flex;align-items:center;gap:8px;width:100%;text-align:left;padding:8px 10px;border-radius:8px;font-size:14px;line-height:1.35}
.item:hover{background:${L ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.06)'}}
.track{background:${L ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)'}}
.fill{background:#2c84db}
.line{background:${L ? 'rgba(0,0,0,0.1)' : 'rgba(255,255,255,0.12)'}}
.acc{color:#2c84db}
input{font:inherit;width:100%;font-size:14px;background:transparent;color:inherit;border:0;outline:0}
input::placeholder{color:${L ? '#8a8a86' : '#8A8A8E'}}
`;

function ShadowPortal({ children }) {
  const [mount, setMount] = useState(null);
  useEffect(() => {
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;';
    document.body.appendChild(host);
    const sr = host.attachShadow({ mode: 'open' });
    const st = document.createElement('style');
    const __f = __stoicFilter(); st.textContent = mkCss(__f ? true : __stoicLight(), __f);
    sr.appendChild(st);
    const m = document.createElement('div');
    sr.appendChild(m);
    setMount(m);
    return () => { host.remove(); };
  }, []);
  return mount ? createPortal(children, mount) : null;
}

const MicSvg = ({ size = 20 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0" />
    <path d="M12 18v3" />
  </svg>
);

const inside = (ref, e) => {
  if (!ref.current) return false;
  const p = e.composedPath ? e.composedPath() : [];
  return p.indexOf(ref.current) !== -1;
};

export default function MicMenu({ onToggle, color = '#f2f2f0', hoverBg = 'rgba(255,255,255,0.06)', active = false }) {
  const [open, setOpen] = useState(false);
  const [devices, setDevices] = useState([]);
  const [selected, setSelected] = useState('');
  const [level, setLevel] = useState(0);
  const [dbg, setDbg] = useState('');
  const [place, setPlace] = useState({ left: 8, top: null, bottom: null, maxH: 320 });
  const [showLang, setShowLang] = useState(false);
  const [langPos, setLangPos] = useState({ left: 8, top: 8, H: 380 });
  const [lang, setLang] = useState('');
  const [q, setQ] = useState('');
  const chevRef = useRef(null);
  const menuRef = useRef(null);
  const langRef = useRef(null);

  useEffect(() => {
    try {
      const id = localStorage.getItem('stoicMicId') || '';
      setSelected(id); window.__stoicMicId = id;
      const lc = localStorage.getItem('stoicMicLang') || '';
      setLang(lc); window.__stoicMicLang = lc;
    } catch (e) {}
  }, []);

  useEffect(() => { if (!open) { setShowLang(false); setQ(''); } }, [open]);

  const openMenu = () => {
    if (open) { setOpen(false); return; }
    const r = chevRef.current.getBoundingClientRect();
    const W = 300, vw = window.innerWidth, vh = window.innerHeight;
    let left = r.right - W;
    if (left + W > vw - 8) left = vw - W - 8;
    if (left < 8) left = 8;
    const above = r.top - 16, below = vh - r.bottom - 16;
    if (above >= 300 || above >= below) setPlace({ left, top: null, bottom: vh - r.top + 8, maxH: Math.min(380, above - 4) });
    else setPlace({ left, top: r.bottom + 8, bottom: null, maxH: Math.min(380, below - 4) });
    setOpen(true);
  };

  const openLang = () => {
    if (showLang) { setShowLang(false); return; }
    const r = menuRef.current.getBoundingClientRect();
    const W = 280, H = Math.min(420, window.innerHeight - 16);
    let left = r.left - W - 8;
    if (left < 8) left = r.right + 8;
    if (left + W > window.innerWidth - 8) left = Math.max(8, window.innerWidth - W - 8);
    let top = r.bottom - H;
    if (top < 8) top = 8;
    setLangPos({ left, top, H });
    setQ('');
    setShowLang(true);
  };

  useEffect(() => {
    if (!open) return;
    let stream = null, ctx = null, raf = 0, dead = false, smooth = 0;
    if (window.__stoicMicLive) {
      (async () => { try { const _l = await navigator.mediaDevices.enumerateDevices(); if (!dead) setDevices(_l.filter((d) => d.kind === 'audioinput')); } catch (_e) {} })();
      let _s = 0;
      const _f = () => { _s = _s * 0.5 + Math.min(1, window.__stoicMicLevel || 0) * 0.5; setLevel(_s); raf = requestAnimationFrame(_f); };
      _f();
      return () => { dead = true; cancelAnimationFrame(raf); };
    }
    (async () => {
      try {
        try { stream = await navigator.mediaDevices.getUserMedia({ audio: selected ? { deviceId: { exact: selected } } : true }); } catch (_e1) { stream = await navigator.mediaDevices.getUserMedia({ audio: true }); }
        if (dead) { stream.getTracks().forEach((t) => t.stop()); return; }
        const list = await navigator.mediaDevices.enumerateDevices();
        setDevices(list.filter((d) => d.kind === 'audioinput'));
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC(); try { await ctx.resume(); } catch (_r) {}
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        const buf = new Uint8Array(an.frequencyBinCount);
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let m = 0;
          for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
          smooth = smooth * 0.55 + Math.min(1, m / 38) * 0.45;
          setLevel(smooth); window.__mmMax = Math.max(window.__mmMax || 0, m); window.__mmN = (window.__mmN || 0) + 1; if (window.__mmN % 6 === 0) { const _tr = stream && stream.getAudioTracks && stream.getAudioTracks()[0]; setDbg('ctx=' + (ctx ? ctx.state : '-') + ' | track=' + (_tr ? (_tr.readyState + (_tr.muted ? ' MUTED' : '')) : 'none') + ' | now=' + m + ' | max=' + window.__mmMax + ' | ' + (_tr ? String(_tr.label).slice(0, 22) : '')); }
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch (e) {}
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((t) => t.stop());
      if (ctx) ctx.close().catch(() => {});
    };
  }, [open, selected]);

  useEffect(() => {
    if (!open) return;
    const down = (e) => {
      if (inside(menuRef, e) || inside(langRef, e)) return;
      if (chevRef.current && chevRef.current.contains(e.target)) return;
      setOpen(false);
    };
    const key = (e) => { if (e.key === 'Escape') { if (showLang) setShowLang(false); else setOpen(false); } };
    const close = () => setOpen(false);
    document.addEventListener('mousedown', down);
    document.addEventListener('keydown', key);
    window.addEventListener('resize', close);
    return () => {
      document.removeEventListener('mousedown', down);
      document.removeEventListener('keydown', key);
      window.removeEventListener('resize', close);
    };
  }, [open, showLang]);

  const pick = (id) => {
    setSelected(id); window.__stoicMicId = id;
    try { localStorage.setItem('stoicMicId', id); } catch (e) {}
  };
  const pickLang = (code) => {
    setLang(code); window.__stoicMicLang = code;
    try { localStorage.setItem('stoicMicLang', code); } catch (e) {}
    setShowLang(false);
  };

  const isSel = (d, i) => selected ? d.deviceId === selected : (d.deviceId === 'default' || (i === 0 && !devices.some((x) => x.deviceId === 'default')));
  const langLabel = (LANGS.find((l) => l[1] === lang) || LANGS[0])[0];
  const shown = LANGS.filter((l) => l[0].toLowerCase().indexOf(q.trim().toLowerCase()) !== -1);

  const btn = { display: 'flex', alignItems: 'center', justifyContent: 'center', border: 'none', color, cursor: 'pointer', transition: 'background 120ms ease' };

  return (
    <div style={{ display: 'flex', alignItems: 'center' }}>
      <button
        onClick={onToggle}
        aria-label="Voice dictation"
        title={active ? 'Stop dictation' : 'Dictate'}
        style={{ ...btn, width: 34, height: 34, borderRadius: '50%', background: active ? hoverBg : 'transparent' }}
        onMouseEnter={(e) => { if (!active) e.currentTarget.style.background = hoverBg; }}
        onMouseLeave={(e) => { if (!active) e.currentTarget.style.background = 'transparent'; }}
      >
        <MicSvg size={20} />
      </button>
      <button
        ref={chevRef}
        onClick={openMenu}
        aria-label="Microphone settings"
        title="Microphone settings"
        style={{ ...btn, width: 18, height: 28, borderRadius: 8, marginLeft: -4, background: open ? hoverBg : 'transparent' }}
        onMouseEnter={(e) => (e.currentTarget.style.background = hoverBg)}
        onMouseLeave={(e) => (e.currentTarget.style.background = open ? hoverBg : 'transparent')}
      >
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      {open && (
        <ShadowPortal>
          <div
            ref={menuRef}
            className="pop"
            onClick={(e) => e.stopPropagation()}
            style={{
              position: 'fixed', left: place.left,
              top: place.top != null ? place.top : 'auto',
              bottom: place.bottom != null ? place.bottom : 'auto',
              width: 300, maxHeight: place.maxH, display: 'flex', flexDirection: 'column',
              borderRadius: 16, padding: 6,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', flexShrink: 0 }}>
              <span className="muted" style={{ display: 'flex' }}><MicSvg size={15} /></span>
              <div className="track" style={{ flex: 1, height: 4, borderRadius: 2, overflow: 'hidden' }}>
                <div className="fill" style={{ width: (level * 100) + '%', height: '100%', borderRadius: 2, transition: 'width 90ms linear' }} />
              </div>
            </div>
            <div style={{ flex: '1 1 auto', minHeight: 0, overflowY: 'auto' }}>
              {devices.length === 0 ? (
                <div className="muted" style={{ padding: '8px 10px', fontSize: 13 }}>Allow microphone access to see devices</div>
              ) : devices.map((d, i) => (
                <button key={d.deviceId + i} className="item" onClick={() => pick(d.deviceId)}>
                  <span style={{ flex: 1 }}>{d.label || ('Microphone ' + (i + 1))}</span>
                  {isSel(d, i) ? <Check size={16} className="acc" /> : null}
                </button>
              ))}
            </div>
            <div style={{ flexShrink: 0 }}>
              <div className="line" style={{ height: 1, margin: '6px 4px' }} />
              <div className="muted" style={{ padding: '2px 10px', fontSize: 10.5, wordBreak: 'break-all' }}>{dbg}</div>
              <div className="muted" style={{ padding: '4px 10px', fontSize: 12.5 }}>Dictation settings</div>
              <button className="item" onClick={openLang} style={{ background: showLang ? 'rgba(255,255,255,0.06)' : undefined }}>
                <span style={{ flex: 1 }}>Language</span>
                <span className="muted" style={{ fontSize: 13 }}>{langLabel}</span>
                <ChevronRight size={15} className="muted" />
              </button>
            </div>
          </div>
          {showLang && (
            <div
              ref={langRef}
              className="pop"
              onClick={(e) => e.stopPropagation()}
              style={{ position: 'fixed', left: langPos.left, top: langPos.top, width: 280, height: langPos.H, display: 'flex', flexDirection: 'column', borderRadius: 16, overflow: 'hidden' }}
            >
              <div style={{ padding: '12px 14px', flexShrink: 0, borderBottom: '1px solid rgba(255,255,255,0.10)' }}>
                <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search languages" />
              </div>
              <div style={{ flex: 1, minHeight: 0, overflowY: 'auto', padding: 6 }}>
                {shown.length === 0 ? (
                  <div className="muted" style={{ padding: '8px 10px', fontSize: 13 }}>No match</div>
                ) : shown.map((l) => (
                  <button key={l[0]} className="item" onClick={() => pickLang(l[1])}>
                    <span style={{ flex: 1 }}>{l[0]}</span>
                    {l[1] === lang ? <Check size={16} className="acc" /> : null}
                  </button>
                ))}
              </div>
            </div>
          )}
        </ShadowPortal>
      )}
    </div>
  );
}