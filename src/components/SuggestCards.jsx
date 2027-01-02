import { useState, useRef, useEffect } from 'react';
import { rng, dayOfYear, pick } from './suggestData.mjs';

const API_BASE_SC = 'http://localhost:3001'

const f1 = (n) => Math.round(n * 10) / 10;

const MOODS = {
  'at sunrise': { sky: ['#3a4a8a', '#e8907a', '#ffd9a0'], far: '#6b76b4', mid: '#4a5496', near: '#2b3566', front: '#141a38', sun: '#fff3d6', sy: 62 },
  'at golden hour': { sky: ['#2c3e7a', '#f0a050', '#ffd27a'], far: '#7a6a9a', mid: '#54457a', near: '#33295a', front: '#1a1530', sun: '#fff0c0', sy: 66 },
  'at midnight': { sky: ['#05071a', '#10224a', '#26407a'], far: '#1f2a5a', mid: '#141d44', near: '#0c1233', front: '#05081c', sun: '#e8eeff', sy: 34, night: 1 },
  'in the rain': { sky: ['#2a3340', '#4a5a6a', '#8a9aa8'], far: '#4a5a68', mid: '#3a4a58', near: '#2a3844', front: '#1a252f', sun: '#cfd8e0', sy: 50, rain: 1 },
  'in soft fog': { sky: ['#aab4c2', '#d4dae2', '#eef1f5'], far: '#9aa6b8', mid: '#8590a4', near: '#6c788c', front: '#505c70', sun: '#ffffff', sy: 52, fog: 1 },
  'at blue hour': { sky: ['#0f1a4a', '#3a5ab0', '#f0a0b0'], far: '#34458a', mid: '#222e66', near: '#141c46', front: '#0a0f2a', sun: '#ffe8f0', sy: 70 },
};

const CYC = [
  { sky: ['#1f2a6b', '#e8806a', '#ffc27a'], far: '#4a4f9a', near: '#2b2a63', water: '#3b3f86', sun: '#fff6e0' },
  { sky: ['#2a3f8a', '#f09a8a', '#ffe0a0'], far: '#6b76b4', near: '#3a4585', water: '#5a6aa8', sun: '#fff6e0' },
  { sky: ['#1a1450', '#8a4a9a', '#f08a9a'], far: '#5a3f8a', near: '#2f2260', water: '#4a3a7a', sun: '#ffe0f0' },
  { sky: ['#3a5aa0', '#f0b060', '#ffe090'], far: '#7a6aa0', near: '#4a3f75', water: '#6a6a9a', sun: '#fffbe0' },
  { sky: ['#050718', '#101c4a', '#26407a'], far: '#1a2554', near: '#0f1738', water: '#101a44', sun: '#e8eeff', night: 1 },
  { sky: ['#3a3a8a', '#f08ab0', '#ffd0c0'], far: '#7a6ab0', near: '#4a3f85', water: '#6a5a9a', sun: '#fff0f0' },
  { sky: ['#0f2f4a', '#2a8a8a', '#f0c080'], far: '#2a6a7a', near: '#164a5a', water: '#1f5a6a', sun: '#fff2d0' },
  { sky: ['#2a3040', '#5a6a80', '#a0aab8'], far: '#4a566a', near: '#2a3446', water: '#3a4558', sun: '#dfe6ee', dim: 1 },
];

const WEB = {
  dark: { bg: '#14141a', bar: '#1d1d26', fg: '#ffffff', sub: 'rgba(255,255,255,.35)', tile: 'rgba(255,255,255,.08)' },
  minimal: { bg: '#f3f1ec', bar: '#e4e1d9', fg: '#1b1b1f', sub: 'rgba(27,27,31,.35)', tile: 'rgba(27,27,31,.09)' },
  colorful: { bg: '#1b1233', bar: '#2a1b4d', fg: '#ffffff', sub: 'rgba(255,255,255,.4)', tile: 'rgba(255,255,255,.1)' },
  elegant: { bg: '#17130e', bar: '#241d14', fg: '#f1e6cf', sub: 'rgba(241,230,207,.38)', tile: 'rgba(241,230,207,.08)' },
  playful: { bg: '#ffe9f1', bar: '#ffd3e3', fg: '#3a1c4a', sub: 'rgba(58,28,74,.38)', tile: 'rgba(58,28,74,.09)' },
  bold: { bg: '#0b0b0b', bar: '#1a1a1a', fg: '#ffffff', sub: 'rgba(255,255,255,.4)', tile: 'rgba(255,255,255,.08)' },
};

