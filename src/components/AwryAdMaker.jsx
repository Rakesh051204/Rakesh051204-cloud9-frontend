import { useRef, useState, useEffect } from 'react';
import { Wand2, Play, Square, Download, Loader2, Check } from 'lucide-react';

const W = 540, H = 960, SCENE = 4, TOTAL = 16;
const MOODS = {
  Upbeat: { bpm: 120, root: 261.63, scale: [0, 2, 4, 7, 9], wave: 'triangle', drive: true },
  Chill: { bpm: 84, root: 220, scale: [0, 3, 5, 7, 10], wave: 'sine', drive: false },
  Luxury: { bpm: 96, root: 196, scale: [0, 2, 3, 7, 8], wave: 'sawtooth', drive: false },
  Epic: { bpm: 108, root: 174.61, scale: [0, 2, 3, 5, 7], wave: 'sawtooth', drive: true },
};

function buildMusic(ctx, dest, mood, total) {
  const m = MOODS[mood] || MOODS.Upbeat;
  const t0 = ctx.currentTime + 0.1;
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, t0);
  master.gain.exponentialRampToValueAtTime(0.7, t0 + 0.8);
  master.gain.setValueAtTime(0.7, t0 + total - 1.2);
  master.gain.exponentialRampToValueAtTime(0.0001, t0 + total);
  master.connect(dest);
  const step = 60 / m.bpm / 2;
  const freq = (deg, oct) => m.root * Math.pow(2, (m.scale[deg % m.scale.length] + 12 * (Math.floor(deg / m.scale.length) + oct)) / 12);
  const note = (f, t, d, type, vol) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.05);
  };
  const nb = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.1), ctx.sampleRate);
  const nd = nb.getChannelData(0);
  for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  const hat = (t) => {
    const s = ctx.createBufferSource(); s.buffer = nb;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.18, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); g.connect(master); s.start(t);
  };
  const kick = (t) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.12);
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.22);
  };
  const prog = [0, 3, 4, 2];
  const arp = [0, 2, 4, 2, 5, 4, 2, 1];
  const steps = Math.floor(total / step);
  for (let i = 0; i < steps; i++) {
    const t = t0 + i * step;
    const root = prog[Math.floor(i / 8) % prog.length];
    if (i % 2 === 0 && (m.drive || i % 4 === 0)) kick(t);
    if (i % 2 === 1) hat(t);
    if (i % 4 === 0) note(freq(root, -1), t, step * 3.5, 'sine', 0.5);
    note(freq(arp[i % arp.length] + root, 0), t, step * 0.9, m.wave, 0.12);
  }
}

