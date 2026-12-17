import { useState } from 'react';
import { MessageCircle, Plus } from 'lucide-react';
import Mascot, { MASCOT_KINDS } from './Mascots';
import AwryAdMaker from './AwryAdMaker';

const NAMES = { owl: 'Awry', blob: 'Pip', sprout: 'Sol', coral: 'Coral', ink: 'Ink' };
const FEATURES = [
  { k: 'coral', t: 'Ads', d: 'Headline, copy and visual, composed into one ad.' },
  { k: 'blob', t: 'Images', d: 'Describe it and get the image, in the style you pick.' },
  { k: 'sprout', t: 'App faces', d: 'Screens for your app idea, ready to react to.' },
  { k: 'ink', t: 'Live websites', d: 'A real link anyone can open.', soon: true },
];

function AdArt() {
  return (
    <svg viewBox="0 0 400 440" className="w-full h-auto block">
      <defs>
        <linearGradient id="adbg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a1408" /><stop offset=".55" stopColor="#7a3b12" /><stop offset="1" stopColor="#f0a24a" />
        </linearGradient>
        <linearGradient id="can" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#151515" /><stop offset=".35" stopColor="#4a4a4a" /><stop offset=".5" stopColor="#9a9a9a" /><stop offset=".65" stopColor="#3a3a3a" /><stop offset="1" stopColor="#101010" />
        </linearGradient>
        <radialGradient id="glow" cx=".72" cy=".4" r=".5">
          <stop offset="0" stopColor="#ffd9a0" stopOpacity=".7" /><stop offset="1" stopColor="#ffd9a0" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="400" height="440" fill="url(#adbg)" />
      <rect width="400" height="440" fill="url(#glow)" />
      <text x="24" y="42" fill="#fff" fillOpacity=".85" fontSize="13" letterSpacing="4" fontWeight="700">NOCTURNE</text>
      <ellipse cx="272" cy="408" rx="64" ry="8" fill="#000" opacity=".4" />
      <rect x="214" y="150" width="116" height="256" rx="16" fill="url(#can)" />
      <rect x="214" y="150" width="116" height="24" rx="12" fill="#cfcfcf" opacity=".45" />
      <rect x="214" y="238" width="116" height="96" fill="#c8742a" />
      <text x="272" y="280" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="800">COLD</text>
      <text x="272" y="306" textAnchor="middle" fill="#fff" fontSize="21" fontWeight="800">BREW</text>
      <rect x="228" y="162" width="9" height="230" rx="4" fill="#fff" opacity=".18" />
      <rect x="150" y="364" width="46" height="46" rx="9" fill="#dff3ff" opacity=".55" transform="rotate(-14 173 387)" />
      <rect x="334" y="372" width="38" height="38" rx="8" fill="#dff3ff" opacity=".5" transform="rotate(18 353 391)" />
      <rect x="196" y="388" width="30" height="28" rx="7" fill="#dff3ff" opacity=".4" transform="rotate(8 211 402)" />
      {[[232, 192, 3], [250, 216, 2.5], [302, 200, 3.5], [314, 228, 2.5], [240, 346, 3], [308, 354, 3], [288, 184, 2]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" opacity=".55" />
      ))}
      <text x="24" y="190" fill="#fff" fontSize="46" fontWeight="800">Cold.</text>
      <text x="24" y="238" fill="#fff" fontSize="46" fontWeight="800">Smooth.</text>
      <text x="24" y="286" fill="#ffd9a0" fontSize="46" fontWeight="800">Yours.</text>
      <text x="24" y="318" fill="#fff" fillOpacity=".8" fontSize="14">Slow-steeped for 18 hours.</text>
      <rect x="24" y="340" width="132" height="42" rx="21" fill="#0866FF" />
      <text x="90" y="366" textAnchor="middle" fill="#fff" fontSize="14" fontWeight="700">Order now</text>
    </svg>
  );
}

function AdFrame() {
  return (
    <div className="w-full max-w-[360px] rounded-xl overflow-hidden bg-white text-[#0b1220] shadow-2xl">
      <div className="flex items-center gap-2 p-3">
        <Mascot kind="coral" size={34} />
        <div className="leading-tight">
          <div className="text-sm font-semibold">Nocturne Coffee</div>
          <div className="text-[11px] text-gray-500">Sponsored</div>
        </div>
      </div>
      <p className="px-3 pb-3 text-sm">Cold brew that actually tastes like coffee.</p>
      <AdArt />
      <div className="flex items-center justify-between gap-3 p-3 bg-[#f0f2f5]">
        <div className="leading-tight">
          <div className="text-[11px] text-gray-500">nocturne.co</div>
          <div className="text-sm font-semibold">Cold Brew, 6-pack</div>
        </div>
        <span className="px-4 py-1.5 rounded-md bg-[#dfe3ea] text-sm font-semibold">Shop now</span>
      </div>
    </div>
  );
}

