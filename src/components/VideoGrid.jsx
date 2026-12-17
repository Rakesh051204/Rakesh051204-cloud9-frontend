import React, { useEffect, useRef, useState } from 'react';

function Clip({ name }) {
  const r = useRef(null);
  return (
    <video
      ref={r}
      src={'/videos/' + name + '#t=0.1'}
      muted loop playsInline preload="metadata"
      onMouseEnter={() => { const v = r.current; if (v) v.play().catch(() => {}); }}
      onMouseLeave={() => { const v = r.current; if (v) { v.pause(); v.currentTime = 0.1; } }}
      style={{ width: '100%', aspectRatio: '9/16', objectFit: 'cover', borderRadius: 12, background: '#111', cursor: 'pointer' }}
    />
  );
}

export default function VideoGrid() {
  const [list, setList] = useState([]);
  const [n, setN] = useState(24);
  useEffect(() => {
    fetch('/videos/list.json').then((r) => r.json()).then((a) => setList(a.sort(() => Math.random() - 0.5))).catch(() => setList([]));
  }, []);
  if (!list.length) return <div style={{ color: '#888', padding: 16 }}>No videos yet. Put .mp4 files in public/videos and run the list script.</div>;
  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(160px,1fr))', gap: 12 }}>
        {list.slice(0, n).map((f) => <Clip key={f} name={f} />)}
      </div>
      {n < list.length ? <button onClick={() => setN(n + 24)} style={{ margin: '16px auto', display: 'block', padding: '8px 16px', borderRadius: 8 }}>Load more</button> : null}
    </div>
  );
}