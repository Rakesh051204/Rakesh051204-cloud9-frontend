import React, { useEffect, useRef, useState } from "react";
import { OrbitLoader } from "./ThinkingPanel";
import StoicFace from "./StoicFace.jsx";
import SearchCanvas from "./SearchCanvas.jsx";
import ShotView from "./ShotView.jsx";
import ZoomImg from "./ZoomImg.jsx"; import StepIcon, { stepMeta } from "./StepIcon.jsx"; import "./VideoSide.jsx"; const QK = {}; const ytId = (u) => { const m = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(String(u || "")); return m ? m[1] : ""; };
const MUTED = "rgba(255,255,255,0.62)";
const TEXT = "rgba(255,255,255,0.85)";
const LINE = "rgba(255,255,255,0.14)";

const CSS = `
@keyframes pxShine { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
@keyframes pxFade { from { opacity: 0; transform: translateY(-3px); } to { opacity: 1; transform: none; } }
@keyframes pxPulse { 0%, 100% { opacity: .35; } 50% { opacity: .9; } }
@keyframes pxLook { 0%, 100% { transform: translate(0,0) rotate(0deg); } 25% { transform: translate(2px,-2px) rotate(10deg); } 50% { transform: translate(0,-3px) rotate(0deg); } 75% { transform: translate(-2px,-1px) rotate(-10deg); } }
@keyframes pxCardIn { from { opacity: 0; transform: translateY(-8px) scale(.98); } to { opacity: 1; transform: none; } }@keyframes pxPing { 0% { transform: scale(.6); opacity: .85; } 100% { transform: scale(2.1); opacity: 0; } }
@keyframes pxSpin { to { transform: rotate(360deg); } }
@keyframes pxSweep { 0% { left: -40%; } 100% { left: 100%; } }
@keyframes pxChip { 0%, 100% { opacity: .25; transform: translateY(0); } 50% { opacity: 1; transform: translateY(-2px); background: rgba(255,255,255,.55); } }
.px-shine {
  background: linear-gradient(100deg, rgba(196,200,208,.7) 0%, rgba(196,200,208,.7) 35%, #ffffff 50%, rgba(196,200,208,.7) 65%, rgba(196,200,208,.7) 100%);
  background-size: 200% 100%;
  -webkit-background-clip: text; background-clip: text;
  -webkit-text-fill-color: transparent; color: transparent;
  animation: pxShine 1.8s linear infinite;
}
.px-skel { height: 12px; border-radius: 6px; background: rgba(255,255,255,0.10); animation: pxPulse 1.2s ease-in-out infinite; }
`;

// keeps the timer alive when the panel is re-mounted mid-answer
const T = { start: 0, secs: null, rev: {}, last: 0 };

const domainOf = (s) => {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
};

function Chevron({ open }) {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={{ transform: open ? "rotate(180deg)" : "none", transition: "transform .18s ease", flexShrink: 0 }}>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function GlobeIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18" />
    </svg>
  );
}

function RadarIcon({ live }) {
  return (
    <span style={{ width: 16, height: 16, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", color: live ? "#ffffff" : MUTED }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
        style={live ? { animation: "pxLook 1.6s ease-in-out infinite" } : undefined}>
        <circle cx="11" cy="11" r="7" />
        <line x1="21" y1="21" x2="16.5" y2="16.5" />
      </svg>
    </span>
  );
}
function ScanBlock() {
  const words = ["Querying search engines", "Scanning results", "Ranking trusted sources", "Opening the best pages"];
  const [i, setI] = useState(0);
  useEffect(() => {
    const tm = setInterval(() => setI((v) => (v + 1) % words.length), 1700);
    return () => clearInterval(tm);
  }, []);
  return (
    <div style={{ padding: "6px 0 4px" }}>
      <div style={{ position: "relative", height: 2, borderRadius: 2, background: "rgba(255,255,255,0.08)", overflow: "hidden", maxWidth: 360 }}>
        <div style={{ position: "absolute", top: 0, bottom: 0, width: "40%", background: "linear-gradient(90deg, transparent, rgba(255,255,255,.85), transparent)", animation: "pxSweep 1.3s ease-in-out infinite" }} />
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 9 }}>
        <div style={{ display: "flex" }}>
          {[0, 1, 2, 3, 4].map((k) => (
            <span key={k} style={{ width: 16, height: 16, borderRadius: "50%", marginLeft: k ? -5 : 0, background: "rgba(255,255,255,0.10)", border: "1.5px solid #0d0d0c", animation: "pxChip 1.6s ease-in-out infinite", animationDelay: (k * 0.18) + "s" }} />
          ))}
        </div>
        <span key={i} className="px-shine" style={{ fontSize: 12 }}>{words[i]}</span>
      </div>
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <circle cx="11" cy="11" r="7" />
      <line x1="21" y1="21" x2="16.5" y2="16.5" />
    </svg>
  );
}

