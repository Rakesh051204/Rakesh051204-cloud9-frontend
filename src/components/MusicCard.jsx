import React, { useEffect, useLayoutEffect, useMemo, useRef, useState, useCallback } from 'react';

const API_BASE = (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) ? 'http://localhost:3001' : '';
const isYt = (u) => /ytimg\.com|youtube\.com/i.test(String(u || ''));
const hiRes = (u, size = '600x600bb') => String(u || '').replace(/\/\d+x\d+bb\.(jpg|png|webp)/i, `/${size}.$1`);
const ytSearch = (t) => `https://www.youtube.com/results?search_query=${encodeURIComponent(`${(t && t.title) || ''} ${(t && t.artist) || ''} official audio`.trim())}`;
const ytm = (id) => `https://music.youtube.com/watch?v=${id}`;
const spot = (t) => `https://open.spotify.com/search/${encodeURIComponent(`${(t && t.title) || ''} ${(t && t.artist) || ''}`.trim())}`;
const fmtDur = (ms) => { if (!ms || ms < 1000) return ''; const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const fmtSec = (s) => { if (!s || !isFinite(s)) return '0:00'; const v = Math.floor(s); return Math.floor(v / 60) + ':' + String(v % 60).padStart(2, '0'); };
const cleanQuery = (s) => String(s || '').replace(/^(please\s+)?(play|put on|queue up|queue)\s+/i, '').replace(/\b(playlist|score|soundtrack|ost|original|motion picture|songs?|music|theme|album|mix|hits?|official|audio)\b/gi, ' ').replace(/\s+/g, ' ').trim();

function useInvertCounter() {
  const ref = useRef(null);
  const [flt, setFlt] = useState('none');
  useLayoutEffect(() => {
    const measure = () => {
      let n = 0;
      let el = ref.current ? ref.current.parentElement : document.body;
      while (el) {
        const f = getComputedStyle(el).filter || '';
        const m = f.match(/invert\(([^)]+)\)/i);
        if (m && parseFloat(m[1]) >= 0.5) n++;
        el = el.parentElement;
      }
      const next = n % 2 ? 'invert(1) hue-rotate(180deg)' : 'none';
      setFlt((old) => (old === next ? old : next));
    };
    measure();
    const t = setTimeout(measure, 200);
    return () => clearTimeout(t);
  }, []);
  return [ref, flt];
}

