import { useMemo, useState, useEffect, useRef } from 'react';
import GeminiCodeBlock from './GeminiCodeBlock';
import TrailerModal from './TrailerModal';

const ENV = (typeof import.meta !== 'undefined' && import.meta.env) || {};
const API = ENV.VITE_API_URL || ENV.VITE_API_BASE_URL || ENV.VITE_API_BASE || ENV.VITE_BACKEND_URL || (typeof location !== 'undefined' && location.hostname === 'localhost' ? 'http://localhost:3001' : '');
const SOUND_OK = () => !!(typeof navigator !== 'undefined' && navigator.userActivation && navigator.userActivation.hasBeenActive);

const CSS = `
.mv{margin:14px 0;max-width:760px;color:#ececec;animation:mvIn .4s ease both}
.mv-title{font-size:13px;letter-spacing:.1em;text-transform:uppercase;color:#7C83DB;font-weight:700;margin:0 0 10px 2px}
.mv-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
.mv-c{background:#0b0b0c;border:1px solid rgba(255,255,255,.08);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;animation:mvIn .4s ease both}
.mv-p{height:290px;position:relative;display:flex;align-items:flex-end;padding:12px;overflow:hidden}
.mv-p img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:50% 0;opacity:0;transition:opacity .6s ease}
.mv-p img.on{opacity:1}
.mv-p:before{content:"";position:absolute;inset:0;z-index:1;background:linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,0) 55%)}
.mv-ini{position:absolute;top:8px;right:12px;font-size:56px;font-weight:800;color:rgba(255,255,255,.14);line-height:1;letter-spacing:-.04em}
.mv-lab{position:absolute;top:10px;left:10px;z-index:2;font-size:11.5px;padding:3px 9px;border-radius:999px;background:rgba(0,0,0,.6);backdrop-filter:blur(6px);color:#fff;border:1px solid rgba(255,255,255,.18)}
.mv-pt{position:relative;z-index:2;font-size:16px;font-weight:650;color:#fff;line-height:1.2}
.mv-b{padding:11px 13px 6px;flex:1}
.mv-m{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}
.mv-t{font-size:11.5px;padding:3px 9px;border-radius:999px;border:1px solid rgba(255,255,255,.12);color:#c4c4c8}
.mv-t.mood{border-color:rgba(124,131,219,.5);color:#b9bdf2}
.mv-w{font-size:13.5px;line-height:1.5;color:#b9b9bd}
.mv-clip{position:relative;aspect-ratio:16/10;margin:8px 8px 10px;border-radius:10px;overflow:hidden;background:#000;cursor:pointer;border:1px solid rgba(255,255,255,.1)}
.mv-clip>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.mv-host{position:absolute;inset:0;pointer-events:none;opacity:0;transition:opacity .3s}
.mv-clip.pv .mv-host{opacity:1}
.mv-host iframe{width:100%;height:100%;border:0;display:block}
.mv-clip-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:11.5px;color:#777;background:linear-gradient(100deg,#141414 30%,#1e1e1e 50%,#141414 70%);background-size:220% 100%;animation:mvSh 1.4s linear infinite}
.mv-play{position:absolute;left:50%;top:50%;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(0,0,0,.65);border:1px solid rgba(255,255,255,.4);color:#fff;font-size:13px;display:flex;align-items:center;justify-content:center;transition:transform .2s,opacity .2s;z-index:2;pointer-events:none}
.mv-clip:hover .mv-play{transform:scale(1.12)}
.mv-clip.pv .mv-play{opacity:0}
.mv-cl{position:absolute;left:7px;top:6px;z-index:2;font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(0,0,0,.65);color:#fff;pointer-events:none}
.mv-ctl{position:absolute;left:0;right:0;bottom:0;z-index:4;padding:14px 8px 6px;background:linear-gradient(to top,rgba(0,0,0,.85),rgba(0,0,0,0));cursor:default}
.mv-bar{height:4px;border-radius:2px;background:rgba(255,255,255,.28);cursor:pointer;position:relative;margin-bottom:5px}
.mv-bar:hover{height:6px;margin-bottom:4px}
.mv-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:2px;background:#7C83DB}
.mv-row{display:flex;align-items:center;gap:6px;color:#fff;font-size:10.5px}
.mv-ib{background:none;border:0;color:#fff;cursor:pointer;padding:2px;display:flex;align-items:center;opacity:.9}
.mv-ib:hover{opacity:1}
.mv-sp{flex:1}
.mv-vol{width:46px;height:3px;accent-color:#7C83DB;cursor:pointer}
.mv-f{display:flex;gap:8px;padding:8px 13px 13px}
.mv-btn{flex:1;text-align:center;text-decoration:none;background:transparent;border:1px solid rgba(255,255,255,.14);color:#ddd;border-radius:9px;padding:7px 8px;font-size:12.5px;cursor:pointer}
.mv-btn:hover{background:rgba(255,255,255,.06)}
.mv-btn.on{background:rgba(124,131,219,.18);border-color:#7C83DB;color:#fff}
.mv-bm{position:absolute;top:8px;right:8px;z-index:3;width:30px;height:30px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.55);backdrop-filter:blur(6px);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}.mv-bm:hover{background:rgba(0,0,0,.8)}.mv-bm.on{color:#7C83DB;border-color:#7C83DB}
@keyframes mvIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes mvSh{from{background-position:120% 0}to{background-position:-120% 0}}
`;

