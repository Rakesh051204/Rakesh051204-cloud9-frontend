import React, { useEffect, useRef, useState } from 'react';

const CSS = `
.sf{display:inline-block;flex:0 0 auto;vertical-align:middle;overflow:visible;cursor:pointer}
.sf *{transform-box:fill-box;transform-origin:center}
.sf-eye{animation:sfBlink 4.2s infinite}
@keyframes sfBlink{0%,94%,100%{transform:scaleY(1)}97%{transform:scaleY(.08)}}
.sf-think .sf-body{animation:sfBob 2.6s ease-in-out infinite}
@keyframes sfBob{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-1.5px) rotate(-4deg)}}
.sf-happy .sf-body{animation:sfJoy 1s ease-in-out infinite}
@keyframes sfJoy{0%,100%{transform:translateY(0) scale(1)}50%{transform:translateY(-2.5px) scale(1.04)}}
.sfa-hop .sf-body{animation:sfHop .6s ease-out}
@keyframes sfHop{0%{transform:translateY(0) scale(1,1)}30%{transform:translateY(-6px) scale(.96,1.06)}60%{transform:translateY(0) scale(1.06,.94)}100%{transform:translateY(0) scale(1,1)}}
.sfa-wow .sf-body{animation:sfWow .5s ease-out}
@keyframes sfWow{0%{transform:scale(1)}35%{transform:scale(1.1)}100%{transform:scale(1)}}
.sfa-sleep .sf-body{animation:sfSnore 3s ease-in-out infinite}
@keyframes sfSnore{0%,100%{transform:scale(1)}50%{transform:scale(1.03)}}
.sf-search .sf-pupils{animation:sfScan 1.6s ease-in-out infinite}
@keyframes sfScan{0%,100%{transform:translateX(-3px)}50%{transform:translateX(3px)}}
.sf-code .sf-pupils{animation:sfType .45s steps(2) infinite}
@keyframes sfType{0%{transform:translate(-1px,3px)}100%{transform:translate(2px,3px)}}
.sf-talk .sf-talkmouth{animation:sfTalk .4s ease-in-out infinite}
@keyframes sfTalk{0%,100%{transform:scaleY(.3)}50%{transform:scaleY(1)}}
.sf-tick{animation:sfTick 1.4s ease-in-out infinite}
.sf-tick2{animation-delay:.35s}
@keyframes sfTick{0%,100%{opacity:.15}50%{opacity:1}}
.sf-z{animation:sfZ 2.4s ease-in-out infinite}
.sf-z2{animation-delay:1.1s}
.sf-orbit{animation:sfOrbit 6s linear infinite}
@keyframes sfOrbit{to{transform:rotate(360deg)}}
.sf-chip{animation:sfChip 1.2s ease-in-out infinite}
.sf-chip2{animation-delay:.4s}
@keyframes sfChip{0%,100%{opacity:.3}50%{opacity:1}}
.sf-tap{animation:sfTap .7s ease-in-out infinite}
@keyframes sfTap{0%,100%{transform:translate(0,0)}50%{transform:translate(3px,-4px)}}
.sf-brain{animation:sfThrob 1.6s ease-in-out infinite}
@keyframes sfThrob{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}
.sf-spin{animation:sfSpin 3s linear infinite}
@keyframes sfSpin{to{transform:rotate(360deg)}}
.sf-bar{animation:sfBar 1s ease-in-out infinite}
.sf-bar2{animation-delay:.3s}
.sf-bar3{animation-delay:.6s}
@keyframes sfBar{0%,100%{transform:scaleY(.4)}50%{transform:scaleY(1)}}
@keyframes sfZ{0%{opacity:0;transform:translate(0,6px)}50%{opacity:1}100%{opacity:0;transform:translate(5px,-7px)}}
`;

