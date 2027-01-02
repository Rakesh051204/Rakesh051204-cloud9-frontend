const K = {
  owl:    { l: '#aab0f7', b: '#7C83DB', d: '#4a50a6', ey: 58, ex: [48, 92], r: 16,
            p: 'M26 36 L34 8 L56 28 Q70 23 84 28 L106 8 L114 36 Q124 58 120 88 Q114 126 70 128 Q26 126 20 88 Q16 58 26 36Z' },
  blob:   { l: '#8ff0e2', b: '#2fb8b0', d: '#17807f', ey: 74, ex: [50, 90], r: 13,
            p: 'M70 18 C104 16 126 42 124 80 C122 112 100 128 70 128 C40 128 18 112 16 80 C14 42 36 20 70 18Z' },
  sprout: { l: '#ffe58a', b: '#ffc83d', d: '#d9962a', ey: 70, ex: [50, 90], r: 13,
            p: 'M40 26 H100 Q124 26 124 50 V100 Q124 126 100 126 H40 Q16 126 16 100 V50 Q16 26 40 26Z' },
  coral:  { l: '#ff9a8a', b: '#f25c5c', d: '#b93a46', ey: 70, ex: [50, 90], r: 13,
            p: 'M70 12 C108 12 126 58 124 90 C122 116 98 128 70 128 C42 128 18 116 16 90 C14 58 32 12 70 12Z' },
  ink:    { l: '#5b6bb5', b: '#2d3a7a', d: '#141a42', ey: 72, ex: [50, 90], r: 13,
            p: 'M70 18 C102 18 124 42 124 74 C124 108 102 128 70 128 C38 128 16 108 16 74 C16 42 38 18 70 18Z' },
};
const ACC = {
  owl: <g><path d="M70 110 L48 98 V122Z M70 110 L92 98 V122Z" fill="#FF9F43" /><circle cx="70" cy="110" r="6" fill="#e07b1f" /></g>,
  blob: <g><ellipse cx="70" cy="22" rx="36" ry="12" fill="#e5484d" /><circle cx="70" cy="9" r="4.5" fill="#e5484d" /></g>,
  sprout: <g><path d="M70 26 Q68 10 84 4 Q88 20 70 26Z" fill="#3fbf6a" /><path d="M70 26 Q70 14 78 9" stroke="#2a8f4c" strokeWidth="2" fill="none" /></g>,
  coral: <g fill="none" stroke="#1b1538" strokeWidth="3"><circle cx="50" cy="70" r="19" /><circle cx="90" cy="70" r="19" /><path d="M69 70 H71" /></g>,
  ink: <path d="M110 30 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z" fill="#ffd45e" />,
};

export const MASCOT_KINDS = Object.keys(K);

export function kindFor(name = '') {
  if (name.toLowerCase() === 'awry') return 'owl';
  let h = 0;
  for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const others = MASCOT_KINDS.filter((k) => k !== 'owl');
  return others[h % others.length];
}

export default function Mascot({ kind = 'owl', size = 96, float = false, delay = 0, className = '' }) {
  const k = K[kind] || K.owl;
  const id = `mg-${kind}`;
  const [x1, x2] = k.ex;
  const mouthY = k.ey + 22;
  return (
    <svg viewBox="0 0 140 140" width={size} height={size} className={className}
      style={float ? { animation: `awryFloat 3.4s ease-in-out ${delay}s infinite` } : undefined}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0.4" y2="1">
          <stop offset="0" stopColor={k.l} />
          <stop offset="0.55" stopColor={k.b} />
          <stop offset="1" stopColor={k.d} />
        </linearGradient>
      </defs>
      <ellipse cx="70" cy="135" rx="32" ry="4" fill="#000" opacity="0.28" />
      <path d={k.p} fill={`url(#${id})`} />
      <path d={k.p} fill="none" stroke="#fff" strokeOpacity="0.25" strokeWidth="2" />
      <ellipse cx="46" cy="40" rx="14" ry="7" fill="#fff" opacity="0.2" transform="rotate(-30 46 40)" />
      <g style={{ transformBox: 'fill-box', transformOrigin: 'center', animation: 'awryBlink 4.5s infinite' }}>
        {[x1, x2].map((x) => (
          <g key={x}>
            <circle cx={x} cy={k.ey} r={k.r} fill="#fff" />
            <circle cx={x + 2} cy={k.ey + 2} r={k.r * 0.5} fill="#1b1538" />
            <circle cx={x + 5} cy={k.ey - 2} r={k.r * 0.17} fill="#fff" />
          </g>
        ))}
      </g>
      <ellipse cx={x1 - 4} cy={k.ey + 22} rx="7" ry="4" fill="#ff7a9c" opacity="0.3" />
      <ellipse cx={x2 + 4} cy={k.ey + 22} rx="7" ry="4" fill="#ff7a9c" opacity="0.3" />
      {kind === 'owl'
        ? <path d="M62 72 L78 72 L70 86Z" fill="#FF9F43" />
        : <path d={`M60 ${mouthY} Q70 ${mouthY + 8} 80 ${mouthY}`} stroke="#1b1538" strokeWidth="3" fill="none" strokeLinecap="round" />}
      {ACC[kind]}
    </svg>
  );
}