function parse(code) {
  const ok = (o) => (o && typeof o === 'object' && Array.isArray(o.picks) && o.picks.length ? o : null);
  try { return ok(JSON.parse(code)); } catch (e) {}
  const s = code.indexOf('{');
  const e = code.lastIndexOf('}');
  if (s >= 0 && e > s) { try { return ok(JSON.parse(code.slice(s, e + 1))); } catch (x) {} }
  return null;
}
function hue(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h; }
function loadList() { try { return JSON.parse(localStorage.getItem('stoic_watchlist') || '[]') || []; } catch (e) { return []; } }
const fmt = (s) => { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

/* ---------- poster: Apple movie search first, Wikipedia second ---------- */
const posterCache = {};
const yearOf = (d) => { const m = /(\d{4})/.exec(String(d || '')); return m ? Number(m[1]) : 0; };
async function findPoster(name, year) {
  try {
    const r = await fetch('https://itunes.apple.com/search?media=movie&entity=movie&limit=6&term=' + encodeURIComponent(name));
    const j = await r.json();
    const list = (j && j.results) || [];
    const y = Number(year) || 0;
    const pick = (y && list.find((x) => Math.abs(yearOf(x.releaseDate) - y) <= 1)) || list[0];
    if (pick && pick.artworkUrl100) return pick.artworkUrl100.replace(/\d+x\d+bb/, '400x600bb');
  } catch (e) {}
  try {
    const q = encodeURIComponent(name + ' ' + (year || '') + ' film');
    const r = await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&list=search&srlimit=1&srsearch=' + q);
    const j = await r.json();
    const t = j && j.query && j.query.search && j.query.search[0] && j.query.search[0].title;
    if (t) {
      const r2 = await fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(t.replace(/ /g, '_')));
      const j2 = await r2.json();
      if (j2 && j2.thumbnail && j2.thumbnail.source) return j2.thumbnail.source;
    }
  } catch (e) {}
  return '';
}
function usePoster(name, year) {
  const key = name + '|' + (year || '');
  const [url, setUrl] = useState('');
  useEffect(() => {
    let dead = false;
    if (!posterCache[key]) posterCache[key] = findPoster(name, year);
    posterCache[key].then((u) => { if (!dead) setUrl(u || ''); });
    return () => { dead = true; };
  }, [key]);
  return url;
}

/* ---------- trailer lookup ---------- */
const trailerCache = {};
function mk(id) { return { id: id, embed: 'https://www.youtube.com/embed/' + id, thumb: 'https://i.ytimg.com/vi/' + id + '/hqdefault.jpg' }; }
function useTrailer(q, preset) {
  const [t, setT] = useState(preset || trailerCache[q] || null);
  useEffect(() => {
    if (t) return undefined;
    let dead = false;
    fetch(API + '/api/trailer?q=' + encodeURIComponent(q))
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j && j.id) { trailerCache[q] = j; if (!dead) setT(j); } })
      .catch(() => {});
    return () => { dead = true; };
  }, [q]);
  return t;
}