function wrapLines(c, text, maxW) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (c.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

const BG = ['#1b3a8a', '#7a2a5a', '#0f5e4d'];

function drawFrame(c, t, ad, imgs) {
  c.fillStyle = '#000'; c.fillRect(0, 0, W, H);
  c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const si = Math.min(Math.floor(t / SCENE), 3);
  const lt = t - si * SCENE;
  if (si < 3) {
    const img = imgs[si];
    if (img) {
      const z = 1.05 + 0.1 * (lt / SCENE);
      const s = Math.max(W / img.width, H / img.height) * z;
      const iw = img.width * s, ih = img.height * s;
      c.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
    } else {
      const bg = c.createLinearGradient(0, 0, W, H);
      bg.addColorStop(0, BG[si]); bg.addColorStop(1, '#0b0b10');
      c.fillStyle = bg; c.fillRect(0, 0, W, H);
    }
    const g = c.createLinearGradient(0, H * 0.45, 0, H);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.85)');
    c.fillStyle = g; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,0.9)'; c.font = 'bold 22px sans-serif';
    c.fillText(String(ad.brand).toUpperCase(), 36, 64);
    const k = Math.min(1, lt / 0.5);
    c.globalAlpha = k * Math.min(1, (SCENE - lt) / 0.4);
    c.fillStyle = '#fff'; c.font = 'bold 46px sans-serif';
    const lines = wrapLines(c, ad.lines[si], W - 72);
    const y0 = H - 140 - (lines.length - 1) * 56 + (1 - k) * 24;
    lines.forEach((l, i) => c.fillText(l, 36, y0 + i * 56));
    c.globalAlpha = 1;
  } else {
    const gg = c.createLinearGradient(0, 0, W, H);
    gg.addColorStop(0, '#0b1220'); gg.addColorStop(1, '#1b3a8a');
    c.fillStyle = gg; c.fillRect(0, 0, W, H);
    c.globalAlpha = Math.min(1, lt / 0.6);
    c.textAlign = 'center'; c.fillStyle = '#fff';
    c.font = 'bold 56px sans-serif';
    c.fillText(String(ad.brand).toUpperCase(), W / 2, H * 0.38);
    c.font = '32px sans-serif'; c.fillStyle = 'rgba(255,255,255,0.85)';
    wrapLines(c, ad.slogan, W - 100).forEach((l, i) => c.fillText(l, W / 2, H * 0.38 + 64 + i * 42));
    const bw = 260, bh = 64, by = H * 0.62;
    c.fillStyle = '#0866FF';
    if (c.roundRect) { c.beginPath(); c.roundRect(W / 2 - bw / 2, by, bw, bh, 32); c.fill(); } else c.fillRect(W / 2 - bw / 2, by, bw, bh);
    c.fillStyle = '#fff'; c.font = 'bold 26px sans-serif'; c.textBaseline = 'middle';
    c.fillText(ad.cta, W / 2, by + bh / 2);
    c.textAlign = 'left'; c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  }
}

const fallbackAd = (p) => ({
  brand: p.split(/\s+/).slice(0, 2).join(' '),
  slogan: 'Made for you.',
  lines: [`Meet ${p}.`, 'Made to stand out.', 'Try it today.'],
  cta: 'Shop now',
  scenes: ['hero product shot', 'lifestyle, in use', 'close up detail'].map((s) => `${p}, ${s}`),
  fromAI: false,
});

async function getAd(product, mood) {
  try {
    const ctl = new AbortController();
    const to = setTimeout(() => ctl.abort(), 25000);
    const q = `Create a 16 second video ad for: ${product}. Mood: ${mood}. Reply ONLY with JSON: {"brand":"max 2 words","slogan":"max 5 words","lines":["max 7 words","max 7 words","max 7 words"],"cta":"max 3 words","scenes":["photo prompt 1","photo prompt 2","photo prompt 3"]}`;
    const r = await fetch('https://text.pollinations.ai/' + encodeURIComponent(q), { signal: ctl.signal });
    clearTimeout(to);
    const j = JSON.parse((await r.text()).match(/\{[\s\S]*\}/)[0]);
    if (Array.isArray(j.lines) && j.lines.length >= 3 && Array.isArray(j.scenes) && j.scenes.length >= 3) {
      return { brand: j.brand || product, slogan: j.slogan || '', lines: j.lines.slice(0, 3), cta: j.cta || 'Shop now', scenes: j.scenes.slice(0, 3), fromAI: true };
    }
  } catch (e) { console.error('script failed', e); }
  return fallbackAd(product);
}

function loadImg(url) {
  const attempt = (cors) => new Promise((res) => {
    const im = new Image();
    if (cors) im.crossOrigin = 'anonymous';
    const t = setTimeout(() => res(null), 90000);
    im.onload = () => { clearTimeout(t); res(im); };
    im.onerror = () => { clearTimeout(t); res(null); };
    im.src = url;
  });
  return attempt(true).then((im) => (im ? { im, cors: true } : attempt(false).then((i2) => ({ im: i2, cors: false }))));
}

const pickMime = () => {
  const list = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];
  return list.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || 'video/webm';
};

