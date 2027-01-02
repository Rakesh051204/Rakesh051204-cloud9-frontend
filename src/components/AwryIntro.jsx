import { useState, useEffect } from 'react';
import { Play, Pause, X } from 'lucide-react';
import Mascot from './Mascots';

const SLIDES = [
  { a: 'Meet ', b: 'Awry.', kinds: ['owl'] },
  { a: 'Each with an identity of ', b: 'its own.', kinds: ['owl', 'drop', 'star', 'case', 'tri', 'heart'] },
  { a: 'Builds ads, images and ', b: 'app designs.', kinds: ['owl'] },
  { a: 'Websites that go ', b: 'live.', kinds: ['owl'] },
];
const MS = 2600;

export default function AwryIntro() {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [i, setI] = useState(0);

  useEffect(() => {
    if (!open || !playing) return;
    const t = setTimeout(() => setI((n) => (n + 1) % SLIDES.length), MS);
    return () => clearTimeout(t);
  }, [open, playing, i]);

  if (!open) {
    return (
      <button onClick={() => { setI(0); setPlaying(true); setOpen(true); }}
        className="group relative w-full max-w-2xl h-56 sm:h-72 rounded-2xl overflow-hidden border border-border bg-gradient-to-br from-[#cfe0ff] via-[#e8f0ff] to-transparent">
        <div className="absolute inset-0 flex items-end justify-center gap-4 pb-6 opacity-70">
          {['owl', 'drop', 'star', 'tri'].map((k) => <Mascot key={k} kind={k} size={64} />)}
        </div>
        <span className="absolute inset-0 flex items-center justify-center">
          <span className="w-14 h-14 rounded-full bg-[#0b1220]/85 text-white flex items-center justify-center group-hover:scale-105 transition-transform">
            <Play size={22} fill="currentColor" />
          </span>
        </span>
      </button>
    );
  }

  const s = SLIDES[i];
  return (
    <div className="relative w-full max-w-2xl h-56 sm:h-72 rounded-2xl overflow-hidden border border-border bg-white text-[#0b1220] flex items-center justify-center">
      <style>{`@keyframes awryBar{from{width:0}to{width:100%}}@keyframes awryIn{from{opacity:0;transform:translateY(8px) scale(.96)}to{opacity:1;transform:none}}`}</style>
      <div key={i} className="flex flex-col items-center gap-4 px-6 text-center" style={{ animation: 'awryIn .45s ease-out' }}>
        <div className="flex items-end justify-center gap-3 flex-wrap">
          {s.kinds.map((k) => <Mascot key={k} kind={k} size={s.kinds.length > 1 ? 56 : 96} />)}
        </div>
        <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">{s.a}<span className="text-[#0866FF]">{s.b}</span></h3>
      </div>
      <div className="absolute bottom-0 inset-x-0 h-1 bg-black/10">
        <div key={`${i}-${playing}`} className="h-full bg-[#0866FF]" style={playing ? { animation: `awryBar ${MS}ms linear forwards` } : { width: 0 }} />
      </div>
      <button onClick={() => setPlaying((p) => !p)} className="absolute bottom-3 left-3 w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center">
        {playing ? <Pause size={14} /> : <Play size={14} />}
      </button>
      <button onClick={() => setOpen(false)} className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/10 hover:bg-black/20 flex items-center justify-center">
        <X size={16} />
      </button>
    </div>
  );
}