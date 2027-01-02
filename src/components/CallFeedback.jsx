import React, { useEffect, useState } from "react";

export default function CallFeedback({ onClose, bg = "#ffffff", fg = "#1a1a19", border = "rgba(128,128,128,0.25)", autoCloseMs = 15000 }) {
  const [rated, setRated] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => onClose && onClose(), rated ? 2800 : autoCloseMs);
    return () => clearTimeout(t);
  }, [rated]);

  const rate = (v) => {
    setRated(v);
    try {
      const k = "stoicCallFeedback";
      const arr = JSON.parse(localStorage.getItem(k) || "[]");
      arr.push({ v, t: Date.now() });
      localStorage.setItem(k, JSON.stringify(arr.slice(-50)));
    } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("stoic:call-feedback", { detail: { rating: v } })); } catch (e) {}
  };

  const ib = { width: 30, height: 30, borderRadius: 8, border: "none", background: "transparent", color: fg, opacity: 0.6, cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center", padding: 0 };
  const svg = { width: 16, height: 16, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 12px 10px 14px", borderRadius: 16, background: bg, color: fg, border: "1px solid " + border, boxShadow: "0 2px 10px rgba(0,0,0,0.08)", marginBottom: 8, fontSize: 14 }}>
      {rated ? (
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#22a06b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><polyline points="8 12.5 11 15.5 16 9.5" /></svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#4f8cff" strokeWidth="2.4" strokeLinecap="round"><line x1="4" y1="10" x2="4" y2="14" /><line x1="8" y1="6" x2="8" y2="18" /><line x1="12" y1="3" x2="12" y2="21" /><line x1="16" y1="7" x2="16" y2="17" /><line x1="20" y1="10" x2="20" y2="14" /></svg>
      )}
      <span style={{ flex: 1 }}>{rated ? "Thank you for your feedback. We'll keep improving!" : "How was your call?"}</span>
      {!rated && (
        <>
          <button style={ib} onClick={() => rate("up")} aria-label="Good call" title="Good"><svg {...svg}><path d="M7 11v9H4v-9h3zM7 11l4-8a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 7a2 2 0 0 1-2 1.7H7" /></svg></button>
          <button style={ib} onClick={() => rate("down")} aria-label="Bad call" title="Bad"><svg {...svg}><path d="M17 13V4h3v9h-3zM17 13l-4 8a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.3l1.2-7a2 2 0 0 1 2-1.7H17" /></svg></button>
        </>
      )}
      <button style={ib} onClick={() => onClose && onClose()} aria-label="Close"><svg {...svg}><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg></button>
    </div>
  );
}