function WebArt({ style, seed }) {
  const r = rng(seed);
  const T = WEB[style] || WEB.dark;
  const h = Math.floor(r() * 360);
  const acc = style === 'elegant' ? '#c9a45c' : style === 'playful' ? '#ff6aa8' : style === 'bold' ? '#ffd400' : 'hsl(' + h + ',85%,66%)';
  const lay = Math.floor(r() * 4);
  const chrome = (
    <g>
      <rect x="0" y="0" width="200" height="14" fill={T.bar} />
      {[0, 1, 2].map((i) => <circle key={i} cx={8 + i * 8} cy="7" r="2.2" fill={T.sub} />)}
    </g>
  );
  let body;
  if (lay === 0) {
    body = (
      <g>
        <rect x="14" y="22" width="22" height="5" rx="2.5" fill={T.fg} opacity=".85" />
        {[0, 1, 2].map((i) => <rect key={i} x={120 + i * 22} y="23" width="16" height="3" rx="1.5" fill={T.sub} />)}
        <rect x="14" y="40" width="78" height="9" rx="4" fill={T.fg} opacity=".92" />
        <rect x="14" y="54" width="60" height="9" rx="4" fill={T.fg} opacity=".92" />
        <rect x="14" y="70" width="70" height="3.5" rx="1.7" fill={T.sub} />
        <rect x="14" y="77" width="54" height="3.5" rx="1.7" fill={T.sub} />
        <rect x="14" y="90" width="36" height="12" rx="6" fill={acc} />
        <rect x="108" y="36" width="78" height="66" rx="8" fill={acc} opacity=".3" />
        <circle cx="147" cy="66" r="18" fill={acc} opacity=".85" />
        <rect x="14" y="110" width="56" height="10" rx="3" fill={T.tile} />
        <rect x="76" y="110" width="56" height="10" rx="3" fill={T.tile} />
        <rect x="138" y="110" width="48" height="10" rx="3" fill={T.tile} />
      </g>
    );
  } else if (lay === 1) {
    body = (
      <g>
        <rect x="86" y="20" width="28" height="5" rx="2.5" fill={T.fg} opacity=".85" />
        <rect x="46" y="34" width="108" height="10" rx="5" fill={T.fg} opacity=".92" />
        <rect x="62" y="49" width="76" height="10" rx="5" fill={T.fg} opacity=".92" />
        <rect x="70" y="65" width="60" height="3.5" rx="1.7" fill={T.sub} />
        <rect x="82" y="73" width="36" height="3.5" rx="1.7" fill={T.sub} />
        <rect x="82" y="83" width="36" height="11" rx="5.5" fill={acc} />
        {[0, 1, 2].map((i) => <rect key={i} x={14 + i * 60} y="100" width="52" height="20" rx="6" fill={i === 1 ? acc : T.tile} opacity={i === 1 ? 0.7 : 1} />)}
      </g>
    );
  } else if (lay === 2) {
    body = (
      <g>
        <rect x="14" y="21" width="26" height="5" rx="2.5" fill={T.fg} opacity=".85" />
        {[0, 1, 2].map((i) => <rect key={i} x={128 + i * 22} y="22" width="16" height="3" rx="1.5" fill={T.sub} />)}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <rect key={i} x={14 + (i % 3) * 60} y={34 + Math.floor(i / 3) * 44} width="52" height="38" rx="5" fill={'hsl(' + ((h + i * 47) % 360) + ',60%,' + (style === 'minimal' || style === 'playful' ? '70%' : '48%') + ')'} opacity=".9" />
        ))}
      </g>
    );
  } else {
    body = (
      <g>
        <rect x="0" y="14" width="58" height="111" fill={T.bar} />
        <circle cx="29" cy="38" r="11" fill={acc} />
        <rect x="12" y="56" width="34" height="5" rx="2.5" fill={T.fg} opacity=".85" />
        <rect x="16" y="66" width="26" height="3" rx="1.5" fill={T.sub} />
        {[0, 1, 2].map((i) => <rect key={i} x="14" y={82 + i * 9} width="30" height="3" rx="1.5" fill={T.sub} />)}
        <rect x="72" y="26" width="84" height="9" rx="4" fill={T.fg} opacity=".92" />
        <rect x="72" y="40" width="60" height="4" rx="2" fill={T.sub} />
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={72 + (i % 2) * 59} y={54 + Math.floor(i / 2) * 32} width="54" height="27" rx="5" fill={i === 0 ? acc : T.tile} opacity={i === 0 ? 0.85 : 1} />
        ))}
      </g>
    );
  }
  return (
    <svg viewBox="0 0 200 125" className="sc-art sc-art-z" aria-hidden="true">
      <rect width="200" height="125" fill={T.bg} />
      {style === 'colorful' ? <rect width="200" height="125" fill={'hsl(' + h + ',70%,40%)'} opacity=".22" /> : null}
      {chrome}
      {body}
    </svg>
  );
}

