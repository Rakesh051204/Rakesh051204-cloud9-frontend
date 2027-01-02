import React, { useEffect, useState } from "react";
import ZoomImg from "./ZoomImg.jsx";

const MUTED = "rgba(255,255,255,0.5)";
const TEXT = "rgba(255,255,255,0.88)";
const LINE = "rgba(255,255,255,0.14)";
const PERI = "#7C83DB";

const CSS = `
@keyframes svPulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes svScan{0%{top:0}100%{top:100%}}
.sv-scan{position:absolute;left:0;right:0;height:2px;background:#7C83DB;box-shadow:0 0 10px #7C83DB;animation:svScan 1.4s linear infinite;z-index:2;pointer-events:none}
`;

const CACHE = new Map();
function isBlank(src) {
  const s = String(src || "");
  if (!/^data:image/i.test(s)) return Promise.resolve(false);
  const k = s.length + ":" + s.slice(-48);
  if (CACHE.has(k)) return CACHE.get(k);
  const p = new Promise((resolve) => {
    const im = new Image();
    im.onload = () => {
      try {
        const w = 48, h = 30;
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const x = c.getContext("2d");
        x.drawImage(im, 0, 0, w, h);
        const d = x.getImageData(0, 0, w, h).data;
        const ref = ((Math.floor(h * 0.9) * w) + Math.floor(w / 2)) * 4;
        const r0 = d[ref], g0 = d[ref + 1], b0 = d[ref + 2];
        let diff = 0;
        for (let i = 0; i < d.length; i += 4) {
          if (Math.abs(d[i] - r0) + Math.abs(d[i + 1] - g0) + Math.abs(d[i + 2] - b0) > 36) diff++;
        }
        resolve(diff / (w * h) < 0.012);
      } catch (e) { resolve(false); }
    };
    im.onerror = () => resolve(true);
    im.src = s;
  });
  CACHE.set(k, p);
  return p;
}

export function useGoodFrames(frames) {
  const list = Array.isArray(frames) ? frames.filter(Boolean) : [];
  const key = list.map((f) => f.length + ":" + f.slice(-24)).join("|");
  const [good, setGood] = useState(null);
  useEffect(() => {
    let dead = false;
    setGood(null);
    Promise.all(list.map(isBlank)).then((r) => { if (!dead) setGood(list.filter((_, i) => !r[i])); });
    return () => { dead = true; };
  }, [key]);
  return good === null ? list : good;
}

function Fav({ d }) {
  return <img alt="" width="13" height="13" style={{ borderRadius: "50%", flexShrink: 0 }} src={"https://www.google.com/s2/favicons?domain=" + d + "&sz=64"} onError={(e) => { e.currentTarget.style.display = "none"; }} />;
}

export default function ShotView({ st, live, onOpen }) {
  const hadShot = !!st.shot;
  const frames = useGoodFrames([st.shot].concat(Array.isArray(st.more) ? st.more : []));
  const [i, setI] = useState(0);
  const play = !!live && frames.length > 1;
  useEffect(() => {
    if (!play) return undefined;
    const t = setInterval(() => setI((v) => v + 1), 800);
    return () => clearInterval(t);
  }, [play]);

  const host = String(st.title || "").replace(/^Read\s+/i, "");
  const box = { position: "relative", width: "100%", maxWidth: 280, borderRadius: 10, border: "1px solid " + LINE, margin: "6px 0 4px 0", overflow: "hidden", background: "#0a0a09", animation: "pxFade .35s ease" };
  const liveBadge = live ? (
    <span style={{ position: "absolute", right: 8, top: 8, display: "inline-flex", alignItems: "center", gap: 5, padding: "2px 8px", borderRadius: 999, background: "rgba(0,0,0,.6)", color: PERI, fontSize: 10.5, letterSpacing: 0.6, zIndex: 3 }}>
      <i style={{ width: 6, height: 6, borderRadius: "50%", background: PERI, animation: "svPulse 1s ease-in-out infinite" }} />
    </span>
  ) : null;

  if (!frames.length) {
    return (
      <div style={{ ...box, padding: "12px 14px", cursor: "pointer" }} data-nozoom="1" onClick={() => onOpen && onOpen(host)}>
        <style>{CSS}</style>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <Fav d={host} />
          <span style={{ color: TEXT, fontSize: 13, flex: 1, minWidth: 0 }}>{host}</span>
          {live ? <span style={{ color: PERI, fontSize: 10.5, letterSpacing: 0.6 }}>LIVE</span> : null}
        </div>
        <div style={{ color: MUTED, fontSize: 12, marginTop: 6 }}>{live ? "Opening page..." : hadShot ? "This site did not render a preview" : "Page opened (no preview captured)"}</div>
        {st.url ? <a href={st.url} target="_blank" rel="noreferrer" style={{ color: PERI, fontSize: 12, textDecoration: "none", display: "inline-block", marginTop: 6 }}>{"Open page \u2197"}</a> : null}
      </div>
    );
  }

  const idx = play ? i % frames.length : frames.length - 1;
  return (
    <div style={box} data-nozoom="1">
      <style>{CSS}</style>
      <img alt="" src={frames[idx]} onClick={() => onOpen && onOpen(host)} style={{ display: "block", width: "100%", cursor: "pointer" }} />
      <span style={{ position: "absolute", left: 8, top: 8, display: "inline-flex", alignItems: "center", gap: 6, padding: "2px 8px", borderRadius: 999, background: "rgba(0,0,0,.6)", color: TEXT, fontSize: 11, zIndex: 3, maxWidth: "70%" }}>
        <Fav d={host} /><span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{host}</span>
      </span>
      {liveBadge}
      {live ? <div className="sv-scan" /> : null}
    </div>
  );
}