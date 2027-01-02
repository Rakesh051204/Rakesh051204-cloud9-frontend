import React, { useRef, useState } from 'react';

const FILTERS = { None: 'none', Warm: 'sepia(.35) saturate(1.3)', Cool: 'hue-rotate(180deg) saturate(1.1)', BW: 'grayscale(1)', Vivid: 'contrast(1.2) saturate(1.6)' };

export default function VideoEditor() {
  const vref = useRef(null);
  const [src, setSrc] = useState('');
  const [dur, setDur] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [filter, setFilter] = useState('None');
  const [text, setText] = useState('');
  const [reel, setReel] = useState(true);
  const [busy, setBusy] = useState(false);
  const [out, setOut] = useState('');

  const pick = (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f) return;
    setOut('');
    setSrc(URL.createObjectURL(f));
  };
  const loaded = () => {
    const d = vref.current.duration || 0;
    setDur(d); setStart(0); setEnd(d);
  };

  const exportVideo = async () => {
    const v = vref.current;
    if (!v || busy) return;
    setBusy(true); setOut('');
    const W = reel ? 720 : 1280;
    const H = reel ? 1280 : 720;
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const ctx = c.getContext('2d');
    const stream = c.captureStream(30);
    try {
      const vs = v.captureStream ? v.captureStream() : null;
      if (vs) vs.getAudioTracks().forEach((t) => stream.addTrack(t));
    } catch (err) {}
    const rec = new MediaRecorder(stream, { mimeType: 'video/webm' });
    const chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    rec.onstop = () => {
      v.pause();
      setOut(URL.createObjectURL(new Blob(chunks, { type: 'video/webm' })));
      setBusy(false);
    };
    v.pause();
    v.currentTime = start;
    v.playbackRate = speed;
    await new Promise((r) => { v.onseeked = r; setTimeout(r, 600); });
    rec.start();
    v.play();
    const draw = () => {
      const vw = v.videoWidth, vh = v.videoHeight;
      const s = Math.max(W / vw, H / vh);
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, W, H);
      ctx.filter = FILTERS[filter];
      ctx.drawImage(v, (W - vw * s) / 2, (H - vh * s) / 2, vw * s, vh * s);
      ctx.filter = 'none';
      if (text) {
        ctx.font = 'bold ' + Math.round(W / 12) + 'px sans-serif';
        ctx.textAlign = 'center';
        ctx.lineWidth = 8;
        ctx.strokeStyle = '#000';
        ctx.fillStyle = '#fff';
        ctx.strokeText(text, W / 2, H * 0.85);
        ctx.fillText(text, W / 2, H * 0.85);
      }
      if (v.currentTime >= end || v.ended) { rec.stop(); return; }
      requestAnimationFrame(draw);
    };
    draw();
  };

  const box = { background: '#111', border: '1px solid #333', borderRadius: 12, padding: 12, color: '#eee', maxWidth: 720, margin: '16px auto', fontFamily: 'sans-serif' };
  const row = { display: 'flex', alignItems: 'center', gap: 10, margin: '8px 0', flexWrap: 'wrap' };
  const btn = (on) => ({ padding: '6px 12px', borderRadius: 8, border: '1px solid #444', background: on ? '#fff' : '#222', color: on ? '#000' : '#eee', cursor: 'pointer' });

  return (
    <div style={box}>
      <div style={row}><input type="file" accept="video/*" onChange={pick} /></div>
      {src ? (
        <div>
          <div style={{ position: 'relative', display: 'inline-block', width: '100%' }}>
            <video ref={vref} src={src} controls onLoadedMetadata={loaded} style={{ width: '100%', maxHeight: 420, background: '#000', filter: FILTERS[filter] }} />
            {text ? <div style={{ position: 'absolute', bottom: 60, width: '100%', textAlign: 'center', color: '#fff', fontWeight: 700, fontSize: 22, textShadow: '0 0 4px #000' }}>{text}</div> : null}
          </div>
          <div style={row}>Trim start <input type="range" min="0" max={dur} step="0.1" value={start} onChange={(e) => setStart(Math.min(+e.target.value, end - 0.2))} /> {start.toFixed(1)}s</div>
          <div style={row}>Trim end <input type="range" min="0" max={dur} step="0.1" value={end} onChange={(e) => setEnd(Math.max(+e.target.value, start + 0.2))} /> {end.toFixed(1)}s</div>
          <div style={row}>Speed {[0.5, 1, 1.5, 2].map((s) => <button key={s} style={btn(speed === s)} onClick={() => setSpeed(s)}>{s}x</button>)}</div>
          <div style={row}>Filter {Object.keys(FILTERS).map((f) => <button key={f} style={btn(filter === f)} onClick={() => setFilter(f)}>{f}</button>)}</div>
          <div style={row}>Format <button style={btn(reel)} onClick={() => setReel(true)}>Reel 9:16</button><button style={btn(!reel)} onClick={() => setReel(false)}>Wide 16:9</button></div>
          <div style={row}>Text <input value={text} onChange={(e) => setText(e.target.value)} placeholder="caption" style={{ flex: 1, padding: 6, borderRadius: 8, border: '1px solid #444', background: '#222', color: '#fff' }} /></div>
          <div style={row}>
            <button style={btn(true)} onClick={exportVideo} disabled={busy}>{busy ? 'Exporting (plays in real time)...' : 'Export'}</button>
            {out ? <a href={out} download="edit.webm" style={{ color: '#5eead4' }}>Download edit.webm</a> : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}