function Favicon({ domain }) {
  const [bad, setBad] = useState(false);
  const box = { width: 14, height: 14, borderRadius: "50%", flexShrink: 0 };
  if (!domain || bad) {
    return (
      <span style={{ ...box, background: "rgba(255,255,255,0.14)", color: TEXT, fontSize: 9, fontWeight: 600,
        display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
        {(domain || "?")[0].toUpperCase()}
      </span>
    );
  }
  return (
    <img src={"https://www.google.com/s2/favicons?domain=" + domain + "&sz=64"} alt=""
      style={{ ...box, objectFit: "cover" }} onError={() => setBad(true)} />
  );
}

function SourceRow({ s, state }) {
  const d = domainOf(s);
  const snip = String(s.snippet || s.content || s.description || "").replace(/\s+/g, " ").trim();
  const reading = state === "read";
  const style = { display: "block", textDecoration: "none", minWidth: 0, maxWidth: 520, margin: "6px 0", padding: "9px 12px",
    borderRadius: 12, background: "rgba(255,255,255,0.04)", border: "1px solid " + (reading ? "rgba(255,255,255,0.32)" : LINE),
    boxShadow: reading ? "0 0 14px rgba(255,255,255,0.06)" : "none", transition: "border-color .25s ease, box-shadow .25s ease",
    animation: "pxCardIn .32s ease both" };
  const clamp = { display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" };
  const inner = (
    <>
      <div style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, color: MUTED, minWidth: 0 }}>
        <Favicon domain={d} />
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, minWidth: 0 }}>{d}</span>
        {reading
          ? <span className="px-shine" style={{ fontSize: 11.5, flexShrink: 0 }}>reading...</span>
          : null}
      </div>
      {ytId(s.url) ? <div style={{ position: "relative", marginTop: 8, width: "100%", maxWidth: 260 }}><img src={"https://i.ytimg.com/vi/" + ytId(s.url) + "/mqdefault.jpg"} alt="" style={{ display: "block", width: "100%", aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 8, border: "1px solid " + LINE }} /><span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 30, height: 30, borderRadius: "50%", background: "rgba(0,0,0,0.6)", color: "#fff", fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>{"\u25B6"}</span></div> : null}<div style={{ color: TEXT, fontSize: 13, lineHeight: 1.35, marginTop: 6, ...clamp }}>{s.title || d || s.url}</div>
      {snip ? <div style={{ color: MUTED, fontSize: 12, lineHeight: 1.4, marginTop: 4, ...clamp }}>{snip}</div> : null}
    </>
  );
  return s.url
    ? <a href={s.url} target="_blank" rel="noreferrer" style={style} onClick={(e) => { const id = ytId(s.url); if (id) { e.preventDefault(); e.stopPropagation(); window.dispatchEvent(new CustomEvent("stoic-video", { detail: { id: id, title: s.title || "", url: s.url } })); } }}>{inner}</a>
    : <div style={style}>{inner}</div>;
}
function normSteps(steps, sources) {
  const raw = Array.isArray(steps) ? steps : [];
  const out = [];
  raw.forEach((s) => {
    const o = typeof s === "string" ? { title: s } : (s || {});
    const title = String(o.title || o.label || o.text || o.name || o.query || "").trim();
    if (!title) return; if (/porn|xxx|xvideo|xnxx|hentai|onlyfans|desitales/i.test(title)) return; if (/^Found \d+ sources:/i.test(title)) { const ps = out[out.length - 1]; if (ps && ps.kind === "search" && Array.isArray(o.sources) && o.sources.length) ps.sources = ps.sources.concat(o.sources); return; }
    const isSearch = /^searching/i.test(title) || !!o.query;
    if (isSearch) {
      const q = String(o.query || title.replace(/^searching( the web)?( for)?:?\s*/i, "").replace(/^(photos?|images?|videos?):\s*/i, "").replace(/\s*\(\d+ searches\)\s*$/i, "")).trim(); QK[q] = /^searching\s+(photos?|images?)\b/i.test(title) ? "image" : /^searching\s+videos?\b/i.test(title) ? "video" : (QK[q] || "");
      const last = out[out.length - 1];
      const own = Array.isArray(o.sources) ? o.sources : [];
      if (last && last.kind === "search") {
        if (q && last.queries.indexOf(q) < 0) last.queries.push(q);
        if (own.length) last.sources = last.sources.concat(own);
      } else {
        out.push({ kind: "search", title: "Searching the web", queries: q ? [q] : [], sources: own.slice() });
      }
    } else {
      const _film = !!(o.pill || o.cmd) || /video request|the story|the script|scene \d|narration|camera moves|scenes together|storyboard/i.test(title); const _sh = (Array.isArray(o.sources) && o.sources[0] && o.sources[0].shot) || ""; out.push({ kind: "plain", film: _film, pill: o.pill || "", detail: o.detail || "", cmd: o.cmd || "", thumb: _film ? _sh : "", title: title, shot: _film ? "" : _sh, more: (Array.isArray(o.sources) && o.sources[0] && o.sources[0].more) || [], url: (Array.isArray(o.sources) && o.sources[0] && o.sources[0].url) || "", text: (Array.isArray(o.sources) && o.sources[0] && o.sources[0].snippet) || "" });
    }
  });
  const pool = Array.isArray(sources) ? sources : [];
  if (pool.length) {
    const first = out.find((x) => x.kind === "search");
    if (first) { if (!first.sources.length) first.sources = pool; }
    else out.unshift({ kind: "search", title: "Searching the web", queries: [], sources: pool });
  }
  return out;
}

