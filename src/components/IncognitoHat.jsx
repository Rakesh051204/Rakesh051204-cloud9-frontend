import React from 'react';

export default function IncognitoHat({ size = 22, filled = false }) {
  const hat = (fill) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 10.5h15" />
      <path d="M7 10.5l1.7-5.2c.2-.5.6-.8 1.1-.8h4.4c.5 0 .9.3 1.1.8l1.7 5.2" fill={fill ? 'currentColor' : 'none'} />
      <circle cx="8.2" cy="15.6" r="2.6" fill={fill ? 'currentColor' : 'none'} />
      <circle cx="15.8" cy="15.6" r="2.6" fill={fill ? 'currentColor' : 'none'} />
      <path d="M10.8 15.2c.8-.6 1.6-.6 2.4 0" />
    </svg>
  );
  return (
    <span className={'hat-ico' + (filled ? ' hat-ico--on' : '')} style={{ display: 'inline-flex', width: size, height: size }}>
      <style>{`
        .hat-ico .hat-o { display: inline-flex; }
        .hat-ico .hat-f { display: none; }
        .hat-ico--on .hat-o, button:hover > .hat-ico .hat-o, .incognito-toggle--active .hat-ico .hat-o { display: none; }
        .hat-ico--on .hat-f, button:hover > .hat-ico .hat-f, .incognito-toggle--active .hat-ico .hat-f { display: inline-flex; }
      `}</style>
      <span className="hat-o">{hat(false)}</span>
      <span className="hat-f">{hat(true)}</span>
    </span>
  );
}