function AppArt() {
  return (
    <svg viewBox="0 0 260 500" className="h-full w-auto block">
      <rect x="4" y="4" width="252" height="492" rx="36" fill="#0b0f1a" stroke="#2a3350" strokeWidth="4" />
      <rect x="96" y="14" width="68" height="16" rx="8" fill="#000" />
      <text x="24" y="66" fill="#8ea0c9" fontSize="12">Today</text>
      <text x="24" y="92" fill="#fff" fontSize="22" fontWeight="700">Good morning</text>
      <circle cx="130" cy="190" r="62" fill="none" stroke="#1d2640" strokeWidth="14" />
      <circle cx="130" cy="190" r="62" fill="none" stroke="#34d399" strokeWidth="14" strokeDasharray="270 390" strokeLinecap="round" transform="rotate(-90 130 190)" />
      <text x="130" y="192" textAnchor="middle" fill="#fff" fontSize="26" fontWeight="800">8,420</text>
      <text x="130" y="212" textAnchor="middle" fill="#8ea0c9" fontSize="11">steps today</text>
      <rect x="24" y="274" width="100" height="78" rx="16" fill="#121a2e" />
      <text x="38" y="300" fill="#8ea0c9" fontSize="11">Heart</text>
      <text x="38" y="330" fill="#fff" fontSize="20" fontWeight="700">72 bpm</text>
      <rect x="136" y="274" width="100" height="78" rx="16" fill="#121a2e" />
      <text x="150" y="300" fill="#8ea0c9" fontSize="11">Sleep</text>
      <text x="150" y="330" fill="#fff" fontSize="20" fontWeight="700">7h 40m</text>
      {[30, 52, 40, 70, 58, 80, 46].map((h, i) => (
        <rect key={i} x={30 + i * 29} y={430 - h} width="18" height={h} rx="6" fill={i === 5 ? '#34d399' : '#26314f'} />
      ))}
    </svg>
  );
}

export default function AwryLanding({ ready, onChat, onCreate }) {
  const [tab, setTab] = useState('ad');
  const tabCls = (on) => `px-4 py-1.5 rounded-full text-sm border ${on ? 'bg-accent text-white border-accent' : 'bg-surface text-primary border-border hover:border-accent'}`;

  return (
    <div className="flex flex-col items-center text-center">
      <style>{`@keyframes awryFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}@keyframes awryBlink{0%,92%,100%{transform:scaleY(1)}95%{transform:scaleY(.1)}}@keyframes awryPop{0%{opacity:0;transform:scale(.5)}70%{transform:scale(1.08)}100%{opacity:1;transform:scale(1)}}`}</style>

      <div className="h-32 flex items-center justify-center">
        {ready
          ? <div style={{ animation: 'awryPop .55s ease-out' }}><Mascot kind="owl" size={120} float /></div>
          : <div className="w-24 h-24 rounded-3xl bg-surface animate-pulse" />}
      </div>

      {ready ? (
        <>
          <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight text-primary max-w-3xl">Meet Awry, AI that builds it for you</h1>
          <p className="mt-3 text-secondary max-w-xl">Ads, images, app designs and live websites, built around what you want to make.</p>
          <div className="mt-6 flex flex-col sm:flex-row gap-3">
            <button onClick={onChat} className="flex items-center justify-center gap-2 px-6 py-2.5 bg-accent text-white rounded-full font-medium hover:bg-accent/80 transition-colors">
              <MessageCircle size={18} /> Chat with Awry
            </button>
            <button onClick={onCreate} className="flex items-center justify-center gap-2 px-6 py-2.5 bg-surface border border-border text-primary rounded-full font-medium hover:bg-surface-hover transition-colors">
              <Plus size={18} /> Create agent
            </button>
          </div>
        </>
      ) : (
        <div className="mt-6 flex flex-col items-center gap-3">
          <div className="h-10 w-80 rounded-lg bg-surface animate-pulse" />
          <div className="h-4 w-64 rounded bg-surface animate-pulse" />
        </div>
      )}

      <AwryAdMaker />

      <h2 className="mt-20 text-3xl sm:text-4xl font-bold tracking-tight text-primary">Built around what you make</h2>
      <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4 w-full text-left">
        {FEATURES.map((f) => (
          <div key={f.t} className="rounded-2xl border border-border bg-surface p-5 flex items-center gap-4">
            <Mascot kind={f.k} size={64} />
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-semibold text-primary">{f.t}</h3>
                {f.soon && <span className="text-[10px] px-2 py-0.5 rounded-full bg-accent/15 text-accent">Soon</span>}
              </div>
              <p className="text-sm text-secondary mt-1">{f.d}</p>
            </div>
          </div>
        ))}
      </div>

      <h2 className="mt-20 text-3xl sm:text-4xl font-bold tracking-tight text-primary">Each with an identity of <span className="text-accent">its own.</span></h2>
      <div className="mt-8 flex flex-wrap justify-center gap-8">
        {MASCOT_KINDS.map((k, i) => (
          <div key={k} className="flex flex-col items-center gap-2">
            <Mascot kind={k} size={84} float delay={i * 0.4} />
            <span className="text-sm text-secondary">{NAMES[k]}</span>
          </div>
        ))}
      </div>

      <h2 className="mt-20 text-2xl font-semibold text-primary">Ready to build with Awry?</h2>
      <button onClick={onChat} className="mt-4 flex items-center gap-2 px-6 py-2.5 bg-accent text-white rounded-full font-medium hover:bg-accent/80 transition-colors">
        <MessageCircle size={18} /> Chat with Awry
      </button>
    </div>
  );
}