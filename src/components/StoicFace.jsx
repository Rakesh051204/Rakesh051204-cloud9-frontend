import { useEffect, useRef, useState } from 'react';

const CSS = `
.sfc { position: relative; display: inline-block; flex-shrink: 0; line-height: 0; }
.sfc svg { overflow: visible; }
.sfc .head { transition: transform .5s ease; }
.sfc .eyes { transform-origin: 24px 22px; animation: sfcBlink 4.5s infinite; }
.sfc .hand { transform-origin: 39px 44px; animation: sfcHand 2.6s ease-in-out both; }
.sfc .edit { position: absolute; left: 75%; bottom: -4px; display: none; white-space: nowrap; line-height: 1; padding: 6px 10px; border-radius: 99px; border: 1px solid #444; background: #222; color: #eee; font-size: 12px; cursor: pointer; z-index: 5; }
.sfc:hover .edit { display: block; }
.sfc .menu { position: absolute; top: 105%; left: 50%; transform: translateX(-50%); display: flex; gap: 6px; padding: 8px; border-radius: 12px; border: 1px solid #444; background: #222; z-index: 20; }
.sfc .menu button { line-height: 1; padding: 7px 10px; border-radius: 8px; border: 0; background: #333; color: #eee; font-size: 12px; cursor: pointer; }
@keyframes sfcBlink { 0%, 92%, 100% { transform: scaleY(1); } 95% { transform: scaleY(.1); } }
@keyframes sfcHand { 0%, 100% { opacity: 0; transform: translateY(6px); } 15%, 85% { opacity: 1; transform: translateY(0); } 40% { transform: rotate(-16deg); } 60% { transform: rotate(14deg); } }`;

const HATS = {
  Crown: <path d="M28 8l1-9 5 5 4-7 3 8 6-3-4 10z" />,
  Cap: <path d="M27 7q3-11 13-7 6 3 5 11l9 3q-3 4-10 1z" />,
  Beret: <path d="M25 7q4-11 18-6 9 5 3 11-10-2-21-5zM37-1l2-4" />,
  None: null,
};
const readHat = () => { try { return localStorage.getItem('stoic_hat') || 'Crown'; } catch { return 'Crown'; } };

const ACT_CSS = `
.fa-find { animation: faFind 1.2s ease-in-out infinite alternate; }
.fa-glow { animation: faGlow .8s ease-in-out infinite alternate; }
.fa-rub { animation: faRub .5s ease-in-out infinite alternate; }
.fa-hit { transform-origin: 44px 46px; animation: faHit .45s ease-in infinite alternate; }
.fa-tapL { animation: faTap .22s ease-in-out infinite alternate; }
.fa-tapR { animation: faTap .22s .11s ease-in-out infinite alternate; }
.fa-wave { transform-origin: 41px 45px; animation: faWave .5s ease-in-out infinite alternate; }
@keyframes faFind { from { transform: translate(-12px, 0); } to { transform: translate(2px, -5px); } }
@keyframes faGlow { from { opacity: .35; } to { opacity: 1; } }
@keyframes faRub { from { transform: translateX(-3px); } to { transform: translateX(3px); } }
@keyframes faHit { from { transform: rotate(25deg); } to { transform: rotate(-35deg); } }
@keyframes faTap { from { transform: translateY(0); } to { transform: translateY(-3px); } }
@keyframes faWave { from { transform: rotate(-20deg); } to { transform: rotate(18deg); } }`;

const Palm = ({ x, y }) => <g transform={`translate(${x} ${y})`} fill="#fff" strokeWidth="1.8"><circle r="4.8" /><path d="M-1.5-4v3M2-4v3" fill="none" strokeWidth="1.2" /></g>;