function Typed({ text, live }) {
  const [n, setN] = useState(live ? 0 : text.length);
  useEffect(() => {
    if (!live || n >= text.length) return undefined;
    const t = setTimeout(() => setN(n + 1), 28);
    return () => clearTimeout(t);
  }, [n, live, text]);
  return <span>{text.slice(0, live ? n : text.length)}</span>;
}
// reveals sources one by one while live
function useReveal(total, live, idx) {
  const [n, setN] = useState(live ? Math.min(T.rev[idx] || 0, total) : total);
  useEffect(() => {
    if (!live) { setN(total); return undefined; }
    if (n >= total) return undefined;
    const t = setTimeout(() => setN((v) => { const nv = Math.min(v + 1, total); T.rev[idx] = nv; return nv; }), 1000);
    return () => clearTimeout(t);
  }, [total, live, n]);
  return live ? Math.min(n, total) : total;
}

function ClapIcon({ live }) {
  return (
    <span style={{ width: 16, height: 16, flexShrink: 0, display: "inline-flex", alignItems: "center", justifyContent: "center", color: live ? "#ffffff" : MUTED }}>
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={live ? { animation: "pxPulse 1.2s ease-in-out infinite" } : undefined}>
        <rect x="3" y="9" width="18" height="11" rx="2" />
        <path d="M3 9l18-5" />
        <path d="M8 7.5v3M13 6v3M18 4.8v3" />
      </svg>
    </span>
  );
}