const INK = '#1a1a19';
const SKIN = '#e9e7e2';
const TEAL = '#5eead4';
const DTEAL = '#0f766e';
const BRAIN = (
  <g className="sf-brain">
    <path d="M20 5 C13 5 11 -3 18 -5 C19 -12 28 -13 32 -8 C36 -13 45 -12 46 -5 C53 -3 51 5 44 5 C41 9 35 9 32 7 C29 9 23 9 20 5 Z" fill="#f9a8d4" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M32 -8 V7" stroke={INK} strokeWidth="1.2" fill="none" />
    <g stroke={DTEAL} strokeWidth="1.3" strokeLinecap="round" fill="none">
      <path d="M22 0 H28 M22 0 V-4 M25 -8 V-4 H28" />
      <path d="M42 0 H36 M42 0 V-4 M39 -9 V-4 H36" />
    </g>
    <g fill={TEAL} stroke={DTEAL} strokeWidth="0.8">
      <circle className="sf-chip" cx="22" cy="-4" r="1.3" />
      <circle className="sf-chip sf-chip2" cx="25" cy="-8" r="1.3" />
      <circle className="sf-chip" cx="42" cy="-4" r="1.3" />
      <circle className="sf-chip sf-chip2" cx="39" cy="-9" r="1.3" />
    </g>
    <rect x="28.5" y="-5" width="7" height="6" rx="1.2" fill={TEAL} stroke={INK} strokeWidth="1.2" />
    <path d="M30 -6.5 V-5 M32 -6.5 V-5 M34 -6.5 V-5 M30 1 V2.5 M32 1 V2.5 M34 1 V2.5" stroke={INK} strokeWidth="0.9" strokeLinecap="round" />
    <circle className="sf-chip" cx="32" cy="-2" r="1.2" fill="#ffffff" />
  </g>
);
const MIND = (
  <g>
    <g className="sf-spin">
      <circle cx="5" cy="-8" r="3.6" fill="none" stroke={DTEAL} strokeWidth="2.4" strokeDasharray="2 1.7" />
      <circle cx="5" cy="-8" r="1.2" fill={DTEAL} />
    </g>
    <g className="sf-chip">
      <circle cx="59" cy="-9" r="3.4" fill="#fbbf24" stroke={INK} strokeWidth="1.2" />
      <rect x="57.3" y="-5.8" width="3.4" height="2.2" rx="0.6" fill={INK} />
    </g>
    <text className="sf-tick" x="0" y="-17" fontSize="6.5" fontWeight="700" fontFamily="monospace" fill={DTEAL}>{'</>'}</text>
    <text className="sf-tick sf-tick2" x="53" y="-18" fontSize="8" fontWeight="700" fontFamily="sans-serif" fill="#a78bfa">?</text>
    <text className="sf-tick" x="45" y="-14" fontSize="7" fontWeight="700" fontFamily="sans-serif" fill="#f472b6">{'\u2211'}</text>
    <g fill={TEAL} stroke={DTEAL} strokeWidth="0.5">
      <rect className="sf-bar" x="24" y="2" width="2" height="4" />
      <rect className="sf-bar sf-bar2" x="28" y="2" width="2" height="4" />
      <rect className="sf-bar sf-bar3" x="34" y="2" width="2" height="4" />
      <rect className="sf-bar sf-bar2" x="38" y="2" width="2" height="4" />
    </g>
  </g>
);
const ORBIT = (
  <g className="sf-orbit">
    <circle cx="32" cy="33" r="31" fill="none" />
    <circle cx="32" cy="2" r="1.8" fill={TEAL} />
    <circle cx="63" cy="33" r="1.4" fill="#a78bfa" />
    <circle cx="32" cy="64" r="1.8" fill="#fbbf24" />
    <circle cx="1" cy="33" r="1.4" fill={TEAL} />
  </g>
);
const BITS = (
  <g fill={TEAL} fontFamily="monospace" fontWeight="700" fontSize="7">
    <text className="sf-tick" x="0" y="12">01</text>
    <text className="sf-tick sf-tick2" x="50" y="62">10</text>
    <text className="sf-tick" x="53" y="14">11</text>
  </g>
);
const TAPHAND = (
  <g className="sf-tap">
    <rect x="1" y="17" width="13" height="9" rx="4.5" fill={SKIN} stroke={INK} strokeWidth="2.6" />
    <path d="M8 19 V24 M11 19 V24" stroke={INK} strokeWidth="2" strokeLinecap="round" />
  </g>
);