function ridge(r, y0, amp, jag, step) {
  const pts = [];
  const p1 = r() * 6.28; const p2 = r() * 6.28;
  const a1 = 0.03 + r() * 0.03; const a2 = 0.08 + r() * 0.05;
  for (let x = 0; x <= 200; x += step) {
    let h;
    if (jag) {
      h = (1 - Math.abs(Math.sin(x * a1 + p1))) * 0.62 + (1 - Math.abs(Math.sin(x * a2 + p2))) * 0.26 + r() * 0.12;
    } else {
      h = (Math.sin(x * a1 + p1) * 0.5 + 0.5) * 0.7 + (Math.sin(x * a2 + p2) * 0.5 + 0.5) * 0.3;
    }
    pts.push([x, y0 - amp * h]);
  }
  return pts;
}
const poly = (pts) => pts.map((p) => f1(p[0]) + ',' + f1(p[1])).join(' ') + ' 200,125 0,125';

function LandArt({ adj, noun, mood, seed }) {
  const r = rng(seed);
  const M = MOODS[mood];
  const jag = ['mountains', 'peaks', 'ridges', 'lakes'].indexOf(noun) >= 0 || ['rugged', 'rocky', 'towering', 'wild'].indexOf(adj) >= 0;
  const snow = adj === 'snowy' || adj === 'frozen';
  const amp = adj === 'towering' ? 64 : adj === 'lonely' ? 38 : 48;
  const far = ridge(r, 86, amp, jag, 4);
  const mid = ridge(r, 98, amp * 0.55, jag, 4);
  const lake = noun === 'lakes';
  const near = ridge(r, lake ? 124 : 110, lake ? 12 : 20, false, 5);
  const front = ridge(r, 126, 10, false, 6);
  const sx = 40 + r() * 120;
  const caps = [];
  if (snow) {
    [[far, 86, amp], [mid, 98, amp * 0.55]].forEach((s, k) => {
      const pts = s[0];
      for (let i = 1; i < pts.length - 1; i++) {
        if (pts[i][1] < pts[i - 1][1] && pts[i][1] < pts[i + 1][1] && pts[i][1] < s[1] - s[2] * 0.5) {
          const x = pts[i][0]; const y = pts[i][1];
          caps.push(<polygon key={k + '-' + i} points={f1(x) + ',' + f1(y) + ' ' + f1(x + 5) + ',' + f1(y + 6) + ' ' + f1(x + 2) + ',' + f1(y + 4.6) + ' ' + f1(x) + ',' + f1(y + 7) + ' ' + f1(x - 2.6) + ',' + f1(y + 4.6) + ' ' + f1(x - 5) + ',' + f1(y + 6)} fill="#fff" opacity=".9" />);
        }
      }
    });
  }
  const trees = [];
  const nTrees = noun === 'forests' ? 26 : r() > 0.55 ? 8 : 0;
  for (let i = 0; i < nTrees; i++) {
    const x = r() * 200; const y = 108 + r() * 14; const s = 5 + r() * 5;
    trees.push(<polygon key={i} points={f1(x) + ',' + f1(y - s * 1.9) + ' ' + f1(x - s * 0.7) + ',' + f1(y) + ' ' + f1(x + s * 0.7) + ',' + f1(y)} fill={M.front} opacity=".95" />);
  }
  const stars = [];
  if (M.night) for (let i = 0; i < 30; i++) stars.push(<circle key={i} cx={r() * 200} cy={r() * 60} r={0.4 + r() * 0.8} fill="#fff" opacity={0.5 + r() * 0.5} />);
  const rain = [];
  if (M.rain) for (let i = 0; i < 34; i++) { const x = r() * 200; const y = r() * 120; rain.push(<line key={i} x1={f1(x)} y1={f1(y)} x2={f1(x - 3)} y2={f1(y + 8)} stroke="#fff" strokeWidth=".5" opacity=".3" />); }
  const mist = adj === 'misty' || M.fog;
  const greenNear = adj === 'green' && !M.night ? '#1f4a3f' : M.near;
  const dimSun = M.rain ? 0.18 : 0.95;
  return (
    <svg viewBox="0 0 200 125" className="sc-art sc-art-z" aria-hidden="true">
      <defs>
        <linearGradient id="laS" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={M.sky[0]} /><stop offset="55%" stopColor={M.sky[1]} /><stop offset="100%" stopColor={M.sky[2]} /></linearGradient>
        <radialGradient id="laG" cx=".5" cy=".5" r=".5"><stop offset="0%" stopColor="#fff" stopOpacity=".9" /><stop offset="100%" stopColor="#fff" stopOpacity="0" /></radialGradient>
        <linearGradient id="laW" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={M.sky[1]} /><stop offset="100%" stopColor={M.mid} /></linearGradient>
      </defs>
      <rect width="200" height="125" fill="url(#laS)" />
      {stars}
      <circle cx={f1(sx)} cy={M.sy} r="32" fill="url(#laG)" opacity={M.night ? 0.35 : dimSun * 0.8} />
      <circle cx={f1(sx)} cy={M.sy} r={M.night ? 6 : 11} fill={M.sun} opacity={dimSun} />
      <polygon points={poly(far)} fill={M.far} />
      {caps.filter((c) => String(c.key).charAt(0) === '0')}
      <polygon points={poly(mid)} fill={M.mid} />
      {caps.filter((c) => String(c.key).charAt(0) === '1')}
      {lake ? (
        <g>
          <rect x="0" y="100" width="200" height="25" fill="url(#laW)" />
          {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={f1(r() * 140)} x2={f1(60 + r() * 140)} y1={104 + i * 4.5} y2={104 + i * 4.5} stroke="#fff" strokeWidth=".5" opacity=".28" />)}
          <ellipse cx={f1(sx)} cy="112" rx="9" ry="1.6" fill={M.sun} opacity=".5" />
        </g>
      ) : null}
      <polygon points={poly(near)} fill={greenNear} />
      {trees}
      <polygon points={poly(front)} fill={M.front} />
      {mist ? (
        <g>
          <rect x="0" y="80" width="200" height="12" fill="#fff" opacity={M.fog ? 0.32 : 0.16} />
          <rect x="0" y="96" width="200" height="10" fill="#fff" opacity={M.fog ? 0.28 : 0.12} />
        </g>
      ) : null}
      {rain}
    </svg>
  );
}