function FilmStep({ st }) {
  const [big, setBig] = useState(false);
  if (!st.detail && !st.cmd && !st.thumb) return null;
  return (
    <div style={{ paddingLeft: 22, marginTop: 2, animation: "pxFade .2s ease" }}>
      {st.detail ? <div style={{ color: MUTED, fontSize: 12, lineHeight: 1.45, whiteSpace: "pre-line", maxWidth: 520 }}>{st.detail}</div> : null}
      {st.thumb ? <img alt="" src={st.thumb} onClick={() => setBig(!big)} style={{ display: "block", marginTop: 6, width: big ? "100%" : 176, maxWidth: 440, aspectRatio: "16 / 9", objectFit: "cover", borderRadius: 8, border: "1px solid " + LINE, cursor: "pointer", animation: "pxCardIn .3s ease both" }} /> : null}
      {st.cmd ? <div style={{ marginTop: 6, maxWidth: 520, padding: "8px 10px", borderRadius: 8, background: "rgba(255,255,255,0.05)", border: "1px solid " + LINE, fontFamily: "ui-monospace, Menlo, Consolas, monospace", fontSize: 11.5, color: TEXT, overflowX: "auto", whiteSpace: "pre" }}><span style={{ color: MUTED }}>$ </span>{st.cmd}</div> : null}
    </div>
  );
}

