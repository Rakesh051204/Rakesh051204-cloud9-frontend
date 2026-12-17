import React, { useState } from "react";

const domainOf = (s) => {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
};

function Logo({ domain, first }) {
  const [bad, setBad] = useState(false);
  const base = { width: 18, height: 18, borderRadius: "50%", border: "2px solid #000",
    marginLeft: first ? 0 : -7, boxSizing: "content-box", flexShrink: 0, background: "#2a2a2a" };
  if (bad) {
    return (
      <span style={{ ...base, color: "rgba(255,255,255,0.85)", fontSize: 10, fontWeight: 600,
        display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        {(domain || "?")[0].toUpperCase()}
      </span>
    );
  }
  return (
    <img src={"https://www.google.com/s2/favicons?domain=" + domain + "&sz=64"} alt=""
      style={{ ...base, objectFit: "cover" }} onError={() => setBad(true)} />
  );
}

export default function SourcePill({ sources = [], count, onClick, showBook = false }) {
  const n = count != null ? count : sources.length;
  if (!n) return null;
  const seen = {};
  const logos = [];
  for (let i = 0; i < sources.length && logos.length < 3; i++) {
    const d = domainOf(sources[i]);
    if (d && !seen[d]) { seen[d] = true; logos.push(d); }
  }
  return (
    <button onClick={onClick} aria-label="View sources"
      style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "4px 8px", background: "transparent",
        border: "none", borderRadius: 999, cursor: "pointer", color: "rgba(255,255,255,0.55)", fontSize: 13.5 }}>
      {showBook && (
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
          <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" />
          <path d="M4 21V5" />
        </svg>
      )}
      {logos.length > 0 && (
        <span style={{ display: "inline-flex", alignItems: "center" }}>
          {logos.map((d, i) => <Logo key={d} domain={d} first={i === 0} />)}
        </span>
      )}
      <span>{n} sources</span>
    </button>
  );
}