function Wheel({ cx, cy, a }) {
  const o = cx + 'px ' + cy + 'px';
  return (
    <g>
      <circle cx={cx} cy={cy} r="11" fill="none" stroke="#0d0b22" strokeWidth="1.8" />
      <g className="sc-a cy-spin" style={{ transformOrigin: o }}>
        <line x1={cx} y1={cy - 11} x2={cx} y2={cy + 11} stroke="#0d0b22" strokeWidth=".5" />
        <line x1={cx - 11} y1={cy} x2={cx + 11} y2={cy} stroke="#0d0b22" strokeWidth=".5" />
        <line x1={cx - 7.8} y1={cy - 7.8} x2={cx + 7.8} y2={cy + 7.8} stroke="#0d0b22" strokeWidth=".5" />
        <line x1={cx + 7.8} y1={cy - 7.8} x2={cx - 7.8} y2={cy + 7.8} stroke="#0d0b22" strokeWidth=".5" />
        <circle cx={cx} cy={cy - 9.2} r="1.2" fill={a} />
      </g>
    </g>
  );
}

function Leg({ color, delay }) {
  return (
    <g className="sc-a cy-th" style={{ transformOrigin: '82px 85px', animationDelay: delay }}>
      <line x1="82" y1="85" x2="82" y2="96" stroke={color} strokeWidth="3.6" strokeLinecap="round" />
      <g className="sc-a cy-sh" style={{ transformOrigin: '82px 96px', animationDelay: delay }}>
        <line x1="82" y1="96" x2="82" y2="108" stroke={color} strokeWidth="2.8" strokeLinecap="round" />
        <line x1="82" y1="108" x2="85.5" y2="108" stroke={color} strokeWidth="2.2" strokeLinecap="round" />
      </g>
    </g>
  );
}

