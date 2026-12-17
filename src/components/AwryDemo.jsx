import { useState, useEffect } from 'react';
import { Check, Loader2 } from 'lucide-react';

const PROMPT = 'Make an ad for cold brew coffee';
const STEPS = ['Writing headline and copy', 'Shooting the visual', 'Composing the ad'];

export default function AwryDemo() {
  const [typed, setTyped] = useState('');
  const [done, setDone] = useState(0);
  const [show, setShow] = useState(false);

  useEffect(() => {
    let dead = false;
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    (async () => {
      while (!dead) {
        setTyped(''); setDone(0); setShow(false);
        for (let i = 1; i <= PROMPT.length && !dead; i++) { setTyped(PROMPT.slice(0, i)); await wait(45); }
        await wait(400);
        for (let s = 1; s <= STEPS.length && !dead; s++) { await wait(900); setDone(s); }
        await wait(500);
        if (!dead) setShow(true);
        await wait(3500);
      }
    })();
    return () => { dead = true; };
  }, []);

  return (
    <div className="w-full max-w-2xl rounded-2xl border border-border bg-[#0d0d10] overflow-hidden text-left shadow-card">
      <div className="flex items-center gap-2 px-4 py-2 border-b border-[#23232a] bg-[#121216]">
        <span className="w-2.5 h-2.5 rounded-full bg-red-400/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-yellow-400/70" />
        <span className="w-2.5 h-2.5 rounded-full bg-green-400/70" />
        <span className="ml-2 text-xs text-gray-400">Awry's computer</span>
      </div>
      <div className="grid sm:grid-cols-2 gap-4 p-4 h-auto sm:h-56">
        <div>
          <div className="rounded-lg border border-[#23232a] bg-black/40 px-3 py-2 text-sm text-gray-200 min-h-[38px]">
            {typed}<span className="animate-pulse">|</span>
          </div>
          <div className="mt-3 space-y-2">
            {STEPS.map((s, i) => (
              <div key={s} className="flex items-center gap-2 text-xs text-gray-400">
                {i < done ? <Check size={14} className="text-green-400" /> : i === done && typed.length === PROMPT.length ? <Loader2 size={14} className="animate-spin text-[#7aa7ff]" /> : <span className="w-3.5 h-3.5 rounded-full border border-[#3a3a44]" />}
                <span className={i < done ? 'text-gray-200' : ''}>{s}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="relative rounded-xl overflow-hidden border border-[#23232a] bg-black/30 min-h-[170px]">
          <div className={`absolute inset-0 flex flex-col justify-end p-4 bg-gradient-to-br from-amber-700 via-orange-900 to-stone-900 transition-all duration-700 ${show ? 'opacity-100 blur-0' : 'opacity-0 blur-xl'}`}>
            <p className="text-white text-xl font-bold leading-tight">Cold. Smooth. Yours.</p>
            <p className="text-white/70 text-xs mt-1">Slow-steeped for 18 hours.</p>
            <span className="mt-3 self-start px-3 py-1.5 bg-[#0866FF] text-white text-xs font-semibold rounded-full">Order now</span>
          </div>
        </div>
      </div>
    </div>
  );
}