import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const MUTED = "rgba(255,255,255,0.5)";
const TEXT = "rgba(255,255,255,0.88)";
const LINE = "rgba(255,255,255,0.14)";
const PERI = "#7C83DB";
const ell = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

export default function FilmPlayer({ film, storyboard, streaming }) {
  const scenes = Array.isArray(storyboard) ? storyboard : [];
  const [open, setOpen] = useState(null);

  useEffect(() => {
    if (open === null) return undefined;
    const k = (e) => { if (e.key === "Escape") setOpen(null); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open]);

  if (!film && scenes.length === 0) return null;

  const total = scenes.length ? (scenes[0].total || scenes.length) : 0;
  const making = !!streaming && !film;
  const cur = open === null ? null : (scenes.find((s) => s.index === open) || null);
  const pos = cur ? scenes.indexOf(cur) : -1;

  return (
    <div style={{ margin: "12px 0", maxWidth: 720 }}>
      <style>{"@keyframes fpPulse{0%,100%{opacity:.35}50%{opacity:1}}"}</style>

      {scenes.length > 0 && (
        <div style={{ border: "1px solid " + LINE, borderRadius: 12, background: "#0d0d0c", padding: "10px 12px", marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <span style={{ color: TEXT, fontSize: 13, fontWeight: 600 }}>Storyboard</span>
            <span style={{ color: MUTED, fontSize: 12 }}>{scenes.length + " of " + total + " scenes" + (making ? " drawn so far" : "")}</span>
            {making ? <i style={{ width: 6, height: 6, borderRadius: "50%", background: PERI, animation: "fpPulse 1s ease-in-out infinite" }} /> : null}
          </div>
          <div style={{ display: "flex", gap: 8, overflowX: "auto", paddingBottom: 4 }}>
            {scenes.map((s) => (
              <button key={s.index} type="button" onClick={() => setOpen(s.index)} style={{ flex: "0 0 auto", width: 132, padding: 0, background: "none", border: "1px solid " + (open === s.index ? PERI : LINE), borderRadius: 8, cursor: "pointer", overflow: "hidden", textAlign: "left" }}>
                <img alt="" src={s.image} style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover" }} />
                <div style={{ padding: "4px 6px", color: TEXT, fontSize: 11.5, ...ell }}>{(s.index + 1) + ". " + s.title}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {film && (
        <div style={{ border: "1px solid " + LINE, borderRadius: 12, overflow: "hidden", background: "#000" }}>
          <video src={film.url} controls playsInline preload="metadata" style={{ display: "block", width: "100%", aspectRatio: "16 / 9", background: "#000" }} />
          <div style={{ padding: "8px 12px", color: TEXT, fontSize: 13 }}>{film.title}</div>
        </div>
      )}

      {cur && createPortal(
        <div role="dialog" aria-label="Storyboard scene" style={{ position: "fixed", top: 10, right: 10, bottom: 10, borderRadius: 16, clipPath: 'inset(0 round 16px)', width: "min(440px, 100vw)", background: "#0d0d0c", borderLeft: "1px solid " + LINE, zIndex: 1000, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderBottom: "1px solid " + LINE }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ color: TEXT, fontSize: 14, fontWeight: 600, ...ell }}>{cur.title}</div>
              <div style={{ color: MUTED, fontSize: 12 }}>{"Scene " + (cur.index + 1) + " of " + total}</div>
            </div>
            <button type="button" onClick={() => setOpen(null)} aria-label="Close" style={{ background: "none", border: "1px solid " + LINE, color: TEXT, borderRadius: 8, width: 30, height: 30, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>{"\u00d7"}</button>
          </div>
          <div style={{ flex: 1, overflowY: "auto", padding: "12px 14px 20px" }}>
            <img alt="" src={cur.image} style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 10, border: "1px solid " + LINE }} />
            {cur.narration ? (
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <span style={{ width: 3, borderRadius: 2, background: PERI, flexShrink: 0 }} />
                <div>
                  <div style={{ color: MUTED, fontSize: 11.5 }}>Narration</div>
                  <div style={{ color: TEXT, fontSize: 13.5, lineHeight: 1.5, marginTop: 2 }}>{cur.narration}</div>
                </div>
              </div>
            ) : null}
            <div style={{ marginTop: 14 }}>
              <div style={{ color: MUTED, fontSize: 11.5 }}>Shot description</div>
              <div style={{ color: TEXT, fontSize: 12.5, lineHeight: 1.55, marginTop: 2 }}>{cur.prompt}</div>
            </div>
          </div>
          <div style={{ display: "flex", gap: 8, padding: "10px 14px 14px", borderTop: "1px solid " + LINE }}>
            <button type="button" disabled={pos <= 0} onClick={() => setOpen(scenes[pos - 1].index)} style={{ flex: 1, padding: "8px 0", background: "none", border: "1px solid " + LINE, color: TEXT, borderRadius: 8, cursor: pos <= 0 ? "default" : "pointer", opacity: pos <= 0 ? 0.4 : 1 }}>Previous</button>
            <button type="button" disabled={pos >= scenes.length - 1} onClick={() => setOpen(scenes[pos + 1].index)} style={{ flex: 1, padding: "8px 0", background: "none", border: "1px solid " + LINE, color: TEXT, borderRadius: 8, cursor: pos >= scenes.length - 1 ? "default" : "pointer", opacity: pos >= scenes.length - 1 ? 0.4 : 1 }}>Next</button>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}