function CycleScene({ p, seed }) {
  const P = CYC[p % CYC.length];
  const r = rng(seed);
  const sx = 118 + Math.floor(r() * 50);
  const stars = [];
  if (P.night) for (let i = 0; i < 28; i++) stars.push(<circle key={i} cx={f1(r() * 200)} cy={f1(r() * 60)} r={f1(0.4 + r() * 0.8)} fill="#fff" opacity={f1(0.5 + r() * 0.5)} />);
  const clouds = (dx) => (
    <g transform={'translate(' + dx + ' 0)'}>
      <ellipse cx="30" cy="30" rx="18" ry="4" fill="#fff" opacity=".3" />
      <ellipse cx="92" cy="22" rx="22" ry="3.5" fill="#fff" opacity=".26" />
      <ellipse cx="165" cy="38" rx="16" ry="3.5" fill="#fff" opacity=".26" />
    </g>
  );
  const farHills = (dx) => <path transform={'translate(' + dx + ' 0)'} d="M0,84 C20,72 40,74 60,80 C85,88 105,68 130,72 C160,78 180,72 200,84 L200,112 L0,112 Z" fill={P.far} />;
  const nearHills = (dx) => <path transform={'translate(' + dx + ' 0)'} d="M0,96 C25,86 55,90 80,96 C105,102 140,84 170,90 C185,93 195,95 200,96 L200,112 L0,112 Z" fill={P.near} />;
  const poles = (dx) => (
    <g transform={'translate(' + dx + ' 0)'}>
      <path d="M-80,74 Q-30,84 20,74 Q70,84 120,74 Q170,84 220,74" fill="none" stroke="#1a1740" strokeWidth=".6" />
      <rect x="19" y="68" width="2" height="44" fill="#1a1740" />
      <rect x="14" y="70" width="12" height="1.5" fill="#1a1740" />
      <rect x="119" y="68" width="2" height="44" fill="#1a1740" />
      <rect x="114" y="70" width="12" height="1.5" fill="#1a1740" />
    </g>
  );
  const sunY = P.night ? 36 : 70;
  return (
    <svg viewBox="0 0 200 125" className="sc-art" aria-hidden="true">
      <defs>
        <linearGradient id="cyS" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={P.sky[0]} /><stop offset="55%" stopColor={P.sky[1]} /><stop offset="100%" stopColor={P.sky[2]} />
        </linearGradient>
        <radialGradient id="cyG" cx=".5" cy=".5" r=".5">
          <stop offset="0%" stopColor="#fff" stopOpacity=".95" /><stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="125" fill="url(#cyS)" />
      {stars}
      <circle cx={sx} cy={sunY} r={P.night ? 18 : 30} fill="url(#cyG)" opacity={P.dim ? 0.3 : 1} />
      <circle cx={sx} cy={sunY} r={P.night ? 6 : 11} fill={P.sun} opacity={P.dim ? 0.3 : 0.92} />
      <g className="sc-a cy-cloud">{clouds(0)}{clouds(200)}</g>
      <rect x="0" y="80" width="200" height="32" fill={P.water} opacity=".55" />
      <g className="sc-a cy-far">{farHills(0)}{farHills(200)}</g>
      <g className="sc-a cy-near">{nearHills(0)}{nearHills(200)}</g>
      <g className="sc-a cy-pole">{poles(0)}{poles(200)}</g>
      <rect x="0" y="112" width="200" height="13" fill="#17152f" />
      <rect x="0" y="112" width="200" height="1" fill="#34306a" />
      <line className="sc-a cy-dash" x1="-40" y1="119" x2="240" y2="119" stroke="#fff" strokeWidth="1.2" opacity=".55" strokeDasharray="14 26" />
      <ellipse cx="88" cy="113.6" rx="28" ry="1.3" fill="#000" opacity=".35" />
      <g className="sc-a cy-bob">
        <Wheel cx={72} cy={102} a={P.sky[2]} />
        <Wheel cx={104} cy={102} a={P.sky[2]} />
        <g stroke="#0d0b22" strokeWidth="1.6" strokeLinecap="round" fill="none">
          <line x1="72" y1="102" x2="88" y2="102" />
          <line x1="88" y1="102" x2="82" y2="88" />
          <line x1="82" y1="88" x2="98" y2="89" />
          <line x1="88" y1="102" x2="98" y2="89" />
          <line x1="72" y1="102" x2="82" y2="88" />
          <line x1="98" y1="89" x2="104" y2="102" />
          <line x1="98" y1="89" x2="100" y2="85" />
          <line x1="99" y1="85" x2="103" y2="85" />
          <line x1="79" y1="86.5" x2="85" y2="86.5" />
        </g>
        <Leg color="#1a1740" delay="-0.45s" />
        <g className="sc-a cy-crank" style={{ transformOrigin: '88px 102px' }}>
          <line x1="88" y1="102" x2="88" y2="97" stroke="#0d0b22" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="88" y1="102" x2="88" y2="107" stroke="#0d0b22" strokeWidth="1.4" strokeLinecap="round" />
        </g>
        <line x1="82" y1="85" x2="93" y2="74" stroke="#0d0b22" strokeWidth="4.2" strokeLinecap="round" />
        <circle cx="96" cy="69" r="3.8" fill="#0d0b22" />
        <polyline points="93,75 99,80 102,85" fill="none" stroke="#0d0b22" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <Leg color="#0d0b22" delay="0s" />
      </g>
    </svg>
  );
}