function FaceAct({ mood, turn }) {
  const css = `
  .fx-sip { transform-origin: 38px 40px; animation: fxSip 3s ease-in-out infinite; }
  .fx-brick { animation: fxBrick 2.4s ease-out infinite both; }
  @keyframes fxSip { 0%, 15%, 100% { transform: translate(0, 0); } 45%, 70% { transform: translate(-12px, -1px) rotate(-28deg); } }
  @keyframes fxBrick { 0% { opacity: 0; transform: translateY(-10px); } 25%, 90% { opacity: 1; transform: translateY(0); } 100% { opacity: 0; } }`;
  const coffee = <g className="fx-sip" strokeWidth="1.8"><path d="M32 36h11v8q0 3-3 3h-5q-3 0-3-3zM43 38q5 1 0 6" fill="#1e88ff" /><path className="fa-glow" d="M35 33q-2-2 0-4M40 33q-2-2 0-4" fill="none" /><Palm x={43} y={45} /></g>;
  const bricks = <g strokeWidth="1.4" fill="#e8703a">
    {[[2, 43], [13, 43], [7.5, 37]].map(([x, y], i) => <rect key={i} className="fx-brick" style={{ animationDelay: i * 0.45 + 's' }} x={x} y={y} width="11" height="6" rx="1" />)}
    <g className="fa-hit"><path d="M44 46L34 35" stroke="#8d5a2b" strokeWidth="3.5" /><path d="M28 36l8-8 5 5-8 8z" fill="#9aa4b2" /><Palm x={43} y={45} /></g>
  </g>;
  let art = null;
  if (mood === 'code') art = bricks;
  else if (mood === 'search') art = <g className="fa-find"><circle cx="35" cy="38" r="6" fill="#fff" stroke="#1e88ff" strokeWidth="3" /><path d="M39.5 42.5l5 5" stroke="#1e88ff" strokeWidth="3.5" /></g>;
  else if (mood === 'think') art = turn % 2 ? <g className="fa-rub"><Palm x={24} y={44} /></g> : coffee;
  else if (mood === 'talk') art = <g strokeWidth="1.8"><rect x="8" y="42" width="32" height="8" rx="2.5" fill="#1e88ff" /><g className="fa-tapL"><Palm x={15} y={41} /></g><g className="fa-tapR"><Palm x={33} y={41} /></g></g>;
  else art = [coffee, <g className="fa-wave"><Palm x={42} y={36} /></g>, bricks][turn % 3];
  return <><style>{css}</style>{art}</>;
}
export default function StoicFace({ mood = 'smile', size = 22, look = true }) {
  const box = useRef(null);
  const [eye, setEye] = useState({ x: 0, y: 0 });
  const [turn, setTurn] = useState(0);
  const [hat, setHat] = useState(readHat);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!document.getElementById('sf-clean-css')) {
      const s = document.createElement('style');
      s.id = 'sf-clean-css';
      s.textContent = CSS;
      document.head.appendChild(s);
    }
    const t = setInterval(() => setTurn((n) => n + 1), 3000);
    const changed = (e) => setHat(e.detail);
    window.addEventListener('stoic-hat', changed);
    const nodes = [document.documentElement, document.body, document.getElementById('root')].filter(Boolean);
    const keep = () => {
      const flipped = nodes.some((n) => getComputedStyle(n).filter.includes('invert'));
      if (box.current) box.current.style.filter = flipped ? 'invert(1) hue-rotate(180deg)' : 'none';
    };
    keep();
    const watch = new MutationObserver(() => setTimeout(keep, 50));
    nodes.forEach((n) => watch.observe(n, { attributes: true }));
    return () => { clearInterval(t); window.removeEventListener('stoic-hat', changed); watch.disconnect(); };
  }, []);

  useEffect(() => {
    if (!look) return undefined;
    const move = (e) => {
      if (!box.current) return;
      const r = box.current.getBoundingClientRect();
      const x = e.clientX - (r.left + r.width / 2);
      const y = e.clientY - (r.top + r.height / 2);
      const d = Math.max(Math.hypot(x, y), 120);
      setEye({ x: (x / d) * 2.5, y: (y / d) * 2 });
    };
    window.addEventListener('mousemove', move, { passive: true });
    return () => window.removeEventListener('mousemove', move);
  }, [look]);

  const pick = (name) => (e) => {
    e.stopPropagation();
    try { localStorage.setItem('stoic_hat', name); } catch {}
    window.dispatchEvent(new CustomEvent('stoic-hat', { detail: name }));
    setOpen(false);
  };
  const big = size < 20 ? size : Math.max(32, size);
  const busy = mood === 'think' || mood === 'search' || mood === 'code';
  const sway = busy ? (turn % 2 ? 3 : -3) : eye.x;
  const showHand = big >= 30 && (busy || turn % 3 === 1);

  return (
    <span ref={box} className="sfc" style={{ width: big, height: big }}>
      <svg width={big} height={big} viewBox="0 0 48 48" fill="none" stroke="#111" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="24" cy="24" r="22.5" fill="#d6eaff" stroke="#1e88ff" strokeWidth="2.5" />
        <g className="head" style={{ transform: `translate(${sway}px, ${eye.y}px)` }}>
          <path d="M11 17q4-4 9 0M27 16q5-4 10 0" />
          <g className="eyes" fill="#111" stroke="none"><circle cx="17" cy="22" r="2.6" /><circle cx="31" cy="21" r="2.6" /></g>
          <path d="M26 22c-6 2-4 6 0 7s2 6-5 5" />
          <path d="M19 40q5 2.5 10-1" />
        </g>
        {big >= 30 && <><style>{ACT_CSS}</style><FaceAct mood={mood} turn={turn} /></>}
      </svg>
      {open && <span className="menu">{Object.keys(HATS).map((name) => <button type="button" key={name} onClick={pick(name)}>{name}</button>)}</span>}
    </span>
  );
}