export function FaceArt({ mood, act, hover, size, svgRef, pupRef, onClick, onEnter, onLeave }) {
  const think = mood === 'think';
  const calm = mood === 'smile' || mood === 'talk';
  const wow = calm && act === 'wow';
  const yawn = calm && act === 'yawn';
  const sleep = calm && act === 'sleep';
  const winkR = calm && act === 'wink';
  const happy = mood === 'happy';
  const joy = happy || (calm && hover && !wow && !yawn && !sleep);
  const closed = yawn || sleep;
  const ticks = think || happy || wow;
  const cheeks = calm || happy;
  const pupilStyle = think ? { transform: 'translate(2px,-3px)' } : undefined;
  let mouth;
  if (yawn) mouth = <ellipse cx="32" cy="47" rx="5" ry="7" fill={INK} />;
  else if (wow) mouth = <ellipse cx="32" cy="47" rx="4.2" ry="5.6" fill={INK} />;
  else if (sleep) mouth = <path d="M26 47 Q32 50 38 47" stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none" />;
  else if (mood === 'talk' && !hover) mouth = <ellipse className="sf-talkmouth" cx="32" cy="46" rx="6" ry="5" fill={INK} />;
  else if (mood === 'search') mouth = <circle cx="32" cy="47" r="3.2" fill="none" stroke={INK} strokeWidth="3" />;
  else if (think) mouth = <path d="M22 47 L33 46" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />;
  else if (mood === 'code') mouth = <path d="M26 46 Q32 49 38 46" stroke={INK} strokeWidth="3.2" strokeLinecap="round" fill="none" />;
  else if (joy) mouth = <path d="M21 44 Q32 57 43 44" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />;
  else mouth = <path d="M23 45 Q32 53 41 45" stroke={INK} strokeWidth="3.5" strokeLinecap="round" fill="none" />;
  const arcs = (d1, d2) => (
    <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none"><path d={d1} /><path d={d2} /></g>
  );
  let eyes;
  if (closed) eyes = arcs('M17 31 Q22 36 27 31', 'M37 31 Q42 36 47 31');
  else if (happy) eyes = arcs('M17 33 Q22 26 27 33', 'M37 33 Q42 26 47 33');
  else eyes = (
    <g>
      <g ref={pupRef} className="sf-pupils" style={pupilStyle} fill={INK}>
        <circle className="sf-eye" cx="22" cy="31" r={wow ? 2.3 : 3.4} />
        {winkR ? null : <circle className="sf-eye" cx="42" cy="31" r={wow ? 2.3 : 3.4} />}
      </g>
      {winkR ? <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none"><path d="M37 32 Q42 26 47 32" /></g> : null}
    </g>
  );
  return (
    <svg ref={svgRef} className={'sf sf-' + mood + (act ? ' sfa-' + act : '')} width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Stoic" onClick={onClick} onMouseEnter={onEnter} onMouseLeave={onLeave}>
      {ticks ? (
        <g stroke={SKIN} strokeWidth="3" strokeLinecap="round">
          <line className="sf-tick" x1="50" y1="8" x2="54" y2="4" />
          <line className="sf-tick sf-tick2" x1="57" y1="14" x2="61" y2="12" />
        </g>
      ) : null}
      {sleep ? (
        <g fill={SKIN} fontFamily="sans-serif" fontWeight="700">
          <text className="sf-z" x="50" y="14" fontSize="12">z</text>
          <text className="sf-z sf-z2" x="56" y="7" fontSize="9">z</text>
        </g>
      ) : null}
      {think ? ORBIT : null}{think ? BITS : null}<g className="sf-body">{think ? BRAIN : null}{think ? MIND : null}
        <rect x="4" y="6" width="56" height="55" rx="22" fill={SKIN} />
        {cheeks ? <g fill="#f2a7a0" opacity={joy ? 1 : 0.7}><circle cx="12" cy="44" r="4" /><circle cx="52" cy="44" r="4" /></g> : null}
        {think ? (
          <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M13 15 Q21 8 29 14" />
            <path d="M36 17 L50 17" />
          </g>
        ) : null}
        {wow ? (
          <g stroke={INK} strokeWidth="3" strokeLinecap="round" fill="none">
            <path d="M13 14 Q21 8 29 13" />
            <path d="M35 13 Q43 8 51 14" />
          </g>
        ) : null}
        <g fill="#ffffff" stroke={INK} strokeWidth="3.5">
          <circle cx="22" cy="31" r="9.5" />
          <circle cx="42" cy="31" r="9.5" />
        </g>
        <path d="M31.5 30 L32.5 30" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        {eyes}
        {mouth}{think ? TAPHAND : null}
        {think ? (
          <g>
            <rect x="31" y="47" width="23" height="14" rx="7" fill={SKIN} stroke={INK} strokeWidth="3" />
            <path d="M39 49 V55 M45 49 V55" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        ) : null}
      </g>
    </svg>
  );
}

export default function StoicFace({ mood = 'smile', size = 22, look = true }) {
  const svgRef = useRef(null);
  const pupRef = useRef(null);
  const [act, setAct] = useState('');
  const [hover, setHover] = useState(false);
  const actRef = useRef('');
  const lastMove = useRef(Date.now());
  const lock = useRef(0);
  const timers = useRef([]);
  const calm = mood === 'smile' || mood === 'talk';
  const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.current.push(t); return t; };
  const doAct = (a, ms) => { actRef.current = a; setAct(a); if (ms) later(() => { if (actRef.current === a) { actRef.current = ''; setAct(''); } }, ms); };

  useEffect(() => {
    if (typeof document === 'undefined' || document.getElementById('sf-css')) return;
    const s = document.createElement('style');
    s.id = 'sf-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }, []);

  useEffect(() => {
    if (!look || typeof window === 'undefined') return undefined;
    let raf = 0;
    let px = 0;
    let py = 0;
    const apply = () => {
      raf = 0;
      const el = svgRef.current;
      const pu = pupRef.current;
      if (!el || !pu || !calm || actRef.current === 'sleep' || Date.now() < lock.current) return;
      const r = el.getBoundingClientRect();
      const dx = px - (r.left + r.width / 2);
      const dy = py - (r.top + r.height / 2);
      const d = Math.sqrt(dx * dx + dy * dy) || 1;
      const k = Math.min(1, d / 220);
      pu.style.transform = 'translate(' + ((dx / d) * 3.4 * k).toFixed(2) + 'px,' + ((dy / d) * 2.8 * k).toFixed(2) + 'px)';
    };
    const move = (e) => {
      px = e.clientX;
      py = e.clientY;
      lastMove.current = Date.now();
      if (actRef.current === 'sleep') doAct('wow', 900);
      if (!raf) raf = requestAnimationFrame(apply);
    };
    const key = () => {
      lastMove.current = Date.now();
      lock.current = Date.now() + 700;
      if (pupRef.current && calm) pupRef.current.style.transform = 'translate(0px,3.2px)';
    };
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('keydown', key, { passive: true });
    return () => {
      window.removeEventListener('mousemove', move);
      window.removeEventListener('keydown', key);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [look, calm]);

  useEffect(() => {
    if (!calm) { actRef.current = ''; setAct(''); return undefined; }
    let t = 0;
    const loop = () => {
      t = setTimeout(() => {
        const idle = Date.now() - lastMove.current;
        let a;
        if (idle > 45000) a = 'sleep';
        else if (idle > 20000) a = Math.random() < 0.5 ? 'yawn' : 'hop';
        else { const r = Math.random(); a = r < 0.45 ? 'wink' : r < 0.75 ? 'hop' : 'wow'; }
        if (actRef.current !== 'sleep' || a === 'sleep') doAct(a, a === 'sleep' ? 0 : a === 'yawn' ? 1400 : a === 'hop' ? 700 : a === 'wow' ? 900 : 450);
        loop();
      }, 4000 + Math.random() * 5000);
    };
    loop();
    return () => { clearTimeout(t); timers.current.forEach(clearTimeout); timers.current = []; };
  }, [calm]);

  return (
    <FaceArt
      mood={mood}
      act={act}
      hover={hover}
      size={size}
      svgRef={svgRef}
      pupRef={pupRef}
      onClick={() => doAct('wow', 900)}
      onEnter={() => setHover(true)}
      onLeave={() => setHover(false)}
    />
  );
}