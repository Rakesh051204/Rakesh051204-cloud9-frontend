import { useState } from 'react';

const FG = '#e8e8e4';
const MUTED = 'rgba(255,255,255,0.55)';
const LINE = 'rgba(255,255,255,0.14)';
const BG = '#161615';
const PAL = ['#7aa7ff', '#5fcf8a', '#ff9a6b', '#ff7ab6', '#a78bfa', '#f5d061'];
const btn = { border: 'none', background: 'rgba(255,255,255,0.08)', color: FG, borderRadius: 10, padding: '7px 14px', fontSize: 13, cursor: 'pointer', whiteSpace: 'nowrap' };

const PRESETS = [
  { id: 'bounce', n: 'Bounce', ease: 'cubic-bezier(0.28,0.84,0.42,1)', kf: (D) => '0%,100%{transform:translateY(0)}50%{transform:translateY(' + (-D) + 'px)}' },
  { id: 'spin', n: 'Spin', ease: 'linear', kf: () => '0%{transform:rotate(0deg)}100%{transform:rotate(360deg)}' },
  { id: 'float', n: 'Float', ease: 'ease-in-out', kf: (D) => '0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(' + (-D / 2) + 'px) rotate(6deg)}' },
  { id: 'pulse', n: 'Pulse', ease: 'ease-in-out', kf: (D) => '0%,100%{transform:scale(1);opacity:1}50%{transform:scale(' + (1 + D / 100) + ');opacity:.7}' },
  { id: 'shake', n: 'Shake', ease: 'ease-in-out', kf: (D) => '0%,100%{transform:translateX(0)}20%{transform:translateX(' + (-D / 3) + 'px)}40%{transform:translateX(' + (D / 3) + 'px)}60%{transform:translateX(' + (-D / 4) + 'px)}80%{transform:translateX(' + (D / 4) + 'px)}' },
  { id: 'wobble', n: 'Wobble', ease: 'ease-in-out', kf: (D) => '0%,100%{transform:rotate(' + (-D / 4) + 'deg)}50%{transform:rotate(' + (D / 4) + 'deg)}' },
  { id: 'slide', n: 'Slide', ease: 'ease-in-out', kf: (D) => '0%,100%{transform:translateX(' + (-D) + 'px)}50%{transform:translateX(' + D + 'px)}' },
  { id: 'fade', n: 'Fade in', ease: 'ease-out', kf: (D) => '0%{opacity:0;transform:translateY(' + (D / 2) + 'px)}60%,100%{opacity:1;transform:translateY(0)}' },
];
const SHAPES = { Circle: '50%', Square: '12px', Blob: '60% 40% 55% 45%' };

const RANGE_CSS = '.st-rg{-webkit-appearance:none;appearance:none;width:100%;height:6px;border-radius:3px;outline:none;cursor:pointer}.st-rg::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:18px;height:18px;border-radius:50%;background:#fff;border:2px solid #7aa7ff;box-shadow:0 1px 4px rgba(0,0,0,.4)}.st-rg::-moz-range-thumb{width:16px;height:16px;border-radius:50%;background:#fff;border:2px solid #7aa7ff}';

function Slider({ label, v, min, max, step, on, unit }) {
  const pct = Math.round((v - min) / (max - min) * 100);
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <span style={{ width: 66, color: MUTED, fontSize: 12.5 }}>{label}</span>
      <input className="st-rg" type="range" min={min} max={max} step={step} value={v} onChange={(e) => on(Number(e.target.value))} style={{ background: 'linear-gradient(90deg,#7aa7ff ' + pct + '%,rgba(255,255,255,0.16) ' + pct + '%)' }} />
      <span style={{ width: 52, textAlign: 'right', color: FG, fontSize: 12.5 }}>{v + unit}</span>
    </div>
  );
}

export function AnimPro() {
  const [id, setId] = useState('bounce');
  const [shape, setShape] = useState('Circle');
  const [ci, setCi] = useState(0);
  const [dur, setDur] = useState(1.4);
  const [D, setD] = useState(70);
  const [key, setKey] = useState(0);
  const cur = PRESETS.filter((p) => p.id === id)[0];
  const color = PAL[ci];
  const css = PRESETS.map((p) => '@keyframes sa-' + p.id + '{' + p.kf(D) + '}@keyframes sm-' + p.id + '{' + p.kf(D * 0.28) + '}').join('') + RANGE_CSS;
  const box = (size) => ({ width: size, height: size, background: color, borderRadius: SHAPES[shape], boxShadow: '0 8px 22px ' + color + '55' });
  const copy = () => { try { navigator.clipboard.writeText('@keyframes sa-' + cur.id + '{' + cur.kf(D) + '}\n.box{width:56px;height:56px;background:' + color + ';border-radius:' + SHAPES[shape] + ';animation:sa-' + cur.id + ' ' + dur + 's ' + cur.ease + ' infinite}'); } catch (e) {} };
  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', gap: 14, overflow: 'auto' }}>
      <style>{css}</style>
      <div style={{ height: 210, flexShrink: 0, border: '1px solid ' + LINE, borderRadius: 16, background: 'radial-gradient(circle at 50% 65%, rgba(122,167,255,0.12), transparent 62%), ' + BG, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
        <div key={key + id} style={{ ...box(58), animation: 'sa-' + id + ' ' + dur + 's ' + cur.ease + ' infinite' }} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
        {PRESETS.map((p) => (
          <button key={p.id} onClick={() => { setId(p.id); setKey((n) => n + 1); }} style={{ height: 88, borderRadius: 14, cursor: 'pointer', background: 'rgba(255,255,255,0.05)', border: id === p.id ? '1.5px solid #7aa7ff' : '1px solid ' + LINE, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, color: id === p.id ? '#fff' : MUTED, fontSize: 12.5, overflow: 'hidden' }}>
            <div style={{ ...box(20), boxShadow: 'none', animation: 'sm-' + p.id + ' ' + dur + 's ' + p.ease + ' infinite' }} />
            {p.n}
          </button>
        ))}
      </div>
      <Slider label="Speed" v={dur} min={0.4} max={4} step={0.1} on={setDur} unit="s" />
      <Slider label="Distance" v={D} min={20} max={160} step={5} on={setD} unit="px" />
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
        {PAL.map((c, i) => <button key={c} onClick={() => setCi(i)} style={{ width: 24, height: 24, borderRadius: 12, background: c, cursor: 'pointer', border: ci === i ? '2px solid #fff' : '2px solid transparent', boxSizing: 'border-box' }} />)}
        <span style={{ width: 8 }} />
        {Object.keys(SHAPES).map((s) => <button key={s} onClick={() => setShape(s)} style={{ ...btn, background: shape === s ? 'rgba(255,255,255,0.22)' : 'rgba(255,255,255,0.08)' }}>{s}</button>)}
        <span style={{ flex: 1 }} />
        <button style={btn} onClick={() => setKey((n) => n + 1)}>Replay</button>
        <button style={btn} onClick={copy}>Copy CSS</button>
      </div>
    </div>
  );
}