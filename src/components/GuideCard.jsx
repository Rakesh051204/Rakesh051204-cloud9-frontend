import { useState, useEffect } from 'react';

const cache = {};
function useWikiImg(title) {
  const [src, setSrc] = useState(cache[title] || '');
  useEffect(() => {
    if (!title || cache[title]) return;
    let off = false;
    fetch('https://en.wikipedia.org/api/rest_v1/page/summary/' + encodeURIComponent(String(title).replace(/ /g, '_')))
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        const u = (j && j.thumbnail && j.thumbnail.source) || '';
        cache[title] = u;
        if (!off) setSrc(u);
      })
      .catch(() => {});
    return () => { off = true; };
  }, [title]);
  return src;
}

const H = { fontSize: 13, fontWeight: 600, color: '#8A8A86', letterSpacing: '0.04em', textTransform: 'uppercase', margin: '18px 0 8px' };

function Gear({ item }) {
  const src = useWikiImg(item.wiki || item.name);
  return (
    <div style={{ flex: '0 0 150px' }}>
      <div style={{ height: 120, borderRadius: 12, overflow: 'hidden', background: '#161615', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {src ? (
          <img src={src} alt={item.name} referrerPolicy="no-referrer" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <span style={{ color: '#555', fontSize: 12, padding: 8, textAlign: 'center' }}>{item.name}</span>
        )}
      </div>
      <div style={{ marginTop: 6, fontSize: 13, fontWeight: 600, color: '#fff' }}>{item.name}</div>
      {item.use ? <div style={{ fontSize: 12, color: '#8A8A86', lineHeight: 1.35 }}>{item.use}</div> : null}
    </div>
  );
}

function Diagram({ d }) {
  const pts = Array.isArray(d.points) ? d.points : [];
  return (
    <div>
      <div style={H}>{d.title || 'Diagram'}</div>
      <div style={{ background: '#0f1a12', border: '1px solid #1f2a22', borderRadius: 14, padding: 8, maxWidth: 420 }}>
        <svg viewBox="0 0 100 100" style={{ width: '100%', display: 'block' }}>
          {d.bg === 'diamond' ? (
            <g fill="none" stroke="#3b5a43" strokeWidth="0.6">
              <path d="M50 88 L88 50 L50 12 L12 50 Z" fill="#17261b" />
              <path d="M50 88 L50 4 M50 88 L96 42 M50 88 L4 42" strokeDasharray="1.5 1.5" />
            </g>
          ) : (
            <rect x="4" y="4" width="92" height="92" rx="3" fill="#17261b" stroke="#3b5a43" strokeWidth="0.6" />
          )}
          {pts.map((p, i) => (
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="2.4" fill="#7C83DB" />
              <text x={p.x} y={Number(p.y) - 4} textAnchor="middle" fontSize="3.6" fill="#E8E8E6">{p.label}</text>
            </g>
          ))}
        </svg>
      </div>
      {d.caption ? <div style={{ fontSize: 12, color: '#8A8A86', marginTop: 6 }}>{d.caption}</div> : null}
    </div>
  );
}

export default function GuideCard({ code }) {
  let g = null;
  try { g = JSON.parse(code); } catch (e) { g = null; }
  if (!g) return null;
  const gear = Array.isArray(g.equipment) ? g.equipment : [];
  const steps = Array.isArray(g.steps) ? g.steps : [];
  const tips = Array.isArray(g.tips) ? g.tips : [];
  return (
    <div style={{ margin: '6px 0 14px' }}>
      {g.title ? <div style={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>{g.title}</div> : null}
      {g.summary ? <div style={{ fontSize: 14, color: '#B5B5B0', marginTop: 4, lineHeight: 1.5 }}>{g.summary}</div> : null}
      {gear.length > 0 && (
        <>
          <div style={H}>What you need</div>
          <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
            {gear.map((it, i) => <Gear key={i} item={it} />)}
          </div>
        </>
      )}
      {g.diagram ? <Diagram d={g.diagram} /> : null}
      {steps.length > 0 && (
        <>
          <div style={H}>How to play</div>
          <div>
            {steps.map((s, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, padding: '8px 0', borderBottom: i < steps.length - 1 ? '1px solid #1f1f1d' : 'none' }}>
                <div style={{ flex: '0 0 26px', height: 26, borderRadius: 13, background: '#222', color: '#fff', fontSize: 13, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{i + 1}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#fff' }}>{s.title}</div>
                  <div style={{ fontSize: 14, color: '#B5B5B0', lineHeight: 1.5 }}>{s.text}</div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
      {tips.length > 0 && (
        <>
          <div style={H}>Tips</div>
          <ul style={{ paddingLeft: 18, margin: 0, color: '#B5B5B0', fontSize: 14, lineHeight: 1.6 }}>
            {tips.map((t, i) => <li key={i}>{t}</li>)}
          </ul>
        </>
      )}
    </div>
  );
}