function Art({ src, fallback, alt = '', className, style }) {
  const artCands = useMemo(() => {
    const o = [];
    const add = (u) => { if (u && !isYt(u) && !o.includes(u)) o.push(u); };
    [src, fallback].forEach((u) => {
      /* 600x600bb-first */ if (u && /\d+x\d+bb/.test(u)) add(u.replace(/\d+x\d+bb/, '600x600bb'));
      add(u);
      if (u && /\d+x\d+bb/.test(u)) {
        add(u.replace(/\d+x\d+bb/, '300x300bb'));
        add(u.replace(/\d+x\d+bb/, '100x100bb'));
      }
    });
    return o;
  }, [src, fallback]);
  const [i, setI] = useState(0);
  const key = artCands.join('|');
  useEffect(() => { setI(0); }, [key]);
  const s = artCands[i];
  if (!s) return <div className={className} style={{ ...style, background: 'linear-gradient(135deg,#1e293b,#090b10)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'rgba(255,255,255,.35)', fontSize: 20 }} aria-hidden="true">{'\u266B'}</div>;
  return (
    <img
      key={s}
      src={s}
      alt={alt}
      loading="eager"
      referrerPolicy="no-referrer"
      className={className}
      style={style}
      onError={() => setI((x) => x + 1)}
    />
  );
}

async function fetchItunesPlaylist(term) {
  const ar = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=album&limit=8&country=US`, { signal: AbortSignal.timeout(9000) });
  const ad = await ar.json();
  const albums = (ad.results || []).filter((x) => x.collectionId);
  const album = albums.find((x) => /soundtrack|score|motion picture|original/i.test((x.collectionName || '') + ' ' + (x.primaryGenreName || ''))) || albums.find((x) => !/- Single/i.test(x.collectionName || '')) || albums[0];
  if (!album) return null;
  const lr = await fetch(`https://itunes.apple.com/lookup?id=${album.collectionId}&entity=song&limit=15&country=US`, { signal: AbortSignal.timeout(9000) });
  const ld = await lr.json();
  let songs = (ld.results || []).filter((x) => x.wrapperType === 'track' && x.trackName && x.previewUrl);
  const cover = hiRes(album.artworkUrl100 || (songs[0] && songs[0].artworkUrl100), '600x600bb');
  if (songs.length < 5) {
    const seen = new Set(songs.map((t) => (t.trackName + ' ' + (t.artistName || '')).toLowerCase()));
    const expand = [];
    if (album.artistName) expand.push(`${album.artistName} top songs`);
    if (term) expand.push(term);
    for (const q of expand) {
      if (songs.length >= 8) break;
      try {
        const sr = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&entity=song&limit=12&country=US`, { signal: AbortSignal.timeout(8000) });
        const sd = await sr.json();
        for (const t of (sd.results || []).filter((x) => x.trackName && x.previewUrl)) {
          const k = (t.trackName + ' ' + (t.artistName || '')).toLowerCase();
          if (seen.has(k)) continue;
          seen.add(k);
          songs.push(t);
          if (songs.length >= 8) break;
        }
      } catch (e) {}
    }
  }
  if (!songs.length) return null;
  const tracks = songs.slice(0, 8).map((t) => ({
    title: t.trackName,
    artist: t.artistName || album.artistName || '',
    duration: fmtDur(t.trackTimeMillis),
    thumb: hiRes(t.artworkUrl100 || album.artworkUrl100, '600x600bb') || cover,
    preview: t.previewUrl || '',
    id: '',
  }));
  return {
    title: String(album.collectionName || term).replace(/\s*-\s*Single$/i, '').trim(),
    subtitle: /soundtrack|score|motion picture|original/i.test((album.collectionName || '') + ' ' + (album.primaryGenreName || '')) ? 'SOUNDTRACK' : 'PLAYLIST',
    description: (album.artistName ? 'By ' + album.artistName + ' · ' : '') + 'Official album artwork and verified tracks.',
    artist: album.artistName || '',
    cover: cover || tracks[0].thumb,
    banner: cover || tracks[0].thumb,
    tracks,
  };
}

export default function MusicCard({ data }) {
  const d = data || {};
  const rawTracks = useMemo(() => (Array.isArray(d.tracks) ? d.tracks.filter(Boolean) : []), [d.tracks]);
  const needsUpgrade = useMemo(() => {
    const badCover = !d.cover || isYt(d.cover);
    const badThumbs = rawTracks.some((t) => !t.thumb || isYt(t.thumb));
    const noPreview = rawTracks.every((t) => !t.preview);
    const tooFew = rawTracks.length < 4;
    const isSingleTitle = /- Single/i.test(d.title || '');
    return badCover || badThumbs || noPreview || tooFew || isSingleTitle;
  }, [d.cover, d.title, rawTracks]);

  const [upgraded, setUpgraded] = useState(null);
  const [loadingArt, setLoadingArt] = useState(needsUpgrade);

  useEffect(() => {
    let alive = true;
    if (!needsUpgrade) { setLoadingArt(false); return; }
    (async () => {
      const base = cleanQuery(d.title) || cleanQuery(rawTracks[0]?.title) || d.title || 'soundtrack';
      const artist = rawTracks[0]?.artist || d.artist || '';
      const term = (base + (artist ? ' ' + artist : '')).trim();
      let result = null;
      try {
        const r = await fetch(`${API_BASE}/api/music/search?q=${encodeURIComponent(term)}`, { signal: AbortSignal.timeout(9000) });
        if (r.ok) {
          const j = await r.json();
          if (j && Array.isArray(j.tracks) && j.tracks.length >= 4 && j.cover && !isYt(j.cover)) result = j;
        }
      } catch (e) {}
      if (!result) { try { result = await fetchItunesPlaylist(term); } catch (e) {} }
      if (!result) { try { result = await fetchItunesPlaylist(base); } catch (e) {} }
      if (alive) {
        if (result) {
          setUpgraded({
            ...result,
            cover: hiRes(result.cover, '600x600bb'),
            banner: hiRes(result.banner || result.cover, '600x600bb'),
            tracks: result.tracks.map((t) => ({
              ...t,
              thumb: t.thumb && !isYt(t.thumb) ? hiRes(t.thumb, '600x600bb') : hiRes(result.cover, '600x600bb'),
            })),
          });
        }
        setLoadingArt(false);
      }
    })();
    return () => { alive = false; };
  }, [needsUpgrade, d.title, d.artist, rawTracks]);

  const activeData = upgraded || d;
  const tracks = useMemo(() => (Array.isArray(activeData.tracks) ? activeData.tracks.filter((t) => t && (t.preview || t.id || t.title)) : []), [activeData.tracks]);

  const [idx, setIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [curTime, setCurTime] = useState(0);
  const [dur, setDur] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [volume, setVolume] = useState(1);
  const [rootRef, invFilter] = useInvertCounter();
  const audioRef = useRef(null);

  const safeIdx = Math.min(idx, Math.max(0, tracks.length - 1));
  const cur = tracks[safeIdx] || {};

  const cover = useMemo(() => {
    const pool = [activeData.cover, activeData.banner, ...tracks.map((t) => t.thumb)].filter(Boolean);
    const official = pool.find((u) => !isYt(u));
    return official ? hiRes(official, '600x600bb') : '';
  }, [activeData.cover, activeData.banner, tracks]);

  const getTrackArt = useCallback((t) => {
    if (t && t.thumb && !isYt(t.thumb)) return hiRes(t.thumb, '600x600bb');
    if (cover) return cover;
    return '';
  }, [cover]);

  const playTrack = useCallback((i) => {
    const t = tracks[i];
    if (!t) return;
    setIdx(i);
    setPlaying(true);
    setCurTime(0);
    setDur(0);
    const a = audioRef.current;
    if (a && t.preview) {
      try { a.pause(); } catch (e) {}
      a.src = t.preview;
      a.volume = volume;
      try { a.currentTime = 0; } catch (e) {}
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    }
  }, [tracks, volume]);

  const togglePlay = useCallback(() => {
    if (!cur) return;
    const a = audioRef.current;
    if (playing) {
      setPlaying(false);
      if (a) { try { a.pause(); } catch (e) {} }
      return;
    }
    if (cur.preview && a) {
      if (!a.src || !a.src.includes(cur.preview.slice(-20))) { a.src = cur.preview; a.volume = volume; }
      setPlaying(true);
      const p = a.play();
      if (p && p.catch) p.catch(() => {});
    }
  }, [cur, playing, volume]);

  const nextTrack = useCallback(() => {
    if (!tracks.length) return;
    let n;
    if (shuffle && tracks.length > 1) {
      do { n = Math.floor(Math.random() * tracks.length); } while (n === safeIdx);
    } else {
      n = (safeIdx + 1) % tracks.length;
    }
    playTrack(n);
  }, [tracks, shuffle, safeIdx, playTrack]);

  const prevTrack = useCallback(() => {
    if (!tracks.length) return;
    const n = (safeIdx - 1 + tracks.length) % tracks.length;
    playTrack(n);
  }, [tracks, safeIdx, playTrack]);

  if (loadingArt) {
    return (
      <div ref={rootRef} style={{ filter: invFilter, margin: '14px 0', width: '100%', maxWidth: 720, minWidth: 0, boxSizing: 'border-box' }}>
        <div style={{ background: '#0a0b0e', borderRadius: 18, padding: 18, border: '1px solid rgba(255,255,255,.1)', color: '#fff', display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ width: 72, height: 72, borderRadius: 12, background: 'linear-gradient(135deg,#1f2937,#0b0f19)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>♫</div>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 10.5, color: '#1ED760', fontWeight: 800, letterSpacing: '.12em' }}>LOADING OFFICIAL ALBUM ART</div>
            <div style={{ fontSize: 17, fontWeight: 800, marginTop: 3, overflowWrap: 'anywhere' }}>{d.title || 'Music'}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,.55)', marginTop: 2 }}>Fetching sharp soundtrack tracks...</div>
          </div>
        </div>
      </div>
    );
  }

  if (!tracks.length) return null;
  const hasOfficial = Boolean(cover && !isYt(cover));

  return (
    <div ref={rootRef} style={{ filter: invFilter, margin: '14px 0 30px', width: '100%', maxWidth: 720, minWidth: 0, boxSizing: 'border-box' }}>
      <style>{`
        .mc-card{position:relative;width:100%;max-width:100%;box-sizing:border-box;background:#0a0b0e;color:#fff;border-radius:20px;overflow:hidden;border:1px solid rgba(255,255,255,.10);box-shadow:0 18px 50px rgba(0,0,0,.45)}
        .mc-bg{position:absolute;inset:0;overflow:hidden;border-radius:20px;z-index:0;pointer-events:none}
        .mc-ambient{position:absolute;inset:-55px;background-size:cover;background-position:center;filter:blur(22px) brightness(.62) saturate(1.5);transform:scale(1.25);opacity:.95}
        .mc-shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,7,10,.10) 0%,rgba(8,9,12,.45) 38%,rgba(10,11,14,.92) 72%,#0a0b0e 100%)}
        .mc-inner{position:relative;z-index:2;width:100%;box-sizing:border-box}
        .mc-hero{display:flex;gap:20px;padding:22px 22px 14px;align-items:flex-end;flex-wrap:wrap;min-width:0}
        .mc-art-wrap{position:relative;flex-shrink:0}
        .mc-art{width:158px;height:158px;border-radius:14px;object-fit:cover;object-position:center;border:1px solid rgba(255,255,255,.16);box-shadow:0 6px 16px rgba(0,0,0,.55);display:block;background:#141820;filter:none;transform:none;image-rendering:auto}
        .mc-art-play{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;opacity:0;transition:opacity .15s;background:rgba(0,0,0,.35);border-radius:14px;cursor:pointer}
        .mc-art-wrap:hover .mc-art-play{opacity:1}
        .mc-art-play span{width:46px;height:46px;border-radius:50%;background:#1ED760;display:flex;align-items:center;justify-content:center;box-shadow:0 8px 20px rgba(0,0,0,.55)}
        .mc-meta{flex:1 1 220px;min-width:0}
        .mc-badges{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:6px}
        .mc-kicker{font-size:11px;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:#1ED760}
        .mc-tag{font-size:10px;font-weight:700;padding:2px 8px;border-radius:999px;background:rgba(255,255,255,.10);color:rgba(255,255,255,.85)}
        .mc-title{font-size:clamp(22px,3vw,32px);line-height:1.08;font-weight:800;letter-spacing:-.03em;margin:0 0 6px;overflow-wrap:anywhere;word-break:break-word}
        .mc-artist{font-size:14px;color:rgba(255,255,255,.84);font-weight:600;margin-bottom:4px}
        .mc-desc{font-size:13px;line-height:1.38;color:rgba(255,255,255,.62);max-width:460px}
        .mc-stats{font-size:12px;color:rgba(255,255,255,.52);margin-top:8px}
        .mc-controls{display:flex;align-items:center;gap:10px;padding:6px 22px 14px;flex-wrap:wrap}
        .mc-play{width:52px;height:52px;border-radius:50%;border:0;background:linear-gradient(135deg,#1ED760,#1DB954);cursor:pointer;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 26px rgba(30,215,96,.36);flex-shrink:0;transition:transform .12s}
        .mc-play:hover{transform:scale(1.06)}
        .mc-circle{width:38px;height:38px;border-radius:50%;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.06);color:#fff;cursor:pointer;display:flex;align-items:center;justify-content:center;flex-shrink:0}
        .mc-circle:hover{background:rgba(255,255,255,.14)}
        .mc-circle.on{border-color:rgba(30,215,96,.7);color:#1ED760;background:rgba(30,215,96,.12)}
        .mc-pill{border:1px solid rgba(255,255,255,.22);background:rgba(255,255,255,.05);color:#fff;border-radius:999px;padding:7px 13px;font-weight:700;font-size:12px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-decoration:none;white-space:nowrap}
        .mc-pill:hover{background:rgba(255,255,255,.14)}
        .mc-dock{display:flex;align-items:center;gap:12px;margin:0 16px 12px;padding:10px 12px;border-radius:14px;background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.10);flex-wrap:wrap}
        .mc-dock-art{width:44px;height:44px;border-radius:8px;object-fit:cover;flex-shrink:0;border:1px solid rgba(255,255,255,.12)}
        .mc-dock-info{min-width:120px;flex:1}
        .mc-dock-title{font-size:13.5px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .mc-dock-artist{font-size:11.5px;color:rgba(255,255,255,.6);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .mc-progress-wrap{flex:2 1 170px;min-width:120px}
        .mc-bar-row{display:flex;align-items:center;gap:8px}
        .mc-time{font-size:10.5px;color:rgba(255,255,255,.55);width:32px;text-align:right;font-variant-numeric:tabular-nums;flex-shrink:0}
        .mc-time.left{text-align:left}
        .mc-range{flex:1;height:4px;accent-color:#1ED760;cursor:pointer;min-width:0}
        .mc-eq{display:flex;align-items:flex-end;gap:2px;height:14px;width:22px;justify-content:center;flex-shrink:0}
        .mc-eq i{display:block;width:3px;border-radius:2px;background:#1ED760;animation:mcEq .8s ease-in-out infinite}
        .mc-eq i:nth-child(2){animation-delay:.15s}
        .mc-eq i:nth-child(3){animation-delay:.3s}
        @keyframes mcEq{0%,100%{height:4px}50%{height:14px}}
        .mc-list{padding:2px 10px 16px}
        .mc-head{display:flex;align-items:center;gap:12px;padding:6px 12px;font-size:10.5px;font-weight:700;letter-spacing:.09em;text-transform:uppercase;color:rgba(255,255,255,.45);border-bottom:1px solid rgba(255,255,255,.08);margin-bottom:4px}
        .mc-row{display:flex;align-items:center;gap:12px;padding:7px 12px;border-radius:10px;cursor:pointer;transition:background .12s;position:relative}
        .mc-row:hover{background:rgba(255,255,255,.08)}
        .mc-row.active{background:rgba(30,215,96,.13)}
        .mc-row.active::before{content:'';position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:3px;background:#1ED760}
        .mc-idx{width:22px;text-align:center;font-size:12.5px;color:rgba(255,255,255,.52);flex-shrink:0}
        .mc-row:hover .mc-idx{display:none}
        .mc-hover-play{display:none;width:22px;justify-content:center;flex-shrink:0;color:#fff}
        .mc-row:hover .mc-hover-play{display:flex}
        .mc-row:hover .mc-eq{display:none}
        .mc-thumb{width:52px;height:52px;border-radius:6px;object-fit:contain;flex-shrink:0;border:0;background:#111;image-rendering:auto}
        .mc-t{font-size:14px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .mc-a{font-size:12px;color:rgba(255,255,255,.58);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .mc-dur{font-size:12px;color:rgba(255,255,255,.5);flex-shrink:0}
        .mc-row:hover .mc-dur{display:none}
        .mc-row-actions{display:none;align-items:center;gap:6px;flex-shrink:0}
        .mc-row:hover .mc-row-actions{display:flex}
        @media (max-width:560px){ .mc-art{width:110px;height:110px} .mc-hero{padding:14px} .mc-controls{padding:4px 14px 12px} }
      `}</style>

      <div className="mc-card">
        <div className="mc-bg">
          {cover ? <div className="mc-ambient" style={{ backgroundImage: `url("${cover}")` }} /> : null}
          <div className="mc-shade" />
        </div>

        <div className="mc-inner">
          <div className="mc-hero">
            <div className="mc-art-wrap">
              <Art className="mc-art" src={cover} fallback={cover} alt={activeData.title || 'Album cover'} />
              <div className="mc-art-play" onClick={togglePlay} role="button" aria-label="Play">
                <span>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="#000">
                    {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4l13 8-13 8z" />}
                  </svg>
                </span>
              </div>
            </div>

            <div className="mc-meta">
              <div className="mc-badges">
                <span className="mc-kicker">{activeData.subtitle || 'PLAYLIST'}</span>
                {hasOfficial ? <span className="mc-tag">OFFICIAL ALBUM ART</span> : null}
              </div>
              <div className="mc-title">{activeData.title || 'Music'}</div>
              {cur.artist || activeData.artist ? <div className="mc-artist">{cur.artist || activeData.artist}</div> : null}
              {activeData.description ? <div className="mc-desc">{activeData.description}</div> : null}
              <div className="mc-stats">{tracks.length} tracks{tracks[safeIdx] ? ` · Now: ${tracks[safeIdx].title}` : ''}</div>
            </div>
          </div>

          <div className="mc-controls">
            <button type="button" className="mc-play" onClick={togglePlay} aria-label={playing ? 'Pause' : 'Play'}>
              <svg width="22" height="22" viewBox="0 0 24 24" fill="#000">
                {playing ? <path d="M6 5h4v14H6zM14 5h4v14h-4z" /> : <path d="M7 4l13 8-13 8z" />}
              </svg>
            </button>
            <button type="button" className="mc-circle" onClick={prevTrack} aria-label="Previous">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zM9.5 12l8.5 6V6z" /></svg>
            </button>
            <button type="button" className="mc-circle" onClick={nextTrack} aria-label="Next">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" /></svg>
            </button>
            <button type="button" className={`mc-circle ${shuffle ? 'on' : ''}`} onClick={() => setShuffle((v) => !v)} aria-label="Shuffle">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5" /></svg>
            </button>
            <button type="button" className={`mc-circle ${repeat ? 'on' : ''}`} onClick={() => setRepeat((v) => !v)} aria-label="Repeat">
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 1l4 4-4 4M3 11V9a4 4 0 014-4h14M7 23l-4-4 4-4M21 13v2a4 4 0 01-4 4H3" /></svg>
            </button>
            <a className="mc-pill" href={cur.id ? ytm(cur.id) : ytSearch(cur)} target="_blank" rel="noopener noreferrer">YouTube Music</a>
            <a className="mc-pill" href={spot(cur)} target="_blank" rel="noopener noreferrer">Open in Spotify</a>
          </div>

          <audio
            ref={audioRef}
            onTimeUpdate={(e) => setCurTime(e.currentTarget.currentTime || 0)}
            onLoadedMetadata={(e) => setDur(e.currentTarget.duration || 0)}
            onEnded={() => {
              if (repeat) {
                const a = audioRef.current;
                if (a) { a.currentTime = 0; a.play().catch(() => {}); }
              } else nextTrack();
            }}
            style={{ position: 'absolute', width: 0, height: 0, opacity: 0, pointerEvents: 'none' }}
          />

          {playing ? (
            <div className="mc-dock">
              <Art className="mc-dock-art" src={getTrackArt(cur)} fallback={cover} alt="" />
              <div className="mc-dock-info">
                <div className="mc-dock-title">{cur.title || 'Untitled'}</div>
                <div className="mc-dock-artist">{cur.artist || activeData.artist || 'Now Playing'}</div>
              </div>
              <span className="mc-eq" aria-hidden="true"><i /><i /><i /></span>
              <div className="mc-progress-wrap">
                <div className="mc-bar-row">
                  <span className="mc-time left">{fmtSec(curTime)}</span>
                  <input
                    className="mc-range"
                    type="range"
                    min="0"
                    max={dur || 30}
                    step="0.1"
                    value={curTime}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setCurTime(v);
                      if (audioRef.current) audioRef.current.currentTime = v;
                    }}
                  />
                  <span className="mc-time">{fmtSec(dur)}</span>
                </div>
              </div>
            </div>
          ) : null}

          <div className="mc-list">
            <div className="mc-head">
              <span style={{ width: 22, textAlign: 'center' }}>#</span>
              <span style={{ width: 44 }} />
              <span style={{ flex: 1 }}>Title</span>
              <span style={{ width: 70 }}>Artist</span>
              <span style={{ width: 40, textAlign: 'right' }}>Time</span>
            </div>
            {tracks.map((t, i) => {
              const active = i === safeIdx;
              return (
                <div key={(t.id || '') + '-' + i} className={`mc-row ${active ? 'active' : ''}`} onClick={() => (active ? togglePlay() : playTrack(i))}>
                  {active && playing ? <span className="mc-eq" aria-hidden="true"><i /><i /><i /></span> : <span className="mc-idx">{i + 1}</span>}
                  <span className="mc-hover-play" aria-hidden="true">
                    <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M7 4l13 8-13 8z" /></svg>
                  </span>
                  <Art className="mc-thumb" src={getTrackArt(t)} fallback={cover} alt="" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="mc-t" style={{ color: active ? '#1ED760' : '#fff' }}>{t.title || 'Untitled'}</div>
                    <div className="mc-a">{t.artist || activeData.artist || ''}</div>
                  </div>
                  <span className="mc-dur">{t.duration || ''}</span>
                  <span className="mc-row-actions">
                    <button
                      type="button"
                      className="mc-pill"
                      style={{ padding: '3px 8px', fontSize: 10.5 }}
                      onClick={(e) => { e.stopPropagation(); playTrack(i); }}
                    >
                      Play
                    </button>
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}