/* ---------- YouTube player API ---------- */
let ytLoading = null;
function loadYT() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (ytLoading) return ytLoading;
  ytLoading = new Promise((resolve) => {
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => { try { if (prev) prev(); } catch (e) {} resolve(window.YT); };
    const s = document.createElement('script');
    s.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(s);
  });
  return ytLoading;
}
let savedVol = 80;

const IcPlay = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>;
const IcPause = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M6 4h4v16H6zM14 4h4v16h-4z" /></svg>;
const IcVol = ({ m }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 5L6 9H2v6h4l5 4z" fill="currentColor" />
    {m ? <><path d="M23 9l-6 6" /><path d="M17 9l6 6" /></> : <><path d="M15.5 8.5a5 5 0 010 7" /><path d="M19 5a10 10 0 010 14" /></>}
  </svg>
);

function Clip({ tr, name, onOpen, suspended }) {
  const host = useRef(null);
  const pl = useRef(null);
  const hov = useRef(false);
  const timer = useRef(null);
  const [hot, setHot] = useState(false);
  const [over, setOver] = useState(false);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(!SOUND_OK());
  const [vol, setVol] = useState(savedVol);
  const [cur, setCur] = useState(0);
  const [dur, setDur] = useState(0);

  useEffect(() => {
    if (!hot || pl.current || !tr) return undefined;
    let dead = false;
    loadYT().then((YT) => {
      if (dead || !host.current || pl.current) return;
      const el = document.createElement('div');
      host.current.appendChild(el);
      pl.current = new YT.Player(el, {
        videoId: tr.id, width: '100%', height: '100%',
        playerVars: { autoplay: 1, controls: 0, modestbranding: 1, rel: 0, playsinline: 1, disablekb: 1, fs: 0, iv_load_policy: 3, start: 20 },
        events: {
          onReady: (e) => {
            setReady(true);
            setDur(e.target.getDuration() || 0);
            e.target.setVolume(savedVol);
            if (SOUND_OK()) { e.target.unMute(); setMuted(false); } else { e.target.mute(); setMuted(true); }
            if (hov.current) e.target.playVideo(); else e.target.pauseVideo();
          },
          onAutoplayBlocked: (e) => { e.target.mute(); setMuted(true); e.target.playVideo(); },
          onStateChange: (e) => { setPlaying(e.data === 1); if (e.data === 1) setDur(e.target.getDuration() || 0); },
        },
      });
    });
    return () => { dead = true; };
  }, [hot, tr]);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => { try { setCur(pl.current.getCurrentTime()); } catch (e) {} }, 300);
    return () => clearInterval(id);
  }, [playing]);

  useEffect(() => { if (suspended && pl.current && ready) { try { pl.current.pauseVideo(); } catch (e) {} } }, [suspended, ready]);
  useEffect(() => () => { clearTimeout(timer.current); try { if (pl.current) pl.current.destroy(); } catch (e) {} }, []);

  const enter = () => {
    if (!tr || suspended) return;
    hov.current = true; setOver(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => { setHot(true); if (pl.current && ready) { try { pl.current.playVideo(); } catch (e) {} } }, 300);
  };
  const leave = () => {
    hov.current = false; setOver(false);
    clearTimeout(timer.current);
    if (pl.current && ready) { try { pl.current.pauseVideo(); } catch (e) {} }
  };
  const togglePlay = () => { if (!pl.current) return; try { if (playing) pl.current.pauseVideo(); else pl.current.playVideo(); } catch (e) {} };
  const toggleMute = () => {
    if (!pl.current) return;
    try {
      if (muted) { pl.current.unMute(); if (vol === 0) { setVol(60); savedVol = 60; pl.current.setVolume(60); } setMuted(false); }
      else { pl.current.mute(); setMuted(true); }
    } catch (e) {}
  };
  const onVol = (e) => {
    const v = Number(e.target.value);
    setVol(v); savedVol = v;
    if (!pl.current) return;
    try { pl.current.setVolume(v); if (v > 0 && muted) { pl.current.unMute(); setMuted(false); } } catch (x) {}
  };
  const seek = (e) => {
    if (!pl.current || !dur) return;
    const r = e.currentTarget.getBoundingClientRect();
    const t = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * dur;
    try { pl.current.seekTo(t, true); setCur(t); } catch (x) {}
  };

  return (
    <div className={'mv-clip' + (hot && playing ? ' pv' : '')} onMouseEnter={enter} onMouseLeave={leave} onClick={onOpen} title="Click to open the trailer">
      {tr ? <img src={tr.thumb} alt={name + ' trailer'} referrerPolicy="no-referrer" /> : <div className="mv-clip-ph">Finding trailer...</div>}
      <div className="mv-host" ref={host} />
      <span className="mv-play">&#9654;</span>
      
      {hot && ready && over ? (
        <div className="mv-ctl" onClick={(e) => e.stopPropagation()}>
          <div className="mv-bar" onClick={seek}><i style={{ width: (dur ? Math.min(100, (cur / dur) * 100) : 0) + '%' }} /></div>
          <div className="mv-row">
            <button type="button" className="mv-ib" onClick={togglePlay} title={playing ? 'Pause' : 'Play'}>{playing ? <IcPause /> : <IcPlay />}</button>
            <span>{fmt(cur)} / {fmt(dur)}</span>
            <span className="mv-sp" />
            <button type="button" className="mv-ib" onClick={toggleMute} title={muted ? 'Unmute' : 'Mute'}><IcVol m={muted || vol === 0} /></button>
            <input className="mv-vol" type="range" min="0" max="100" value={muted ? 0 : vol} onChange={onVol} title="Volume" />
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Card({ p, i, on, toggle }) {
  const name = String(p.t || p.title || '');
  const h = hue(name);
  const ini = name.replace(/^(the|a|an)\s+/i, '').charAt(0).toUpperCase();
  const poster = usePoster(name, p.y);
  const q = name + ' ' + (p.y || '') + ' official trailer';
  const tr = useTrailer(q, p.yt ? mk(p.yt) : null);
  const [img, setImg] = useState(false);
  const [vid, setVid] = useState('');

  const openTrailer = () => {
    if (tr) { setVid(tr.embed); return; }
    window.open('https://www.youtube.com/results?search_query=' + encodeURIComponent(q), '_blank', 'noopener');
  };

  return (
    <div className="mv-c" style={{ animationDelay: (i * 0.08) + 's' }}>
      <div className="mv-p" style={{ background: 'linear-gradient(145deg,hsl(' + h + ',55%,30%),hsl(' + ((h + 50) % 360) + ',60%,14%))' }}>
        {!img ? <span className="mv-ini">{ini}</span> : null}
        {poster ? <img className={img ? 'on' : ''} src={poster} alt={name} referrerPolicy="no-referrer" onLoad={() => setImg(true)} onError={() => setImg(false)} /> : null}
        {p.y ? <span className="mv-lab">{String(p.y)}</span> : null}
        <button type="button" className={'mv-bm' + (on ? ' on' : '')} onClick={() => toggle(name)} title={on ? 'Saved' : 'Save to watchlist'}><svg width="15" height="15" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 3h12v18l-6-4-6 4z" /></svg></button>
        <span className="mv-pt">{name}</span>
      </div>
      <div className="mv-b">
        <div className="mv-m">
          {p.g ? <span className="mv-t">{String(p.g)}</span> : null}
          {p.mood ? <span className="mv-t mood">{String(p.mood)}</span> : null}
        </div>
        <div className="mv-w">{String(p.why || '')}</div>
      </div>
      <Clip tr={tr} name={name} onOpen={openTrailer} suspended={!!vid} />
      
      {vid ? <TrailerModal embed={vid} title={name + (p.y ? ' (' + p.y + ')' : '') + ' - Trailer'} onClose={() => setVid('')} /> : null}
    </div>
  );
}

export default function MoviesCard({ code = '' }) {
  const data = useMemo(() => parse(code), [code]);
  const [list, setList] = useState(loadList);
  if (!data) return <GeminiCodeBlock language="json" code={code} />;

  const toggle = (name) => {
    const n = list.includes(name) ? list.filter((x) => x !== name) : list.concat(name);
    setList(n);
    try { localStorage.setItem('stoic_watchlist', JSON.stringify(n)); } catch (e) {}
  };

  return (
    <div className="mv">
      <style>{CSS}</style>
      <div className="mv-title">{String(data.title || 'Tonight\u2019s picks')}</div>
      <div className="mv-grid">
        {data.picks.map((p, i) => (
          <Card key={i} p={p} i={i} on={list.includes(String(p.t || p.title || ''))} toggle={toggle} />
        ))}
      </div>
    </div>
  );
}