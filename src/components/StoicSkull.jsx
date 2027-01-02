import React, { useState } from 'react';

const SKULL = 'data:image/png;base64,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';

/* StoicSkull: real skull artwork + live motion. Props: active, onClick, size, as ('button' | 'span') */
export default function StoicSkull({ active = false, onClick, size = 26, title = 'Private chat', as: Tag = 'button' }) {
  const [tip, setTip] = useState(0);
  const isBtn = Tag === 'button';
  const handle = (e) => { setTip((n) => n + 1); if (onClick) onClick(e); };
  const box = size;

  return (
    <Tag
      {...(isBtn ? { type: 'button', 'aria-pressed': active } : {})}
      title={title}
      onClick={isBtn ? handle : undefined}
      style={{
        width: size + (isBtn ? 14 : 6), height: size + (isBtn ? 14 : 6), borderRadius: '50%', border: 'none',
        background: active ? 'rgba(124,131,219,0.14)' : 'transparent', cursor: 'pointer', padding: 0,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        transition: 'background .25s ease',
      }}
    >
      <style>{`
        @keyframes skaFloat{0%,100%{transform:translateY(1px)}50%{transform:translateY(-1.6px)}}
        @keyframes skaSweep{0%,45%{background-position:140% 0}85%,100%{background-position:-40% 0}}
        @keyframes skaEye{0%,100%{opacity:.45;transform:scale(.8)}50%{opacity:1;transform:scale(1.15)}}
        @keyframes skaTip{0%{transform:rotate(0) scale(1)}30%{transform:rotate(-14deg) scale(1.15)}65%{transform:rotate(6deg) scale(.97)}100%{transform:rotate(0) scale(1)}}
        .ska-wrap{position:relative;display:inline-block}
        .ska-float{animation:skaFloat 3s ease-in-out infinite}
        .ska-tip{animation:skaTip .55s ease}
      `}</style>
      <span key={tip} className={'ska-wrap' + (tip ? ' ska-tip' : '')} style={{ width: box, height: box }}>
        <span className={active ? 'ska-float' : ''} style={{ display: 'block', width: box, height: box, position: 'relative' }}>
          <img
            src={SKULL} alt="" draggable={false}
            style={{
              width: box, height: box, display: 'block', userSelect: 'none',
              opacity: active ? 1 : 0.5,
              filter: active ? 'drop-shadow(0 0 3px rgba(124,131,219,.55))' : 'grayscale(.6)',
              transition: 'opacity .3s ease, filter .3s ease',
            }}
          />
          {active && (
            <>
              <span
                style={{
                  position: 'absolute', inset: 0, pointerEvents: 'none',
                  WebkitMaskImage: `url(${SKULL})`, maskImage: `url(${SKULL})`,
                  WebkitMaskSize: 'contain', maskSize: 'contain', WebkitMaskRepeat: 'no-repeat', maskRepeat: 'no-repeat',
                  background: 'linear-gradient(105deg, transparent 42%, rgba(255,255,255,.7) 50%, transparent 58%)',
                  backgroundSize: '250% 100%', animation: 'skaSweep 3.6s ease-in-out infinite',
                }}
              />
              <span style={{ position: 'absolute', left: '30%', top: '53%', width: '9%', height: '9%', borderRadius: '50%', background: '#9aa0ff', boxShadow: '0 0 4px 1px #7C83DB', animation: 'skaEye 1.8s ease-in-out infinite' }} />
              <span style={{ position: 'absolute', left: '61%', top: '53%', width: '9%', height: '9%', borderRadius: '50%', background: '#9aa0ff', boxShadow: '0 0 4px 1px #7C83DB', animation: 'skaEye 1.8s ease-in-out infinite' }} />
            </>
          )}
        </span>
      </span>
    </Tag>
  );
}