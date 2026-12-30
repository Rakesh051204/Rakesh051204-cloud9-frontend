import { useEffect, useRef, useState } from 'react';

const STYLES = { Warm: [0.98, 1.05], Calm: [0.88, 0.98], Lively: [1.1, 1.12] };

const clean = (t) => String(t || '')
  .replace(/https?:\/\/\S+|www\.\S+/g, '')
  .replace(/\[[^\]]{0,60}\]/g, '')
  .replace(/\b[\w.-]+\s?\+\d+\b/g, '')
  .replace(/\b[\w-]+(\.[\w-]+)*\.(com|org|net|ai|io|in)\b/gi, '')
  .replace(/[*#_`>|]+/g, ' ')
  .replace(/\.{3}|\u2026/g, '.')
  .replace(/\s+/g, ' ')
  .trim();

function blocksFrom(start) {
  let panel = start;
  while (panel.parentElement && panel.offsetHeight < window.innerHeight * 0.7) panel = panel.parentElement;
  return [...panel.querySelectorAll('h1,h2,h3,h4,p,li')]
    .filter((n) => n.offsetParent && !n.closest('button,a,nav') && !n.parentElement.closest('p,li'))
    .map((n) => {
      const copy = n.cloneNode(true);
      copy.querySelectorAll('button,sup,img,svg,pre,code,[class*="pill"],[class*="cite"]').forEach((x) => x.remove());
      return { n, text: clean(copy.textContent) };
    })
    .filter((b) => b.text.length > 1 && !/^sources?$/i.test(b.text));
}

export default function ReadAloud() {
  const [playing, setPlaying] = useState(false);
  const [menu, setMenu] = useState(false);
  const [style, setStyle] = useState('Warm');
  const [voice, setVoice] = useState('');
  const [voices, setVoices] = useState([]);
  const ref = useRef(null);
  const run = useRef(0);
  const lit = useRef(null);

  const mark = (n) => {
    if (lit.current) lit.current.style.background = '';
    lit.current = n;
    if (n) {
      n.style.background = 'rgba(124,131,219,.18)';
      n.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  };
  const stop = () => {
    run.current += 1;
    window.speechSynthesis.cancel();
    mark(null);
    setPlaying(false);
  };

  useEffect(() => {
    const load = () => setVoices(window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en')));
    load();
    window.speechSynthesis.addEventListener('voiceschanged', load);
    return () => { window.speechSynthesis.removeEventListener('voiceschanged', load); stop(); };
  }, []);

  const play = () => {
    stop();
    const list = blocksFrom(ref.current);
    if (!list.length) return;
    const mine = run.current;
    const chosen = voices.find((v) => v.name === voice)
      || voices.find((v) => /aria|jenny|sonia|neerja/i.test(v.name))
      || voices.find((v) => /female|zira|samantha|natural/i.test(v.name));
    const queue = list.flatMap((b) => (b.text.match(/[^.!?]+[.!?]*/g) || [b.text]).map((s) => ({ n: b.n, s: s.trim() })).filter((x) => x.s));
    const next = (i) => {
      if (mine !== run.current) return;
      if (i >= queue.length) { mark(null); setPlaying(false); return; }
      const u = new SpeechSynthesisUtterance(queue[i].s);
      if (chosen) u.voice = chosen;
      [u.rate, u.pitch] = STYLES[style];
      u.onstart = () => { if (mine === run.current && lit.current !== queue[i].n) mark(queue[i].n); };
      u.onend = () => next(i + 1);
      u.onerror = () => { if (mine === run.current) stop(); };
      window.speechSynthesis.speak(u);
    };
    setPlaying(true);
    next(0);
  };

  const btn = { border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 2, padding: 6, borderRadius: 8 };
  return (
    <span ref={ref} style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', color: playing ? '#7C83DB' : '#9ca3af' }}>
      <button type="button" style={btn} onClick={playing ? stop : play} title={playing ? 'Stop' : 'Listen'}>
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
          <rect x="3" y="14" width="4.5" height="6.5" rx="2" />
          <rect x="16.5" y="14" width="4.5" height="6.5" rx="2" />
        </svg>
        {playing && <span style={{ fontSize: 12 }}>Stop</span>}
      </button>
      <button type="button" style={{ ...btn, padding: '6px 2px', fontSize: 10 }} onClick={() => setMenu(!menu)} title="Voice style">{'\u25BC'}</button>
      {menu && (
        <span style={{ position: 'absolute', top: '100%', right: 0, zIndex: 60, width: 220, display: 'flex', flexDirection: 'column', gap: 6, padding: 10, borderRadius: 12, background: '#1f1f1e', color: '#fff', border: '1px solid rgba(255,255,255,.15)', fontSize: 12.5 }}>
          <span style={{ display: 'flex', gap: 4 }}>
            {Object.keys(STYLES).map((s) => (
              <button key={s} type="button" onClick={() => { setStyle(s); stop(); }} style={{ ...btn, flex: 1, justifyContent: 'center', background: s === style ? 'rgba(124,131,219,.35)' : 'rgba(255,255,255,.08)' }}>{s}</button>
            ))}
          </span>
          <select value={voice} onChange={(e) => { setVoice(e.target.value); stop(); }} style={{ background: '#1f1f1e', color: '#fff', border: '1px solid rgba(255,255,255,.2)', borderRadius: 8, padding: 5, width: '100%' }}>
            <option value="">Best female voice</option>
            {voices.map((v) => <option key={v.name} value={v.name}>{v.name}</option>)}
          </select>
        </span>
      )}
    </span>
  );
}