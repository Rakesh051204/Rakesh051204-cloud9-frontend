import React, { useState } from "react";

export const LOADER_STYLE_COUNT = 1;
const BLUE = "#4f8cff";

const CSS =
  "@keyframes sdDotWave{0%,80%,100%{transform:scale(.5);opacity:.35}40%{transform:scale(1);opacity:1}}" +
  "@keyframes sdBorderPulse{0%,100%{box-shadow:0 0 0 0 rgba(79,140,255,0)}50%{box-shadow:0 0 0 3px rgba(79,140,255,.18)}}";

export default function ScrollDownButton({ loading = false, visible = true, onClick, size = 36 }) {
  const [hover, setHover] = useState(false);
  if (!visible) return null;

  const showDots = loading && !hover;

  const arrow = (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" />
      <polyline points="19 12 12 19 5 12" />
    </svg>
  );

  const dots = (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, height: 14 }}>
      {[0, 1, 2].map((i) => (
        <span key={i} style={{
          width: 5, height: 5, borderRadius: "50%", background: BLUE,
          animation: "sdDotWave 1.2s ease-in-out " + (i * 0.18) + "s infinite",
        }} />
      ))}
    </span>
  );

  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      aria-label="Scroll to bottom"
      aria-busy={loading}
      style={{
        position: "relative", width: size, height: size, borderRadius: "50%",
        background: "#1a1a19",
        border: loading ? "1px solid rgba(79,140,255,0.55)" : "1px solid rgba(255,255,255,0.12)",
        color: "rgba(255,255,255,0.85)", display: "inline-flex",
        alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0,
        animation: showDots ? "sdBorderPulse 1.6s ease-in-out infinite" : "none",
        transition: "border-color .2s ease",
      }}
    >
      <style>{CSS}</style>
      {showDots ? dots : arrow}
    </button>
  );
}