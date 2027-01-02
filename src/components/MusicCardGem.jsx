import React, { useState, useEffect, useRef, useLayoutEffect } from 'react';
import MusicCard from './MusicCard';

const hi = (u) => (u ? String(u).replace(/\d+x\d+bb/, '600x600bb') : '');
const goodCover = (u) => /mzstatic\.com|dzcdn\.net|scdn\.co/i.test(String(u || ''));

export default function MusicCardGem({ data }) {
  const rootRef = useRef(null);
  const [inv, setInv] = useState('none');
  const [open, setOpen] = useState(false);
  const tracks = data && Array.isArray(data.tracks) ? data.tracks : [];
  const baseTitle = (data && data.title) || 'Music';
  const baseArtist = (data && data.artist) || (tracks[0] && tracks[0].artist) || '';
  const [meta, setMeta] = useState({
    title: baseTitle,
    artist: baseArtist,
    year: (data && data.year) || '',
    cover: goodCover(data && data.cover) ? hi(data.cover) : ''
  });

  useLayoutEffect(() => {
    let el = rootRef.current;
    while (el) {
      const f = getComputedStyle(el).filter;
      if (f && f !== 'none' && /invert/.test(f)) { setInv(f); return; }
      el = el.parentElement;
    }
  }, []);

  useEffect(() => {
    let dead = false;
    const q = (baseTitle + ' ' + baseArtist).trim();
    fetch('https://itunes.apple.com/search?term=' + encodeURIComponent(q) + '&entity=album&limit=8&country=US', { signal: AbortSignal.timeout(9000) })
      .then((r) => r.json())
      .then((d) => {
        const list = (d.results || []).filter((x) => x.collectionId && x.artworkUrl100);
        const pick = list.find((x) => /soundtrack|motion picture|original/i.test(x.collectionName || '')) || list[0];
        if (!pick || dead) return;
        setMeta({
          title: pick.collectionName || baseTitle,
          artist: pick.artistName || baseArtist,
          year: (pick.releaseDate || '').slice(0, 4),
          cover: hi(pick.artworkUrl100)
        });
      })
      .catch(() => {});
    return () => { dead = true; };
  }, [baseTitle, baseArtist]);

  if (!data) return null;
  const sub = ['Album', meta.artist, meta.year].filter(Boolean).join(' \u2022 ');
  const ytm = 'https://music.youtube.com/search?q=' + encodeURIComponent((meta.title + ' ' + meta.artist).trim());
  const fix = { filter: inv };
  return (
    <div ref={rootRef} style={{ margin: '14px 0', maxWidth: 720, width: '100%' }}>
      <div style={{ background: 'rgba(127,140,160,.14)', borderRadius: 14, overflow: 'hidden' }}>
        <a href={ytm} target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '12px 16px', fontSize: 13, color: 'inherit', textDecoration: 'none', borderBottom: '1px solid rgba(127,140,160,.18)' }}>
          <span style={{ ...fix, width: 18, height: 18, borderRadius: '50%', background: '#ff0000', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
            <svg width="8" height="8" viewBox="0 0 24 24" fill="#fff"><path d="M7 4l13 8-13 8z" /></svg>
          </span>
          YouTube Music
        </a>
        <div onClick={() => window.open(ytm, '_blank', 'noopener,noreferrer')} role="button" style={{ display: 'flex', alignItems: 'center', gap: 16, padding: 14, cursor: 'pointer' }}>
          {meta.cover ? (
            <img src={meta.cover} alt="" referrerPolicy="no-referrer" loading="eager" style={{ ...fix, width: 72, height: 72, borderRadius: 12, objectFit: 'cover', flexShrink: 0 }} />
          ) : (
            <div style={{ width: 72, height: 72, borderRadius: 12, background: 'rgba(127,140,160,.3)', flexShrink: 0 }} />
          )}
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 500, overflowWrap: 'anywhere' }}>{meta.title}</div>
            <div style={{ fontSize: 14, opacity: 0.7, marginTop: 3 }}>{sub}</div>
          </div>
          <span style={{ fontSize: 12, opacity: 0.6, flexShrink: 0 }}>Open</span>
        </div>
      </div>
      
    </div>
  );
}