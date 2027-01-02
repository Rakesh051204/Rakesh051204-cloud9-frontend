import React, { useEffect, useState } from "react";
import ZoomImg from "./ZoomImg.jsx";

const BLOCK = /porn|xxx|xvideo|xnxx|hentai|onlyfans|desitales/i;
const MUTED = "rgba(255,255,255,0.5)";
const PERI = "#7C83DB";
const MON = { key: -1, n: 0, m: 0 };

const CSS = `
@keyframes mnPop{from{opacity:0;transform:translateY(5px) scale(.96)}to{opacity:1;transform:none}}
@keyframes mnPulse{0%,100%{opacity:.35}50%{opacity:1}}
.mn-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 7px;border:1px solid rgba(255,255,255,.14);border-radius:999px;background:rgba(255,255,255,.03);color:rgba(255,255,255,.85);font-size:12px;cursor:pointer;animation:mnPop .28s ease both}
.mn-pill:hover{border-color:rgba(255,255,255,.3)}
.mn-img{width:96px;height:64px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,.14);display:block;animation:mnPop .3s ease both;background:rgba(255,255,255,.05)}
`;

function domainOf(s) {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
}
function imgOf(im) { return (im && (im.url || im.src || im.image || im.thumbnail || im.imageUrl)) || ""; }

function collect(list) {
  const seen = {};
  const items = [];
  const add = (d, title) => {
    d = String(d || "").toLowerCase().replace(/^www\./, "");
    if (!d || seen[d] || BLOCK.test(d + " " + (title || ""))) return;
    seen[d] = 1;
    items.push({ d: d });
  };
  (Array.isArray(list) ? list : []).forEach((st) => {
    if (st.kind === "search") (st.sources || []).forEach((s) => add(domainOf(s), s.title));
    else if (/^Read\s+/i.test(String(st.title || ""))) add(String(st.title).replace(/^Read\s+/i, "").trim(), "");
  });
  return items;
}

export default function SourcePills({ list, images, streaming, runKey, onOpen }) {
  const items = collect(list);
  const seenImg = {};
  const imgs = (Array.isArray(images) ? images : []).filter((im) => {
    const s = imgOf(im);
    if (!s || seenImg[s]) return false;
    seenImg[s] = 1;
    return true;
  }).slice(0, 4);

  if (MON.key !== runKey) { MON.key = runKey; MON.n = 0; MON.m = 0; }
  const live = !!streaming;
  const [n, setN] = useState(live ? Math.min(MON.n, items.length) : items.length);
  const [m, setM] = useState(live ? Math.min(MON.m, imgs.length) : imgs.length);

  useEffect(() => {
    if (!live) { setN(items.length); return undefined; }
    if (n >= items.length) return undefined;
    const t = setTimeout(() => setN((v) => { const nv = Math.min(v + 1, items.length); MON.n = nv; return nv; }), 700);
    return () => clearTimeout(t);
  }, [live, n, items.length]);
  useEffect(() => {
    if (!live) { setM(imgs.length); return undefined; }
    if (m >= imgs.length) return undefined;
    const t = setTimeout(() => setM((v) => { const nv = Math.min(v + 1, imgs.length); MON.m = nv; return nv; }), 450);
    return () => clearTimeout(t);
  }, [live, m, imgs.length]);

  if (!items.length && !imgs.length) return null;
  const shownN = live ? Math.min(n, items.length) : items.length;
  const shownM = live ? Math.min(m, imgs.length) : imgs.length;

  return (
    <div style={{ marginTop: 10, maxWidth: 560 }}>
      <style>{CSS}</style>
      {shownN > 0 ? (
        <>
          <div style={{ color: MUTED, fontSize: 11.5, marginBottom: 6 }}>{live ? "Reading sources " + shownN + " of " + items.length : items.length + " sources"}</div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
            {items.slice(0, shownN).map((it, i) => {
              const isCur = live && i === shownN - 1;
              return (
                <button key={it.d} className="mn-pill" onClick={() => { onOpen && onOpen() }}>
                  <img alt="" width="14" height="14" style={{ borderRadius: "50%" }} src={"https://www.google.com/s2/favicons?domain=" + it.d + "&sz=64"} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                  <span>{it.d}</span>
                  {isCur ? <i style={{ width: 6, height: 6, borderRadius: "50%", background: PERI, animation: "mnPulse 1s ease-in-out infinite" }} /> : <span style={{ color: "#3fb950", fontSize: 12 }}>{"\u2713"}</span>}
                </button>
              );
            })}
          </div>
        </>
      ) : null}
      {shownM > 0 ? (
        <div style={{ marginTop: 10 }}>
          <div style={{ color: MUTED, fontSize: 11.5, marginBottom: 6 }}>Images found</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {imgs.slice(0, shownM).map((im) => (
              <span key={imgOf(im)} className="mn-img">
                <ZoomImg alt="" src={imgOf(im)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} onError={(e) => { e.currentTarget.parentNode.style.display = "none"; }} />
              </span>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}