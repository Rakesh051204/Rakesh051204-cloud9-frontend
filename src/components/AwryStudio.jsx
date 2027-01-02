import { useState, useRef, useEffect } from 'react';
import { Image as ImageIcon, Megaphone, Smartphone, Wand2, Download, Loader2, Check } from 'lucide-react';

const MODES = [
  { id: 'image', label: 'Image', icon: ImageIcon, ph: 'A neon city at night, rain, cinematic' },
  { id: 'ad', label: 'Ad', icon: Megaphone, ph: 'Cold brew coffee for college students' },
  { id: 'app', label: 'App face', icon: Smartphone, ph: 'Fitness tracker app, dark UI, big charts' },
];
const STEPS = {
  image: ['Reading your prompt', 'Writing the visual brief', 'Rendering the image', 'Saving to Library'],
  ad: ['Reading your product', 'Writing headline and copy', 'Shooting the visual', 'Composing the ad', 'Saving to Library'],
  app: ['Reading your idea', 'Planning the screens', 'Rendering the app face', 'Saving to Library'],
};
const STYLES = ['Cinematic', 'Minimal', 'Neon', 'Luxury', 'Playful', 'Retro'];
const SIZES = { Square: [1024, 1024], Wide: [1344, 768], Tall: [768, 1344] };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const imgUrl = (p, w, h, seed) =>
  `https://image.pollinations.ai/prompt/${encodeURIComponent(p)}?width=${w}&height=${h}&seed=${seed}&nologo=true&model=flux`;

const preload = (url) => new Promise((res) => {
  const im = new Image();
  const t = setTimeout(() => res('timeout'), 90000);
  im.onload = () => { clearTimeout(t); res('ok'); };
  im.onerror = () => { clearTimeout(t); res('error'); };
  im.src = url;
});

function saveToLibrary(item) {
  try {
    const list = JSON.parse(localStorage.getItem('awry_library') || '[]');
    list.unshift(item);
    localStorage.setItem('awry_library', JSON.stringify(list.slice(0, 200)));
    window.dispatchEvent(new Event('awry-library'));
  } catch (e) { console.error(e); }
}

async function getCopy(product, style) {
  try {
    const q = `Write ad copy for: ${product}. Style: ${style}. Reply ONLY with JSON like {"headline":"max 6 words","tagline":"max 14 words","cta":"max 3 words"}`;
    const r = await fetch('https://text.pollinations.ai/' + encodeURIComponent(q));
    const t = await r.text();
    const m = t.match(/\{[\s\S]*\}/);
    const j = JSON.parse(m[0]);
    if (j.headline) return { headline: j.headline, tagline: j.tagline || '', cta: j.cta || 'Shop now' };
  } catch (e) { /* fall through */ }
  return { headline: product.split(/\s+/).slice(0, 5).join(' '), tagline: 'Made for you. Try it today.', cta: 'Shop now' };
}

function wrap(ctx, text, maxW) {
  const words = String(text).split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

async function download(r) {
  try {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = r.url;
    await new Promise((ok, no) => { img.onload = ok; img.onerror = no; });
    const c = document.createElement('canvas');
    c.width = img.naturalWidth; c.height = img.naturalHeight;
    const x = c.getContext('2d');
    x.drawImage(img, 0, 0);
    if (r.type === 'ad') {
      const g = x.createLinearGradient(0, c.height * 0.4, 0, c.height);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.88)');
      x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
      const pad = c.width * 0.07;
      const maxW = c.width - pad * 2;
      x.fillStyle = '#fff'; x.textBaseline = 'top';
      const hs = c.width * 0.075;
      x.font = `bold ${hs}px sans-serif`;
      const hl = wrap(x, r.headline, maxW);
      const ts = c.width * 0.032;
      x.font = `${ts}px sans-serif`;
      const tl = wrap(x, r.tagline, maxW);
      const btnH = c.width * 0.07;
      const total = hl.length * hs * 1.1 + tl.length * ts * 1.4 + btnH + pad * 0.8;
      let y = c.height - pad - total;
      x.font = `bold ${hs}px sans-serif`;
      hl.forEach((l) => { x.fillText(l, pad, y); y += hs * 1.1; });
      x.font = `${ts}px sans-serif`; x.fillStyle = 'rgba(255,255,255,0.85)';
      tl.forEach((l) => { x.fillText(l, pad, y); y += ts * 1.4; });
      y += pad * 0.4;
      x.font = `bold ${ts}px sans-serif`;
      const bw = x.measureText(r.cta).width + pad;
      x.fillStyle = '#0866FF'; x.fillRect(pad, y, bw, btnH);
      x.fillStyle = '#fff'; x.textBaseline = 'middle';
      x.fillText(r.cta, pad + pad / 2, y + btnH / 2);
    }
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `awry-${r.id}.png`;
    a.click();
  } catch (e) {
    window.open(r.url, '_blank');
  }
}