function BadgeIcon({ kind }) {
  const p = { width: 13, height: 13, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round' };
  if (kind === 'Video') return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="3" /><path d="M10 9l5 3-5 3z" /></svg>;
  if (kind === 'Website') return <svg {...p}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3c3 3.5 3 14.5 0 18" /><path d="M12 3c-3 3.5-3 14.5 0 18" /></svg>;
  return <svg {...p}><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="10" r="1.6" /><path d="M21 16l-5-5-8 8" /></svg>;
}

function Card({ c, i, onSelect }) {
  const [ok, setOk] = useState(false);
  const [si, setSi] = useState(0);
  const [hov, setHov] = useState(false);
  const [vOk, setVOk] = useState(false);
  const [vBad, setVBad] = useState(false);
  const vr = useRef(null);
  const [thumbs, setThumbs] = useState([]);
  useEffect(() => {
    if (c.kind !== 'Video') return;
    const q = String(c.title || '').replace(/^.*?\b(?:film|video) of\s+/i, '');
    const key = 'sc-thumbs-' + q;
    try { const s = JSON.parse(localStorage.getItem(key) || '[]'); if (s.length) { setThumbs(s); return; } } catch (e) {}
    fetch(API_BASE_SC + '/api/suggest-thumb?q=' + encodeURIComponent(q)).then((r) => r.json()).then((d) => { if (d && d.urls && d.urls.length) { setThumbs(d.urls); try { localStorage.setItem(key, JSON.stringify(d.urls)); } catch (e) {} } }).catch(() => {});
  }, []);
  const srcList = (c.kind === 'Video' && thumbs.length) ? thumbs : c.srcs;
  const [vname, setVname] = useState('');
  useEffect(() => { if (c.kind !== 'Video') return; fetch('/videos/list.json').then((r) => r.json()).then((l) => { if (Array.isArray(l) && l.length) setVname(l[((c.art && c.art.seed) || 0) % l.length]); }).catch(() => {}); }, []);
  const on = () => {
    setHov(true);
    if (!vBad && vr.current) { const pr = vr.current.play(); if (pr && pr.catch) pr.catch(() => {}); }
  };
  const off = () => {
    setHov(false);
    if (vr.current) { try { vr.current.pause(); vr.current.currentTime = 0; } catch (e) {} }
  };
  const a = c.art;
  return (
    <button
      type="button"
      className={'sc-card sc-k-' + c.kind + (hov ? ' on' : '')}
      style={{ animationDelay: (0.2 + i * 0.18) + 's' }}
      onMouseEnter={on}
      onMouseLeave={off}
      onFocus={on}
      onBlur={off}
      onTouchStart={on}
      onClick={() => onSelect && onSelect(c.title)}
    >
      <div className="sc-th">
        {null}
        {c.kind === 'Website' ? <WebArt style={a.style} seed={a.seed} /> : null}
        {c.kind === 'Image' ? <LandArt adj={a.adj} noun={a.noun} mood={a.mood} seed={a.seed} /> : null}
        {srcList[si] ? <img key={srcList[si]} className="sc-img" src={srcList[si]} alt="" loading="eager" style={{ opacity: ok ? 1 : 0 }} onLoad={() => setOk(true)} onError={() => { setOk(false); setSi((n) => n + 1); }} /> : null}
        <video ref={vr} className="sc-vid" src={(c.kind === 'Video' && vname) ? '/videos/' + vname + '#t=0.5' : c.vsrc} muted loop playsInline preload="metadata" style={{ opacity: ((vOk && hov) || (c.kind === 'Video' && vname && vOk)) ? 1 : 0 }} onLoadedData={() => setVOk(true)} onError={() => { setVBad(true); setVOk(false); }} />
        <span className="sc-shine" />
        <span className="sc-badge"><BadgeIcon kind={c.kind} />{c.kind}</span>
        {c.kind === 'Video' ? (
          <span className="sc-play"><svg width="18" height="18" viewBox="0 0 24 24" fill="#fff"><path d="M8 5v14l11-7z" /></svg></span>
        ) : null}
        {c.kind === 'Video' ? <span className="sc-prog"><i /></span> : null}
      </div>
      <span className="sc-t">{c.title}</span>
    </button>
  );
}

export default function SuggestCards({ onSelect, day }) {
  const [cards] = useState(() => pick(day || dayOfYear()));
  return (
    <div className="sc-wrap">
      {cards.map((c, i) => <Card key={c.kind} c={c} i={i} onSelect={onSelect} />)}
      <style>{`
        .sc-wrap { width: 100%; max-width: 760px; margin: 0 auto; display: grid; grid-template-columns: repeat(3, 1fr); gap: 14px; padding: 0 14px; box-sizing: border-box; }
        .sc-card { background: transparent; border: none; padding: 0; cursor: pointer; text-align: center; color: #D6D6D2; opacity: 0; animation: sc-in .5s ease forwards; transition: transform .25s ease; }
        .sc-card.on { transform: translateY(-4px); color: #fff; }
        .sc-th { position: relative; aspect-ratio: 16 / 10; border-radius: 14px; overflow: hidden; border: 1px solid rgba(255,255,255,.1); background: #14141a; transition: border-color .25s ease, box-shadow .25s ease; }
        .sc-card.on .sc-th { border-color: rgba(124,131,219,.75); box-shadow: 0 10px 30px rgba(124,131,219,.22); }
        .sc-art, .sc-img, .sc-vid { position: absolute; inset: 0; width: 100%; height: 100%; }
        .sc-img, .sc-vid { object-fit: cover; }
        .sc-art-z { transform-origin: 50% 25%; transition: transform 6s ease-out; }
        .sc-card.on .sc-art-z { transform: scale(1.12); }
        .sc-img { transform: scale(1.02); transition: transform 6s ease-out, opacity .6s ease; }
        .sc-vid { transition: opacity .4s ease; }
        .sc-card.on .sc-img { transform: scale(1.16) translate(-1.5%, -1%); }
        .sc-k-Video.on .sc-img { animation: sc-ride 5s ease-in-out infinite alternate; }
        .sc-shine { position: absolute; inset: 0; z-index: 1; pointer-events: none; background: linear-gradient(115deg, transparent 35%, rgba(255,255,255,.16) 50%, transparent 65%); transform: translateX(-120%); }
        .sc-card.on .sc-shine { animation: sc-shine 1.4s ease; }
        .sc-badge { position: absolute; top: 8px; left: 8px; z-index: 3; display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 8px; background: rgba(20,20,22,.78); color: #fff; font-size: 11.5px; font-weight: 600; }
        .sc-play { position: absolute; z-index: 3; left: 50%; top: 50%; width: 42px; height: 42px; margin: -21px 0 0 -21px; border-radius: 50%; display: flex; align-items: center; justify-content: center; background: rgba(0,0,0,.5); border: 1.5px solid #fff; transition: opacity .25s ease, transform .25s ease; }
        .sc-card.on .sc-play { opacity: 0; transform: scale(.7); }
        .sc-prog { position: absolute; z-index: 3; left: 10px; right: 10px; bottom: 5px; height: 3px; border-radius: 2px; background: rgba(255,255,255,.28); opacity: 0; transition: opacity .25s ease; }
        .sc-prog i { display: block; height: 100%; width: 0; border-radius: 2px; background: #fff; }
        .sc-card.on .sc-prog { opacity: 1; }
        .sc-card.on .sc-prog i { animation: sc-fill 8s linear infinite; }
        .sc-t { display: block; margin-top: 9px; font-size: 13px; font-weight: 600; line-height: 1.35; }
        .cy-cloud { animation: cyMove 18s linear infinite; }
        .cy-far { animation: cyMove 24s linear infinite; }
        .cy-near { animation: cyMove 9s linear infinite; }
        .cy-pole { animation: cyMove 3.2s linear infinite; }
        .cy-dash { animation: cyDash .5s linear infinite; }
        .cy-spin { animation: cySpin .85s linear infinite; }
        .cy-crank { animation: cySpin .9s linear infinite; }
        .cy-th { animation: cyTh .9s linear infinite; }
        .cy-sh { animation: cySh .9s linear infinite; }
        .cy-bob { animation: cyBob .45s ease-in-out infinite alternate; }
        .sc-a { animation-play-state: paused !important; }
        .sc-card.on .sc-a { animation-play-state: running !important; }
        @keyframes cyMove { to { transform: translateX(-200px); } }
        @keyframes cyDash { to { stroke-dashoffset: -40; } }
        @keyframes cySpin { to { transform: rotate(360deg); } }
        @keyframes cyTh { 0% { transform: rotate(-84deg); } 25% { transform: rotate(-63deg); } 50% { transform: rotate(-15deg); } 75% { transform: rotate(-48deg); } 100% { transform: rotate(-84deg); } }
        @keyframes cySh { 0% { transform: rotate(109deg); } 25% { transform: rotate(57deg); } 50% { transform: rotate(0deg); } 75% { transform: rotate(84deg); } 100% { transform: rotate(109deg); } }
        @keyframes cyBob { from { transform: translateY(0); } to { transform: translateY(-.7px); } }
        @keyframes sc-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes sc-ride { from { transform: scale(1.22) translateX(-4%); } to { transform: scale(1.22) translateX(4%); } }
        @keyframes sc-shine { to { transform: translateX(120%); } }
        @keyframes sc-fill { from { width: 0; } to { width: 100%; } }
        @media (max-width: 560px) { .sc-wrap { display: flex; overflow-x: auto; } .sc-card { flex: 0 0 72%; } }
        @media (prefers-reduced-motion: reduce) { .sc-card { animation: none; opacity: 1; } .sc-a, .sc-card.on .sc-img, .sc-k-Video.on .sc-img, .sc-card.on .sc-shine, .sc-card.on .sc-prog i { animation: none !important; } }
      `}</style>
    </div>
  );
}