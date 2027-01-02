import React, { useEffect, useState } from 'react';

const API = import.meta.env.VITE_API_URL || import.meta.env.VITE_BACKEND_URL || import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_BASE || '';

const TABS = {
  All: null,
  Productivity: ['Productivity', 'Utilities', 'Messaging', 'Search'],
  Creativity: ['Media', 'Art', 'Design', 'Entertainment', 'Music', 'Fun', 'Games', 'Books'],
  Business: ['CRM', 'Payments', 'Jobs', 'India'],
  Development: ['Developer', 'AI', 'Security'],
  Finance: ['Finance'],
  Travel: ['Weather', 'Maps', 'Sports'],
  Health: ['Medical', 'Food'],
  Knowledge: ['Knowledge', 'Research', 'Education', 'News', 'Science'],
};

const DOM = {
  openmeteo: 'open-meteo.com', coingecko: 'coingecko.com', wikipedia: 'wikipedia.org', wikisearch: 'wikipedia.org', hackernews: 'news.ycombinator.com',
  openweather: 'openweathermap.org', newsapi: 'newsapi.org', nasa: 'nasa.gov', nasaimages: 'nasa.gov', tmdb: 'themoviedb.org', pexels: 'pexels.com', giphy: 'giphy.com',
  unsplash: 'unsplash.com', githubpublic: 'github.com', gitlab: 'gitlab.com', stackoverflow: 'stackoverflow.com', npm: 'npmjs.com', pypi: 'pypi.org', dockerhub: 'docker.com',
  huggingface: 'huggingface.co', youtube: 'youtube.com', stripe: 'stripe.com', vercel: 'vercel.com', netlify: 'netlify.com', cloudflare: 'cloudflare.com',
  digitalocean: 'digitalocean.com', sentry: 'sentry.io', discord: 'discord.com', figma: 'figma.com', airtable: 'airtable.com', asana: 'asana.com', clickup: 'clickup.com',
  hubspot: 'hubspot.com', pipedrive: 'pipedrive.com', hunter: 'hunter.io', shodan: 'shodan.io', virustotal: 'virustotal.com', lastfm: 'last.fm', genius: 'genius.com',
  pixabay: 'pixabay.com', brave: 'search.brave.com', serpapi: 'serpapi.com', wolfram: 'wolframalpha.com', arxiv: 'arxiv.org', pubmed: 'pubmed.ncbi.nlm.nih.gov',
  worldbank: 'worldbank.org', openalex: 'openalex.org', crossref: 'crossref.org', itunes: 'apple.com', musicbrainz: 'musicbrainz.org', lichess: 'lichess.org',
  chesscom: 'chess.com', spacex: 'spacex.com', remotive: 'remotive.com', remoteok: 'remoteok.com', themuse: 'themuse.com', binance: 'binance.com', mapbox: 'mapbox.com',
  googlemaps: 'google.com', guardian: 'theguardian.com', nyt: 'nytimes.com', gnews: 'gnews.io', finnhub: 'finnhub.io', render: 'render.com', devto: 'dev.to',
  openlibrary: 'openlibrary.org', googlebooks: 'books.google.com', mealdb: 'themealdb.com', spoonacular: 'spoonacular.com', rawg: 'rawg.io', omdb: 'omdbapi.com',
  weatherapi: 'weatherapi.com', elevenlabs: 'elevenlabs.io', twelvedata: 'twelvedata.com', fred: 'fred.stlouisfed.org', alphavantage: 'alphavantage.co',
  coinmarketcap: 'coinmarketcap.com', arbeitnow: 'arbeitnow.com', jobicy: 'jobicy.com', frankfurter: 'frankfurter.dev', usgsquake: 'usgs.gov', openfda: 'fda.gov',
  clinicaltrials: 'clinicaltrials.gov', metmuseum: 'metmuseum.org', artic: 'artic.edu', cocktaildb: 'thecocktaildb.com', openfoodfacts: 'openfoodfacts.org', usda: 'usda.gov',
  pokeapi: 'pokeapi.co', jikan: 'myanimelist.net', tvmaze: 'tvmaze.com', crates: 'crates.io', cdnjs: 'cdnjs.com', wayback: 'archive.org', gutenberg: 'gutenberg.org',
};

function Logo({ c, S }) {
  const [bad, setBad] = useState(false);
  const d = DOM[c.id] || c.domain;
  if (d && !bad) return <div style={S.ico}><img src={DOM[c.id] ? 'https://www.google.com/s2/favicons?domain=' + d + '&sz=64' : 'https://t2.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&url=https://' + d + '&size=64'} alt="" width={24} height={24} style={{ borderRadius: 4 }} onError={() => setBad(true)} /></div>;
  return <div style={{ ...S.ico, fontWeight: 700, color: '#7C83DB' }}>{c.name.slice(0, 1)}</div>;
}

