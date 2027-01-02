import React, { useEffect, useState } from 'react';
import StoicFace from './StoicFace.jsx';

const ANCHOR_FIX = '<script>document.addEventListener("click",function(e){var a=e.target.closest&&e.target.closest("a");if(!a)return;var h=a.getAttribute("href")||"";if(h.charAt(0)!=="#")return;e.preventDefault();var el=h.length>1&&document.getElementById(h.slice(1));if(el)el.scrollIntoView({behavior:"smooth"})});<\/script>';

const BG = '#0d0d0c';
const BAR = '#242422';
const TXT = '#d4d4d0';
const MUT = '#8a8a85';
const LINE = '#2a2a28';
const AI = '#7C83DB';
const STAGES = ['Plan', 'Search', 'Read', 'Design', 'Write', 'Check'];

function composePreview(files) {
  const b = files['__bundle.html'] && files['__bundle.html'].content;
  if (b) return b;
  const h = files['index.html'] && files['index.html'].content;
  if (!h) return '';
  const c = files['styles.css'] && files['styles.css'].content;
  const j = files['script.js'] && files['script.js'].content;
  let o = h;
  if (c) o = o.replace(/<link[^>]*href=["']styles\.css["'][^>]*>/i, () => '<style>' + c + '</style>');
  if (j) o = o.replace(/<script[^>]*src=["']script\.js["'][^>]*><\/script>/i, () => '<script>' + j + '</script>');
  return o;
}

function Fav({ d }) {
  const [bad, setBad] = useState(false);
  const box = { width: 16, height: 16, borderRadius: '50%', flex: '0 0 auto' };
  if (!d || bad) return <span style={{ ...box, background: '#3a3a37', color: TXT, fontSize: 9, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>{(d || '?')[0].toUpperCase()}</span>;
  return <img alt="" style={box} src={'https://www.google.com/s2/favicons?domain=' + d + '&sz=64'} onError={() => setBad(true)} />;
}

export default function BuildBrowser({ files }) {
  const [tab, setTab] = useState('');
  const [k, setK] = useState(0);
  const [doc, setDoc] = useState('');
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  useEffect(() => {
    const t = setTimeout(() => setDoc(composePreview(files)), 900);
    return () => clearTimeout(t);
  }, [files]);

  const frame = files['__live'] && files['__live'].src;
  let meta = {};
  try { meta = JSON.parse((files['__livemeta'] && files['__livemeta'].content) || '{}'); } catch (e) { meta = {}; }
  let searches = [];
  try { searches = JSON.parse((files['__searches'] && files['__searches'].content) || '[]'); } catch (e) { searches = []; }
  const pages = [];
  searches.forEach((s) => (s.pages || []).forEach((p) => pages.push(p)));
  const last = pages[pages.length - 1];
  const imgs = Object.keys(files).filter((p) => /^images\//.test(p) && files[p].src).map((p) => files[p].src);
  const live = !!meta.t && now - meta.t < 8000;

  let st = 0;
  if (searches.length) st = 1;
  if (live || pages.length) st = 2;
  if (imgs.length) st = 3;
  if (files['index.html']) st = 4;
  if (files['styles.css']) st = 5;

  const active = tab || (frame ? 'live' : 'preview');
  const url = active === 'live' ? (meta.url || 'Waiting for the first page') : active === 'images' ? 'Images found for this build' : 'Preview of your page';
  const status = live ? 'Browsing ' + (meta.host || '') : frame ? 'Finished browsing' : 'Waiting for the build';

  const tabStyle = (on) => ({ padding: '5px 12px', fontSize: 12, color: on ? '#fff' : MUT, background: on ? AI : 'transparent', border: '1px solid ' + (on ? AI : LINE), borderRadius: 14, cursor: 'pointer' });
  const chip = { fontSize: 11, color: TXT, background: BAR, border: '1px solid ' + LINE, borderRadius: 12, padding: '3px 9px' };

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', background: BG }}>
      <style>{'@keyframes sbPulse{0%,100%{opacity:.4}50%{opacity:1}}@keyframes sbIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'}</style>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 12px', background: '#111110', borderBottom: '1px solid ' + LINE }}>
        <StoicFace size={26} mood={live ? 'search' : 'smile'} />
        <div style={{ minWidth: 0, flex: 1 }}>
          <div style={{ fontSize: 12, color: TXT, fontWeight: 600 }}>{live ? 'Live in Chrome' : 'Browser'}</div>
          <div style={{ fontSize: 11, color: MUT, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{status}{pages.length ? '  \u00b7  ' + pages.length + ' pages read' : ''}</div>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {STAGES.map((s, i) => <span key={s} style={{ fontSize: 10, padding: '3px 7px', borderRadius: 10, color: i === st ? '#fff' : i < st ? '#9aa0e8' : '#5d5d58', background: i === st ? AI : 'transparent', border: '1px solid ' + (i <= st ? AI : LINE) }}>{s}</span>)}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: BAR, padding: '7px 10px' }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: live ? '#3fb950' : '#5d5d58', animation: live ? 'sbPulse 1.2s ease infinite' : 'none', flex: '0 0 auto' }} />
        <div style={{ flex: 1, minWidth: 0, background: '#131312', color: '#a8a8a2', fontSize: 12, padding: '6px 14px', borderRadius: 16, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{url}</div>
        <button style={tabStyle(active === 'live')} onClick={() => setTab('live')}>Live</button>
        <button style={tabStyle(active === 'images')} onClick={() => setTab('images')}>Images{imgs.length ? ' (' + imgs.length + ')' : ''}</button>
        <button style={tabStyle(active === 'preview')} onClick={() => setTab('preview')}>Preview</button>
        {active === 'preview' ? <button style={{ ...tabStyle(false), padding: '5px 9px' }} title="Reload" onClick={() => setK(k + 1)}>{'\u21BB'}</button> : null}
      </div>

      <div style={{ flex: 1, minHeight: 0, overflow: 'auto', background: active === 'preview' ? '#fff' : BG }}>
        {active === 'live' ? (
          frame ? (
            <div>
              <img alt="" src={frame} style={{ width: '100%', display: 'block', borderBottom: '1px solid ' + LINE }} />
              <div style={{ padding: '12px 16px' }}>
                {last && ((last.colors || []).length || (last.fonts || []).length) ? (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 12 }}>
                    <span style={{ fontSize: 11, color: MUT }}>Design found on {last.host}</span>
                    {(last.colors || []).map((c, i) => <span key={'c' + i} style={{ ...chip, display: 'inline-flex', alignItems: 'center', gap: 6 }}><i style={{ width: 10, height: 10, borderRadius: 3, background: c, display: 'inline-block' }} />{c}</span>)}
                    {(last.fonts || []).map((x, i) => <span key={'f' + i} style={chip}>Aa {x}</span>)}
                  </div>
                ) : null}
                {pages.slice(-6).map((p, i) => (
                  <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: TXT, padding: '4px 0', animation: 'sbIn .3s ease' }}>
                    <Fav d={p.host} /><span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{p.title || p.host}</span>
                    <span style={{ color: MUT }}>{p.host}</span><span style={{ color: '#3fb950' }}>{'\u2713'}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : <div style={{ color: MUT, fontSize: 13, padding: 24 }}>Chrome opens here as soon as the build starts searching.</div>
        ) : null}

        {active === 'images' ? (
          imgs.length ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(130px,1fr))', gap: 8, padding: 12 }}>
              {imgs.map((s, i) => <img key={i} src={s} alt="" style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 8 }} />)}
            </div>
          ) : <div style={{ color: MUT, fontSize: 13, padding: 24 }}>Images the build found and checked will show here.</div>
        ) : null}

        {active === 'preview' ? (
          doc ? <iframe key={k} title="preview" sandbox="allow-scripts" srcDoc={doc + ANCHOR_FIX} style={{ width: '100%', height: '100%', border: 0, background: '#fff' }} /> : <div style={{ color: MUT, fontSize: 13, padding: 24, background: BG, height: '100%' }}>The page shows here once the build has written index.html</div>
        ) : null}
      </div>
    </div>
  );
}