const chip = (on) =>
  `px-3 py-1 rounded-full text-xs border ${on ? 'bg-[#0866FF] text-white border-[#0866FF]' : 'bg-white text-[#0b1220] border-[#c9d6ee] hover:border-[#0866FF]'}`;

export default function AwryStudio() {
  const [mode, setMode] = useState('image');
  const [text, setText] = useState('');
  const [style, setStyle] = useState('Cinematic');
  const [size, setSize] = useState('Square');
  const [running, setRunning] = useState(false);
  const [labels, setLabels] = useState([]);
  const [steps, setSteps] = useState([]);
  const [typed, setTyped] = useState('');
  const [result, setResult] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [err, setErr] = useState('');
  const alive = useRef(true);

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  const cur = MODES.find((m) => m.id === mode);
  const mark = (i, v) => setSteps((a) => a.map((x, k) => (k === i ? v : x)));
  const typeLine = async (s) => {
    for (const ch of s) {
      if (!alive.current) return;
      setTyped((t) => t + ch);
      await wait(16);
    }
  };

  const generate = async () => {
    if (!text.trim() || running) return;
    const plan = STEPS[mode];
    setRunning(true); setErr(''); setResult(null); setRevealed(false); setTyped('');
    setLabels(plan); setSteps(plan.map(() => 'wait'));
    const [w, h] = SIZES[size];
    const seed = Math.floor(Math.random() * 1000000);
    let prompt = `${text}, ${style} style, high detail`;
    let copy = {};
    let i = 0;

    mark(i, 'active');
    await typeLine(`> ${mode}: ${text.trim()}\n`);
    mark(i, 'done'); i++;

    mark(i, 'active');
    if (mode === 'ad') {
      copy = await getCopy(text, style);
      await typeLine(`headline: ${copy.headline}\ntagline: ${copy.tagline}\ncta: ${copy.cta}\n`);
      prompt = `advertising photo for ${text}, ${style} style, studio lighting, empty space at the bottom, no text, no letters`;
    } else {
      if (mode === 'app') prompt = `UI design mockup of a mobile app: ${text}, ${style} style, clean modern interface, dribbble shot, high fidelity`;
      await typeLine(`prompt: ${prompt}\n`);
    }
    mark(i, 'done'); i++;

    mark(i, 'active');
    await typeLine('rendering image, can take 10-30s...\n');
    const item = { id: String(Date.now()), type: mode, prompt: text.trim(), url: imgUrl(prompt, w, h, seed), w, h, createdAt: Date.now(), ...copy };
    const status = await preload(item.url);
    if (status !== 'ok') {
      await typeLine('image failed.\n');
      setErr('Image failed. Click Build again.');
      setRunning(false);
      return;
    }
    mark(i, 'done'); i++;

    if (mode === 'ad') {
      mark(i, 'active');
      await typeLine('placing text on the image...\n');
      await wait(400);
      mark(i, 'done'); i++;
    }

    setResult(item);
    await wait(80);
    setRevealed(true);
    mark(i, 'active');
    saveToLibrary(item);
    await typeLine('saved to Library.\n');
    mark(i, 'done');
    setRunning(false);
  };

  return (
    <div className="mt-12 w-full rounded-3xl p-5 sm:p-8 bg-gradient-to-b from-transparent to-[#cfe0ff] text-[#0b1220] shadow-card">
      <h2 className="text-center text-2xl sm:text-3xl font-bold tracking-tight">What should Awry build?</h2>
      <p className="text-center text-sm text-[#44506a] mt-1">Pick a mode, describe it, watch Awry work.</p>

      <div className="mt-5 flex justify-center gap-2 flex-wrap">
        {MODES.map((m) => {
          const I = m.icon;
          const on = mode === m.id;
          return (
            <button key={m.id} onClick={() => setMode(m.id)} disabled={running}
              className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm border ${on ? 'bg-[#0866FF] text-white border-[#0866FF]' : 'bg-white text-[#0b1220] border-[#c9d6ee] hover:border-[#0866FF]'}`}>
              <I size={15} /> {m.label}
            </button>
          );
        })}
      </div>

      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} placeholder={cur.ph}
        className="mt-4 w-full bg-white border border-[#c9d6ee] rounded-2xl px-4 py-3 text-[#0b1220] placeholder-gray-400 outline-none focus:ring-2 focus:ring-[#0866FF]/40 resize-none" />

      <div className="mt-3 flex flex-wrap gap-2 justify-center">
        {STYLES.map((s) => (<button key={s} onClick={() => setStyle(s)} className={chip(style === s)}>{s}</button>))}
      </div>
      <div className="mt-2 flex flex-wrap gap-2 justify-center">
        {Object.keys(SIZES).map((s) => (<button key={s} onClick={() => setSize(s)} className={chip(size === s)}>{s}</button>))}
      </div>

      <button onClick={generate} disabled={running || !text.trim()}
        className="mt-5 w-full flex items-center justify-center gap-2 px-5 py-3 bg-[#0866FF] hover:bg-[#0a58d6] text-white rounded-full font-semibold disabled:opacity-40">
        {running ? <><Loader2 size={18} className="animate-spin" /> Awry is working...</> : <><Wand2 size={18} /> Build {cur.label.toLowerCase()}</>}
      </button>
      {err && <p className="mt-2 text-sm text-red-600 text-center">{err}</p>}

      {steps.length > 0 && (
        <div className="mt-6 rounded-2xl bg-[#0d0d10] text-gray-200 border border-[#23232a] overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-[#23232a] bg-[#121216]">
            <span className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
            <span className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
            <span className="ml-2 text-xs text-gray-400">Awry's computer</span>
            <span className={`ml-auto text-[11px] px-2 py-0.5 rounded-full ${running ? 'bg-[#0866FF]/20 text-[#7aa7ff]' : err ? 'bg-red-500/15 text-red-400' : 'bg-green-500/15 text-green-400'}`}>
              {running ? 'Working' : err ? 'Failed' : 'Done'}
            </span>
          </div>
          <div className="grid sm:grid-cols-[220px_1fr]">
            <div className="p-4 space-y-2.5 border-b sm:border-b-0 sm:border-r border-[#23232a]">
              {labels.map((l, i) => (
                <div key={l} className="flex items-center gap-2 text-xs">
                  {steps[i] === 'done' ? <Check size={14} className="text-green-400" />
                    : steps[i] === 'active' ? <Loader2 size={14} className="animate-spin text-[#7aa7ff]" />
                    : <span className="w-3.5 h-3.5 rounded-full border border-[#3a3a44]" />}
                  <span className={steps[i] === 'wait' ? 'text-gray-500' : 'text-gray-200'}>{l}</span>
                </div>
              ))}
            </div>
            <pre className="p-4 text-xs font-mono text-green-300/90 whitespace-pre-wrap min-h-[130px]">
              {typed}{running && <span className="animate-pulse">|</span>}
            </pre>
          </div>

          {result && (
            <div className="p-4 border-t border-[#23232a]">
              <div className="relative mx-auto rounded-xl overflow-hidden border border-[#23232a] bg-black"
                   style={{ maxWidth: result.h > result.w ? 360 : 620, aspectRatio: `${result.w} / ${result.h}` }}>
                <img src={result.url} alt={result.prompt}
                  className={`absolute inset-0 w-full h-full object-cover transition-all duration-1000 ${revealed ? 'blur-0 scale-100 opacity-100' : 'blur-2xl scale-110 opacity-0'}`} />
                {result.type === 'ad' && (
                  <div className={`absolute inset-x-0 bottom-0 p-5 bg-gradient-to-t from-black/90 via-black/50 to-transparent transition-opacity duration-1000 delay-500 ${revealed ? 'opacity-100' : 'opacity-0'}`}>
                    <h3 className="text-white text-2xl sm:text-3xl font-bold leading-tight">{result.headline}</h3>
                    <p className="text-white/80 text-sm mt-1">{result.tagline}</p>
                    <span className="inline-block mt-3 px-4 py-2 bg-[#0866FF] text-white text-sm font-semibold rounded-full">{result.cta}</span>
                  </div>
                )}
              </div>
              <div className="mt-3 flex justify-center gap-3">
                <button onClick={() => download(result)} className="flex items-center gap-2 px-4 py-2 bg-white text-[#0b1220] rounded-full text-sm hover:bg-gray-100">
                  <Download size={16} /> Download
                </button>
                <button onClick={generate} disabled={running} className="flex items-center gap-2 px-4 py-2 bg-[#1a1a20] border border-[#2a2a33] text-gray-200 rounded-full text-sm hover:border-[#0866FF] disabled:opacity-40">
                  <Wand2 size={16} /> Try again
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}