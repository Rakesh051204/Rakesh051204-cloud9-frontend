import React, { useRef, useState } from 'react';

/* StoicGhost: incognito ghost with hat + sunglasses. Props: active, onClick, size, as ('button' | 'span') */
export default function StoicGhost({ active = false, onClick, size = 24, title = 'Private chat', as: Tag = 'button' }) {
  const uid = useRef('sg' + Math.random().toString(36).slice(2, 8)).current;
  const [tip, setTip] = useState(0);
  const isBtn = Tag === 'button';
  const handle = (e) => { setTip((n) => n + 1); if (onClick) onClick(e); };

  const body = 'M14 30 Q14 11 32 11 Q50 11 50 30 L50 53 Q47 49 44 53 Q41 57 38 53 Q35 49 32 53 Q29 57 26 53 Q23 49 20 53 Q17 57 14 53 Z';
  const brim = 'M14 17 Q14 12.5 32 12.5 Q50 12.5 50 17 Q50 21.5 32 21.5 Q14 21.5 14 17 Z';
  const crown = 'M22.5 16.5 L24.5 6.5 Q32 3.5 39.5 6.5 L41.5 16.5 Z';

  return (
    <Tag
      {...(isBtn ? { type: 'button', 'aria-pressed': active } : {})}
      title={title}
      onClick={isBtn ? handle : undefined}
      style={{
        width: size + (isBtn ? 14 : 6), height: size + (isBtn ? 14 : 6), borderRadius: '50%', border: 'none',
        background: active ? 'rgba(255,255,255,0.08)' : 'transparent', cursor: 'pointer', padding: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background .25s ease',
      }}
    >
      <style>{`
        @keyframes sgFloat{0%,100%{transform:translateY(1.2px)}50%{transform:translateY(-1.6px)}}
        @keyframes sgGlint{0%,55%{transform:translateX(-14px)}85%,100%{transform:translateX(34px)}}
        @keyframes sgTip{0%{transform:rotate(0) translateY(0)}35%{transform:rotate(-16deg) translateY(-3px)}70%{transform:rotate(5deg) translateY(0)}100%{transform:rotate(0) translateY(0)}}
        .sg-body{transform-box:fill-box;transform-origin:50% 50%}
        .sg-float{animation:sgFloat 2.8s ease-in-out infinite}
        .sg-glint{animation:sgGlint 3.6s ease-in-out infinite}
        .sg-hat{transform-box:view-box;transform-origin:32px 17px}
        .sg-hat.tip{animation:sgTip .55s ease}
      `}</style>
      <svg
        width={size} height={size} viewBox="0 0 64 64" fill="none"
        style={{
          overflow: 'visible',
          opacity: active ? 1 : 0.55,
          filter: active ? 'drop-shadow(0 0 3px rgba(255,255,255,.35))' : 'grayscale(.4)',
          transition: 'opacity .3s ease, filter .3s ease',
        }}
      >
        <defs>
          <clipPath id={uid + 'g'}>
            <rect x="17.5" y="26" width="13" height="9" rx="4" />
            <rect x="33.5" y="26" width="13" height="9" rx="4" />
          </clipPath>
        </defs>
        <g className={'sg-body' + (active ? ' sg-float' : '')}>
          {/* sticker outline */}
          <g fill="#fff" stroke="#fff" strokeWidth="5" strokeLinejoin="round">
            <path d={body} /><path d={brim} /><path d={crown} />
          </g>
          {/* ghost */}
          <path d={body} fill="#fafafa" stroke="#111" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M16 46 Q16 34 20 30" stroke="#d8d8de" strokeWidth="2" strokeLinecap="round" fill="none" />
          {/* sunglasses */}
          <rect x="17.5" y="26" width="13" height="9" rx="4" fill="#0f0f10" />
          <rect x="33.5" y="26" width="13" height="9" rx="4" fill="#0f0f10" />
          <path d="M30.5 29 Q32 27.5 33.5 29" stroke="#0f0f10" strokeWidth="1.8" fill="none" />
          <path d="M17.5 28.5 L14.5 27.5 M46.5 28.5 L49.5 27.5" stroke="#0f0f10" strokeWidth="1.6" strokeLinecap="round" />
          {active && (
            <g clipPath={`url(#${uid}g)`}>
              <rect className="sg-glint" x="17" y="24" width="4" height="14" fill="#fff" fillOpacity=".5" transform="skewX(-20)" />
            </g>
          )}
          {/* smile */}
          <path d="M27.5 39.5 Q32 43.5 36.5 39.5" stroke="#111" strokeWidth="1.7" strokeLinecap="round" fill="none" />
          {/* hat */}
          <g key={tip} className={'sg-hat' + (tip ? ' tip' : '')}>
            <path d={brim} fill="#232325" stroke="#0a0a0a" strokeWidth="1.1" strokeLinejoin="round" />
            <path d={crown} fill="#2c2c2f" stroke="#0a0a0a" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M23 13 L41 13 L41.5 16.5 L22.5 16.5 Z" fill="#4a4a4f" />
          </g>
        </g>
      </svg>
    </Tag>
  );
}