export default function AwryAdMaker() {
  const [product, setProduct] = useState('');
  const [mood, setMood] = useState('Upbeat');
  const [phase, setPhase] = useState('idle');
  const [steps, setSteps] = useState([]);
  const [ad, setAd] = useState(null);
  const [err, setErr] = useState('');
  const [videoUrl, setVideoUrl] = useState('');
  const canvasRef = useRef(null);
  const imgsRef = useRef([]);
  const taintedRef = useRef(false);
  const audioRef = useRef(null);
  const recRef = useRef(null);
  const rafRef = useRef(0);
  const timersRef = useRef([]);
  const doneRef = useRef(false);

  const stop = () => {
    cancelAnimationFrame(rafRef.current);
    timersRef.current.forEach(clearTimeout);
    timersRef.current = [];
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    try { if (recRef.current && recRef.current.state !== 'inactive') recRef.current.stop(); } catch (e) { /* ignore */ }
    recRef.current = null;
    if (audioRef.current) { audioRef.current.close().catch(() => {}); audioRef.current = null; }
    setPhase((p) => (p === 'playing' ? 'ready' : p));
  };

  useEffect(() => () => stop(), []);

  useEffect(() => {
    if (ad && phase === 'ready' && canvasRef.current) drawFrame(canvasRef.current.getContext('2d'), 0.6, ad, imgsRef.current);
  }, [ad, phase]);

  const make = async () => {
    if (!product.trim() || phase === 'working') return;
    stop(); setErr(''); setVideoUrl(''); setAd(null); setPhase('working');
    const labels = ['Writing the script', 'Shooting scene 1', 'Shooting scene 2', 'Shooting scene 3'];
    setSteps(labels.map((l, i) => ({ l, s: i === 0 ? 'active' : 'wait' })));
    const mark = (i, s) => setSteps((a) => a.map((x, k) => (k === i ? { ...x, s } : x)));
    const script = await getAd(product.trim(), mood);
    mark(0, 'done');
    [1, 2, 3].forEach((i) => mark(i, 'active'));
    const seed = Math.floor(Math.random() * 1000000);
    const results = await Promise.all(script.scenes.map(async (sc, i) => {
      const p = `${sc}, ${mood.toLowerCase()} mood, cinematic advertising photo, vertical, no text, no letters`;
      const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(p)}?width=720&height=1280&seed=${seed + i}&nologo=true&model=flux`;
      const r = await loadImg(url);
      mark(i + 1, r.im ? 'done' : 'failed');
      return r;
    }));
    imgsRef.current = results.map((r) => r.im);
    taintedRef.current = results.some((r) => r.im && !r.cors);
    const got = results.filter((r) => r.im).length;
    if (got === 0) setErr('No scene images loaded, so the preview uses plain backgrounds. Click Make again to retry.');
    else if (!script.fromAI) setErr('The AI script service did not answer, so this uses a basic script. Click Make again for a better one.');
    setAd(script);
    setPhase('ready');
  };

  const play = async () => {
    if (!ad) return;
    stop();
    const AC = window.AudioContext || window.webkitAudioContext;
    const actx = new AC();
    await actx.resume();
    audioRef.current = actx;
    const out = actx.createGain();
    out.connect(actx.destination);
    const dest = actx.createMediaStreamDestination();
    out.connect(dest);
    buildMusic(actx, out, mood, TOTAL);
    const canvas = canvasRef.current;
    const c = canvas.getContext('2d');
    doneRef.current = false;
    setVideoUrl('');
    if (!taintedRef.current && window.MediaRecorder) {
      try {
        const stream = canvas.captureStream(30);
        dest.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
        const chunks = [];
        const rec = new MediaRecorder(stream, { mimeType: pickMime() });
        rec.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data); };
        rec.onstop = () => { if (doneRef.current) setVideoUrl(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType }))); };
        rec.start();
        recRef.current = rec;
      } catch (e) { console.error('record failed', e); }
    }
    setPhase('playing');
    const say = (txt, at) => timersRef.current.push(setTimeout(() => {
      if (!window.speechSynthesis) return;
      const u = new SpeechSynthesisUtterance(txt);
      u.rate = 1.02;
      window.speechSynthesis.speak(u);
    }, at * 1000));
    ad.lines.forEach((l, i) => say(l, i * SCENE + 0.5));
    say(`${ad.slogan}. ${ad.cta}.`, 3 * SCENE + 0.8);
    const t0 = performance.now();
    const tick = () => {
      const t = (performance.now() - t0) / 1000;
      drawFrame(c, Math.min(t, TOTAL - 0.01), ad, imgsRef.current);
      if (t >= TOTAL) { doneRef.current = true; stop(); return; }
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();
  };

  const chip = (on) => `px-3 py-1 rounded-full text-sm border ${on ? 'bg-accent text-white border-accent' : 'bg-surface text-primary border-border hover:border-accent'}`;

  return (
    <div className="mt-12 w-full max-w-2xl rounded-3xl border border-border bg-surface p-5 sm:p-8 text-left">
      <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary text-center">What should Awry advertise?</h2>
      <p className="mt-1 text-sm text-secondary text-center">Script, scenes, music and voice are made when you press the button.</p>

      <textarea value={product} onChange={(e) => setProduct(e.target.value)} rows={2} placeholder="Cold brew coffee for college students"
        className="mt-5 w-full bg-background border border-border rounded-2xl px-4 py-3 text-primary placeholder-secondary/70 outline-none focus:ring-2 focus:ring-accent/30 resize-none" />
      <div className="mt-3 flex flex-wrap gap-2 justify-center">
        {Object.keys(MOODS).map((m) => (<button key={m} onClick={() => setMood(m)} disabled={phase === 'working'} className={chip(mood === m)}>{m}</button>))}
      </div>
      <button onClick={make} disabled={phase === 'working' || !product.trim()}
        className="mt-4 w-full flex items-center justify-center gap-2 px-5 py-3 bg-accent text-white rounded-full font-semibold disabled:opacity-40">
        {phase === 'working' ? <><Loader2 size={18} className="animate-spin" /> Awry is working...</> : <><Wand2 size={18} /> Make my ad</>}
      </button>

      {steps.length > 0 && phase === 'working' && (
        <div className="mt-4 space-y-2">
          {steps.map((s) => (
            <div key={s.l} className="flex items-center gap-2 text-sm text-secondary">
              {s.s === 'done' ? <Check size={15} className="text-green-500" /> : s.s === 'active' ? <Loader2 size={15} className="animate-spin text-accent" /> : s.s === 'failed' ? <span className="text-red-500 text-xs">failed</span> : <span className="w-3.5 h-3.5 rounded-full border border-border" />}
              <span className={s.s === 'wait' ? 'opacity-50' : 'text-primary'}>{s.l}</span>
            </div>
          ))}
          <p className="text-xs text-secondary">Images can take 15 to 60 seconds.</p>
        </div>
      )}
      {err && <p className="mt-3 text-sm text-amber-500 text-center">{err}</p>}

      {ad && (
        <div className="mt-6 flex flex-col items-center">
          <div className="relative w-full" style={{ maxWidth: 280 }}>
            <canvas ref={canvasRef} width={W} height={H} className="w-full rounded-2xl bg-black border border-border" />
            {phase !== 'playing' && (
              <button onClick={play} className="absolute inset-0 flex items-center justify-center">
                <span className="w-14 h-14 rounded-full bg-black/70 text-white flex items-center justify-center hover:scale-105 transition-transform"><Play size={22} fill="currentColor" /></span>
              </button>
            )}
          </div>
          <div className="mt-3 flex gap-3">
            {phase === 'playing' && (
              <button onClick={stop} className="flex items-center gap-2 px-4 py-2 bg-surface border border-border text-primary rounded-full text-sm"><Square size={14} /> Stop</button>
            )}
            {videoUrl && (
              <a href={videoUrl} download="awry-ad.webm" className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-full text-sm"><Download size={16} /> Download ad</a>
            )}
          </div>
          <p className="mt-3 text-xs text-secondary text-center max-w-xs">
            {videoUrl
              ? 'The download has the visuals and music. The voice plays live in the browser and is not in the file.'
              : 'Press play. The download appears when the ad finishes playing once.'}
          </p>
        </div>
      )}
    </div>
  );
}