import React, { useEffect, useRef, useState } from 'react';

/* StoicOwl (realistic). Props: active, onClick, size, as ('button' | 'span') */
export default function StoicOwl({ active = false, onClick, size = 22, title = 'Private chat', as: Tag = 'button' }) {
  const ref = useRef(null);
  const uid = useRef('so' + Math.random().toString(36).slice(2, 8)).current;
  const [look, setLook] = useState({ x: 0, y: 0 });
  const [pop, setPop] = useState(0);

  useEffect(() => {
    let raf = 0;
    const move = (e) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const el = ref.current;
        if (!el) return;
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        const d = Math.max(1, Math.hypot(dx, dy));
        const k = Math.min(1, d / 60);
        setLook({ x: (dx / d) * k, y: (dy / d) * k });
      });
    };
    window.addEventListener('mousemove', move);
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(raf); };
  }, []);

  const handle = (e) => { setPop((n) => n + 1); if (onClick) onClick(e); };

  const m = active ? 2.4 : 1.0;
  const px = look.x * m;
  const py = look.y * m + (active ? 0 : 1);
  const isBtn = Tag === 'button';

  const feathers = [];
  [[26, 47], [32, 47], [38, 47], [23, 52], [29, 52], [35, 52], [41, 52], [26, 57], [32, 57], [38, 57]].forEach(([x, y], i) => {
    feathers.push(<path key={i} d={`M${x - 3.2} ${y} Q${x} ${y + 3.2} ${x + 3.2} ${y}`} stroke="#e2cfa8" strokeOpacity=".6" strokeWidth="1.1" fill="none" strokeLinecap="round" />);
  });

  return (
    <Tag
      ref={ref}
      {...(isBtn ? { type: 'button', 'aria-pressed': active } : {})}
      title={title}
      onClick={isBtn ? handle : undefined}
      style={{
        width: size + (isBtn ? 14 : 6), height: size + (isBtn ? 14 : 6), borderRadius: '50%', border: 'none',
        background: active ? 'rgba(255,190,70,0.12)' : 'transparent', cursor: 'pointer', padding: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background .25s ease',
      }}
    >
      <style>{`
        @keyframes soBlink{0%,92%,100%{transform:scaleY(0)}95.5%{transform:scaleY(1)}}
        @keyframes soSleep{0%,100%{transform:scaleY(.62)}50%{transform:scaleY(.8)}}
        @keyframes soPop{0%{transform:scale(1) rotate(0)}30%{transform:scale(1.2) rotate(-10deg)}60%{transform:scale(.96) rotate(6deg)}100%{transform:scale(1) rotate(0)}}
        .so-lid{transform-box:fill-box;transform-origin:50% 0%}
        .so-lid-open{transform:scaleY(0);animation:soBlink 4.8s infinite}
        .so-lid-open.l2{animation-delay:.05s}
        .so-lid-sleep{animation:soSleep 5s ease-in-out infinite}
      `}</style>
      <svg
        key={pop}
        width={size} height={size} viewBox="0 0 64 64" fill="none"
        style={{
          overflow: 'visible',
          animation: pop ? 'soPop .5s ease' : 'none',
          filter: active ? 'drop-shadow(0 0 4px rgba(255,190,70,.5))' : 'grayscale(.75) brightness(.85)',
          transition: 'filter .35s ease',
        }}
      >
        <defs>
          <linearGradient id={uid + 'b'} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#957552" /><stop offset="1" stopColor="#47341f" />
          </linearGradient>
          <radialGradient id={uid + 'd'} cx=".5" cy=".45" r=".62">
            <stop offset="0" stopColor="#f6ecd5" /><stop offset="1" stopColor="#c0a477" />
          </radialGradient>
          <radialGradient id={uid + 'i'} cx=".42" cy=".38" r=".68">
            <stop offset="0" stopColor="#ffe786" /><stop offset=".6" stopColor="#f0a30a" /><stop offset="1" stopColor="#b25f00" />
          </radialGradient>
          <clipPath id={uid + 'l'}><circle cx="22" cy="30" r="8" /></clipPath>
          <clipPath id={uid + 'r'}><circle cx="42" cy="30" r="8" /></clipPath>
        </defs>

        {/* ear tufts */}
        <path d="M12 8 L26 19 L11 27 Z" fill={`url(#${uid}b)`} stroke="#2e2113" strokeWidth="1" strokeLinejoin="round" />
        <path d="M52 8 L38 19 L53 27 Z" fill={`url(#${uid}b)`} stroke="#2e2113" strokeWidth="1" strokeLinejoin="round" />
        {/* body + head */}
        <path d="M9 29 Q9 12 32 12 Q55 12 55 29 Q55 41 49 51 Q42 61 32 61 Q22 61 15 51 Q9 41 9 29 Z"
              fill={`url(#${uid}b)`} stroke="#2e2113" strokeWidth="1.2" />
        {/* wing marks */}
        <path d="M12 36 Q9 48 19 57" stroke="#2e2113" strokeOpacity=".55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        <path d="M52 36 Q55 48 45 57" stroke="#2e2113" strokeOpacity=".55" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        {/* facial disc */}
        <circle cx="22" cy="30" r="12.5" fill={`url(#${uid}d)`} stroke="#7a5f3a" strokeWidth=".9" />
        <circle cx="42" cy="30" r="12.5" fill={`url(#${uid}d)`} stroke="#7a5f3a" strokeWidth=".9" />
        {/* brows */}
        <path d="M13 21 Q22 16 30 21" stroke="#3b2a18" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M34 21 Q42 16 51 21" stroke="#3b2a18" strokeWidth="2" fill="none" strokeLinecap="round" />
        {/* eyes */}
        {[['l', 22], ['r', 42]].map(([id, cx], i) => (
          <g key={id}>
            <circle cx={cx} cy="30" r="8" fill={`url(#${uid}i)`} />
            <circle cx={cx + px} cy={30 + py} r="3.7" fill="#120c06" />
            <circle cx={cx + px * 0.4 - 2.4} cy={27.4 + py * 0.4} r="1.3" fill="#fff" fillOpacity=".9" />
            <g clipPath={`url(#${uid}${id})`}>
              <rect className={'so-lid ' + (active ? 'so-lid-open' : 'so-lid-sleep') + (i ? ' l2' : '')}
                    x={cx - 8.5} y="21.5" width="17" height="17" fill="#8a6b49" />
            </g>
            <circle cx={cx} cy="30" r="8" stroke="#2e2113" strokeWidth="1.3" />
          </g>
        ))}
        {/* beak */}
        <path d="M29 36 Q32 33 35 36 L32 44.5 Z" fill="#dba83f" stroke="#7a5516" strokeWidth=".9" strokeLinejoin="round" />
        {/* chest feathers */}
        {feathers}
      </svg>
    </Tag>
  );
}