export default function MoreConnectors({ query }) {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('All');
  const [sel, setSel] = useState(null);
  const [key, setKey] = useState('');
  const [msg, setMsg] = useState('');
  const [limit, setLimit] = useState(30);

  const load = () => fetch(API + '/api/apiconnectors').then((r) => r.json()).then((d) => { setList(Array.isArray(d) ? d : []); setMsg(''); }).catch(() => setMsg('Could not load connectors from the backend'));
  useEffect(() => { load(); }, []);

  const save = async () => {
    const r = await fetch(API + '/api/apiconnectors/' + sel.id + '/key', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ key }) });
    if (r.ok) { setSel(null); setKey(''); load(); } else setMsg('Could not save the key');
  };
  const remove = async (id) => { await fetch(API + '/api/apiconnectors/' + id, { method: 'DELETE' }); load(); };

  const qq = String(query !== undefined ? query : q || '').toLowerCase();
  const cats = TABS[tab];
  const f = list
    .filter((c) => !cats || cats.includes(c.category))
    .filter((c) => (c.name + ' ' + c.desc + ' ' + c.category).toLowerCase().includes(qq))
    .sort((a, b) => Number(b.connected) - Number(a.connected));
  const shown = qq ? f : f.slice(0, limit);

  const S = {
    h: { fontSize: 16, fontWeight: 600, color: '#ececea', margin: '32px 0 4px' },
    sub: { fontSize: 13, color: '#8a8a86', marginBottom: 14 },
    tabs: { display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 },
    tab: (on) => ({ padding: '6px 14px', borderRadius: 8, border: 0, cursor: 'pointer', fontSize: 13, background: on ? '#2a2a28' : 'transparent', color: on ? '#ececea' : '#8a8a86' }),
    grid: { display: 'grid', gridTemplateColumns: 'repeat(2,minmax(0,1fr))', gap: 12 },
    card: { display: 'flex', gap: 14, alignItems: 'center', background: '#111110', border: '1px solid #222220', borderRadius: 14, padding: 14, color: '#ececea' },
    ico: { width: 44, height: 44, borderRadius: 10, background: '#1c1c1a', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
    name: { fontSize: 15, fontWeight: 600 },
    desc: { fontSize: 13, color: '#8a8a86', marginTop: 2, lineHeight: 1.35, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' },
    plus: { width: 32, height: 32, borderRadius: 8, border: 0, background: '#222220', color: '#ececea', fontSize: 18, cursor: 'pointer', flexShrink: 0 },
    check: { width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#8a8a86', fontSize: 16, flexShrink: 0 },
    inp: { width: '100%', boxSizing: 'border-box', background: '#0d0d0c', border: '1px solid #2a2a28', color: '#ececea', borderRadius: 8, padding: '9px 12px', fontSize: 14 },
    btn: { background: '#ececea', color: '#0d0d0c', border: 0, borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13 },
    ghost: { background: 'transparent', color: '#ececea', border: '1px solid #3a3a37', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13 },
  };

  return (
    <div>
      <div style={S.h}>Plugins ({list.length})</div>
      <div style={S.sub}>Live tools Stoic can use in chat: weather, finance, jobs, research, developer tools and more. Tick means ready.</div>
      <div style={S.tabs}>{Object.keys(TABS).map((t) => <button key={t} style={S.tab(t === tab)} onClick={() => { setTab(t); setLimit(30); }}>{t}</button>)}</div>
      {query === undefined && <input style={{ ...S.inp, marginBottom: 14 }} placeholder="Search plugins" value={q} onChange={(e) => setQ(e.target.value)} />}
      {msg && <div style={{ color: '#e07a5f', marginBottom: 10, fontSize: 13 }}>{msg}</div>}
      {sel && (<div onClick={() => { setSel(null); setKey(''); }} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.6)', zIndex: 99998 }} />)}
      {sel && (
        <div style={{ ...S.card, flexDirection: 'column', alignItems: 'stretch', gap: 10, position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', width: 420, maxWidth: '92vw', zIndex: 99999, background: '#161615', boxShadow: '0 24px 64px rgba(0,0,0,.7)' }}>
          <div style={S.name}>Connect {sel.name}</div>
          <div style={S.desc}>{sel.hint}</div>
          <input style={S.inp} placeholder="Paste API key" autoFocus value={key} onChange={(e) => setKey(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && key.trim()) save(); }} />
          {msg && <div style={{ color: '#e07a5f', fontSize: 13 }}>{msg}</div>}
          <div style={{ display: 'flex', gap: 8 }}>
            <button style={S.btn} disabled={!key.trim()} onClick={save}>Save</button>
            <button style={S.ghost} onClick={() => { setSel(null); setKey(''); }}>Cancel</button>
          </div>
        </div>
      )}
      <div style={S.grid}>
        {shown.map((c) => (
          <div key={c.id} style={S.card}>
            <Logo c={c} S={S} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={S.name}>{c.name}</div>
              <div style={S.desc}>{c.desc}</div>
            </div>
            {c.connected
              ? (c.needsKey ? <button style={S.ghost} onClick={() => remove(c.id)}>Remove</button> : <div style={S.check} title="Ready">&#10003;</div>)
              : <button style={S.plus} title="Connect" onClick={() => { setSel(c); setKey(''); }}>+</button>}
          </div>
        ))}
      </div>
      {!f.length && !msg && <div style={{ color: '#8a8a86', fontSize: 13, marginTop: 12 }}>No plugins match.</div>}
      {!qq && f.length > limit && (
        <div style={{ textAlign: 'center', marginTop: 14 }}>
          <button style={S.ghost} onClick={() => setLimit(limit + 30)}>Show more ({f.length - limit} left)</button>
        </div>
      )}
    </div>
  );
}