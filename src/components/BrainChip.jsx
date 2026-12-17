import React from "react";

const CSS = `
@keyframes bcSpin{to{transform:rotate(360deg)}}
@keyframes bcPulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes bcCore{0%,100%{transform:scale(1)}50%{transform:scale(1.18)}}
.bc-orbit{transform-box:view-box;transform-origin:24px 24px}
.bc-on .bc-orbit{animation:bcSpin 1.6s linear infinite}
.bc-on .bc-node{animation:bcPulse 1.1s ease-in-out infinite}
.bc-on .bc-n2{animation-delay:.28s}.bc-on .bc-n3{animation-delay:.56s}.bc-on .bc-n4{animation-delay:.84s}
.bc-core{transform-box:fill-box;transform-origin:center;animation:bcCore 1.2s ease-in-out infinite}
.bc-off .bc-core{animation-duration:3.2s}
.bc-off .bc-node{opacity:.6}
`;

export default function BrainChip({ size = 22, active = false }) {
  return (
    <span className={active ? "bc-on" : "bc-off"} style={{ display: "inline-flex", width: size, height: size, flex: "0 0 auto" }}>
      <style>{CSS}</style>
      <svg viewBox="0 0 48 48" width={size} height={size} fill="none">
        <g className="bc-orbit">
          <circle cx="24" cy="24" r="21" stroke="#7C83DB" strokeWidth="1.5" strokeDasharray="6 10" strokeLinecap="round" opacity={active ? 1 : 0.35} />
          <circle cx="24" cy="3" r="2.2" fill="#CC785C" opacity={active ? 1 : 0} />
        </g>
        <path d="M24 10C20 6 12 8 12 15C8 16 8 23 11 25C9 29 13 34 18 33C20 37 28 37 30 33C35 34 39 29 37 25C40 23 40 16 36 15C36 8 28 6 24 10Z" stroke="#cfcfd6" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M24 10V34" stroke="#cfcfd6" strokeWidth="1" opacity=".25" />
        <path d="M15 18L19.5 22M33 18L28.5 22M15 28L19.5 26M33 28L28.5 26" stroke="#7C83DB" strokeWidth="1" opacity=".7" />
        <circle className="bc-node bc-n1" cx="15" cy="18" r="1.6" fill="#7C83DB" />
        <circle className="bc-node bc-n2" cx="33" cy="18" r="1.6" fill="#7C83DB" />
        <circle className="bc-node bc-n3" cx="15" cy="28" r="1.6" fill="#7C83DB" />
        <circle className="bc-node bc-n4" cx="33" cy="28" r="1.6" fill="#7C83DB" />
        <path d="M21.5 18v-2M24 18v-2M26.5 18v-2M21.5 30v2M24 30v2M26.5 30v2M18 21.5h-2M18 26.5h-2M30 21.5h2M30 26.5h2" stroke="#7C83DB" strokeWidth="1" strokeLinecap="round" />
        <rect x="19" y="19" width="10" height="10" rx="2" fill="#0d0d0c" stroke="#7C83DB" strokeWidth="1.3" />
        <circle className="bc-core" cx="24" cy="24" r="2.4" fill="#CC785C" />
      </svg>
    </span>
  );
}