function Step({ st, idx, active, live, isOpen, onToggle, onShotOpen }) {
  const srcs = st.sources || [];
  const revealed = useReveal(srcs.length, live, idx);
  const [all, setAll] = useState(false);
  const canOpen = st.kind === "search";
  const visible = srcs.slice(0, (all || live) ? Math.min(revealed, srcs.length) : Math.min(revealed, 3));
  const waiting = live && canOpen && srcs.length === 0;

  return (
    <div style={{ position: "relative", padding: "4px 0" }}>
      {active ? (
        <span style={{ position: "absolute", left: -23, top: 5, background: "#0d0d0c", borderRadius: "50%" }}>
          <StoicFace size={16} mood={st.kind === "search" ? "search" : "think"} />
        </span>
      ) : (
        <span style={{ position: "absolute", left: -20, top: 12, width: 7, height: 7, borderRadius: "50%",
          background: "#0d0d0c", border: "1px solid " + MUTED }} />
      )}
      <button onClick={(e) => { e.stopPropagation(); if (canOpen) onToggle(); }}
        style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "none", border: "none",
          color: TEXT, cursor: canOpen ? "pointer" : "default", padding: "2px 0", fontSize: 13 }}>
        {(canOpen || st.film || stepMeta(st.title).label !== "Search") && <StepIcon text={st.kind === "search" ? (st.queries || []).join(" ") : st.title} kind={(st.film && /video request|the story|the script|scene \d|narration|camera moves|scenes together|storyboard/i.test(st.title)) ? "video" : ((st.kind === "search" && st.queries && st.queries[0] ? QK[st.queries[0]] : "") || undefined)} size={15} live={!!(active && live)} color={active && live ? "#ffffff" : MUTED} />}
        <span className={active ? "px-shine" : undefined}>{st.title}</span>{(function () { const m = stepMeta(st.kind === "search" ? (st.queries || []).join(" ") : st.title, (st.film && !/photo|image/i.test(st.title)) ? "video" : ((st.kind === "search" && st.queries && st.queries[0] ? QK[st.queries[0]] : "") || undefined)); return m.label !== "Search" ? <span style={{ padding: "0 7px", borderRadius: 999, border: "1px solid rgba(255,255,255,.14)", color: MUTED, fontSize: 10.5 }}>{m.label}</span> : null; })()}{st.film && st.pill ? <span style={{ marginLeft: 2, padding: "1px 8px", borderRadius: 999, border: "1px solid rgba(255,255,255,.18)", background: "rgba(255,255,255,.06)", color: MUTED, fontSize: 11 }}>{st.pill}</span> : null}{canOpen && srcs.length > 0 ? <span style={{ color: MUTED, fontSize: 11.5 }}>{" \u00b7 " + (live ? revealed + " of " + srcs.length : srcs.length) + " sources"}</span> : null}
        {canOpen && <Chevron open={isOpen} />}
      </button>
      {st.film ? <FilmStep st={st} /> : null}
      {(st.shot || (st.kind === "plain" && String(st.title || "").indexOf("Read ") === 0)) ? <ShotView st={st} live={live && active} onOpen={onShotOpen} /> : null}
      {canOpen && isOpen && (
        <div style={{ paddingLeft: 22, marginTop: 4, animation: "pxFade .18s ease" }}>
          {st.queries.map((q, k) => (
            <div key={k} style={{ display: "flex", width: "fit-content", maxWidth: "100%", alignItems: "center", gap: 8, color: TEXT, fontSize: 12.5, padding: "4px 11px", margin: "3px 0", borderRadius: 999, border: "1px solid rgba(255,255,255,.18)", background: "rgba(255,255,255,.05)" }}>
              <StepIcon text={q} kind={QK[q] || undefined} size={13} live={live && active} color={TEXT} /><Typed text={q} live={live && active} />
            </div>
          ))}
          {waiting && (
            <div style={{ display: "grid", gap: 8, padding: "6px 0" }}>
              <ScanBlock />
              
              
            </div>
          )}
          {visible.map((s, j) => <SourceRow key={j} s={s} state={live && j === revealed - 1 && revealed < srcs.length ? "read" : "done"} />)}
          {!live && srcs.length > 3 && revealed >= 3 && (
            <button onClick={() => setAll(!all)}
              style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 12.5, padding: "3px 0" }}>
              {all ? "Show less" : "+" + (srcs.length - 3) + " more"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function imgOf(im) { return (im && (im.url || im.src || im.image || im.thumbnail || im.imageUrl)) || ""; }

function ImageCard({ im, k }) {
  const [bad, setBad] = useState(false);
  const src = imgOf(im);
  const link = im.sourceUrl || im.link || im.pageUrl || src;
  let host = "";
  try { host = new URL(im.sourceUrl || im.link || "").hostname.replace(/^www\./, ""); } catch (e) { host = im.domain || ""; }
  const title = im.sourceTitle || im.title || im.alt || host || "Image";
  if (bad) return null;
  return (
    <a href={link || undefined} target="_blank" rel="noreferrer"
      style={{ flex: 1, minWidth: 0, height: 132, position: "relative", overflow: "hidden", borderRadius: 12,
        border: "1px solid " + LINE, background: "rgba(255,255,255,0.04)", display: "block", textDecoration: "none",
        animation: "pxFade .25s ease both", animationDelay: (k * 0.12) + "s" }}>
      <img src={src} alt="" onError={() => setBad(true)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "22px 9px 8px",
        background: "linear-gradient(to top, rgba(0,0,0,.82), rgba(0,0,0,0))", display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ flex: 1, color: "#fff", fontSize: 12, lineHeight: 1.3, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</span>
        <span style={{ color: "rgba(255,255,255,.7)", fontSize: 12 }}>{"\u2197"}</span>
      </div>
    </a>
  );
}

function SourceCards({ sources, images, live, onMore }) {
  const imgs = (Array.isArray(images) ? images : []).filter((im, i, a) => { const s = imgOf(im); return s && a.findIndex((x) => imgOf(x) === s) === i; });
  const seen = {};
  const uniq = (Array.isArray(sources) ? sources : []).filter((s) => {
    const d = domainOf(s) || s.url || "";
    if (!d || seen[d]) return false;
    seen[d] = 1;
    return true;
  });
  const [fallback, setFallback] = useState(false);
  useEffect(() => {
    setFallback(false);
    if (!imgs.length && uniq.length) {
      const t = setTimeout(() => setFallback(true), 1000);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [imgs.length, uniq.length]);

  if (!imgs.length && !uniq.length && !live) return null;
  const rest = uniq.length > 3 ? uniq.length - 3 : 0;
  const box = { flex: 1, minWidth: 0, borderRadius: 12, border: "1px solid " + LINE, background: "rgba(255,255,255,0.03)" };
  let body;
  if (imgs.length) {
    body = imgs.slice(0, 3).map((im, k) => <ImageCard key={imgOf(im)} im={im} k={k} />);
  } else if (fallback && uniq.length) {
    body = uniq.slice(0, 3).map((s, k) => {
      const d = domainOf(s);
      return (
        <a key={k} href={s.url || undefined} target="_blank" rel="noreferrer"
          style={{ ...box, minHeight: 104, display: "flex", flexDirection: "column", justifyContent: "space-between",
            padding: 10, textDecoration: "none", animation: "pxFade .25s ease both", animationDelay: (k * 0.12) + "s" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, color: MUTED, fontSize: 11.5, minWidth: 0 }}>
            <Favicon domain={d} />
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{d}</span>
          </div>
          <div style={{ color: TEXT, fontSize: 12.5, lineHeight: 1.35, margin: "8px 0", display: "-webkit-box",
            WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{s.title || d}</div>
          <div style={{ color: MUTED, fontSize: 12, alignSelf: "flex-end" }}>{"\u2197"}</div>
        </a>
      );
    });
  } else {
    body = [0, 1, 2].map((k) => <div key={k} className="px-skel" style={{ ...box, height: 132, animationDelay: (k * 0.15) + "s" }} />);
  }
  return (
    <div style={{ marginTop: 8, maxWidth: 560 }}>
      <div style={{ display: "flex", gap: 8 }}>{body}</div>
      {rest > 0 && (
        <button onClick={onMore}
          style={{ background: "none", border: "none", color: MUTED, cursor: "pointer", fontSize: 12.5, padding: "6px 0 0" }}>
          {"+" + rest + " more"}
        </button>
      )}
    </div>
  );
}
export default function PerplexityThinking({ steps, sources, images, streaming }) {
  const [open, setOpen] = useState(false); const [manual, setManual] = useState(null);
  const [openStep, setOpenStep] = useState({});
  useEffect(() => { if (!streaming) return undefined; document.documentElement.setAttribute("data-stoic-live", "1"); return () => document.documentElement.setAttribute("data-stoic-live", "0"); }, [streaming]);
  const [canvas, setCanvas] = useState(false);
  const [canvasPin, setCanvasPin] = useState(null);
  useEffect(() => {
    if (!canvas) return;
    window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: true }));
    return () => window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: false }));
  }, [canvas]);
  const [hideAll, setHideAll] = useState(true);
  const [elapsed, setElapsed] = useState(null);
  const seen = useRef(!!streaming);
  const prev = useRef(!!streaming);

  useEffect(() => {
    if (!streaming) return undefined;
    seen.current = true;
    if (!T.start || T.secs != null || Date.now() - (T.last || 0) > 5000) { T.start = Date.now(); T.secs = null; T.rev = {}; }
    const tick = () => { T.last = Date.now(); setElapsed(Math.max(0, Math.round((Date.now() - T.start) / 1000))); };
    tick();
    const t = setInterval(tick, 500);
    return () => clearInterval(t);
  }, [streaming]);

  useEffect(() => {
    if (prev.current && !streaming) {
      if (T.start && T.secs == null) T.secs = Math.max(1, Math.round((Date.now() - T.start) / 1000));
      setElapsed(T.secs);
      setOpen(false); setManual(null);
    }
    
    prev.current = !!streaming;
  }, [streaming]);

  const fullList = normSteps(steps, sources);
  const [vis, setVis] = useState(1);
  useEffect(() => {
    if (!streaming) return undefined;
    if (vis >= fullList.length) return undefined;
    const _job = fullList.some((x) => /career pages|job boards|openings read|Looking for:/i.test(String((x && (x.title || x.text)) || ""))); const tm = setTimeout(() => setVis((v) => v + 1), _job ? 120 : 1300);
    return () => clearTimeout(tm);
  }, [streaming, vis, fullList.length]);
  const list = streaming ? fullList.slice(0, Math.max(1, Math.min(vis, fullList.length))) : fullList; const shown = !hideAll;
  const hasWeb = fullList.some((x) => x.kind === "search") || (Array.isArray(sources) && sources.length > 0); if (!hasWeb && !fullList.length) return null;

  let lastSearch = -1;
  list.forEach((x, i) => { if (x.kind === "search") lastSearch = i; });

  const searchIdx = list.findIndex((x) => x.kind === "search");
  const cardSources = searchIdx >= 0 ? (list[searchIdx].sources || []) : [];
  const openSearch = () => { setOpen(true); setManual(true); if (searchIdx >= 0) setOpenStep({ ...openStep, [searchIdx]: true }); };
  const label = streaming
    ? (function () { const c = list[list.length - 1]; const t = !c ? "Working" : c.kind === "search" ? ((c.queries && c.queries[c.queries.length - 1]) ? "Searching: " + c.queries[c.queries.length - 1] : "Searching the web") : String(c.title || "Working"); return t + (elapsed != null ? " \u00b7 " + elapsed + "s" : ""); })()
    : "Finished" + (elapsed != null && seen.current ? " " + elapsed + "s" : "");

  return (
    <div data-stoic-thinking="1" style={{ margin: "2px 0 12px", fontSize: 13, animation: "pxFade .4s ease both" }}>
      <style>{CSS}</style>
      <button onClick={() => { if (list.length) setHideAll(!hideAll); else setManual(!shown); }}
        style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "none", border: "none",
          color: MUTED, cursor: "pointer", padding: "2px 0", fontSize: 13 }}>
        <StoicFace size={22} mood={!streaming ? "smile" : (list.length && list[list.length - 1].kind === "search") ? "search" : /writ|answer|reason/i.test(String((list[list.length - 1] || {}).title || "")) ? "talk" : "think"} />
        <span key={streaming ? String(label).split(" \u00b7 ")[0] : "done"} style={{ animation: "pxFade .35s ease both" }}><span className={streaming ? "px-shine" : undefined}>{label}</span></span>
        {list.length > 0 && <span role="button" title={hideAll ? "Show steps" : "Hide steps"} onClick={(e) => { e.stopPropagation(); setHideAll(!hideAll); }} style={{ display: "inline-flex", padding: "4px 6px", cursor: "pointer" }}><Chevron open={!hideAll} /></span>}
        
      </button>

      

      {false && streaming && hideAll && list.length > 0 && (<div style={{ marginLeft: 30, marginTop: 2, color: MUTED, fontSize: 12.5, animation: "pxFade .25s ease" }}>{(function () { const c = list[list.length - 1]; return c.kind === "search" ? (c.queries[c.queries.length - 1] ? "Searching: " + c.queries[c.queries.length - 1] : "Searching the web") : c.title; })()}</div>)}
      {canvas && <SearchCanvas list={fullList} streaming={!!streaming} elapsed={elapsed} pin={canvasPin} onClose={() => { setCanvas(false); setCanvasPin(null); }} />}

      {shown && list.length > 0 && (
        <div style={{ marginTop: 6, marginLeft: 4, paddingLeft: 16, borderLeft: "1px solid " + LINE, animation: "pxFade .18s ease" }}>
          {list.map((st, i) => {
            const active = !!streaming && i === list.length - 1;
            const isOpen = openStep[i] !== undefined ? openStep[i] : (list[i].kind === "search");
            return (
              <Step key={i} idx={i} st={st} active={active} live={!!streaming} isOpen={isOpen} onShotOpen={(d) => { setCanvasPin(String(d || "").toLowerCase()); setCanvas(true); }}
                onToggle={() => setOpenStep((p) => ({ ...p, [i]: !(p[i] !== undefined ? p[i] : isOpen) }))} />
            );
          })}
        </div>
      )}
      </div>
  );
}