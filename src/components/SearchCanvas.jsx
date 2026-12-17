import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import StoicFace from "./StoicFace.jsx";
import ZoomImg from "./ZoomImg.jsx";
import { useGoodFrames } from "./ShotView.jsx";

const BLOCK = /porn|xxx|xvideo|xnxx|hentai|onlyfans|desitales/i;
const MUTED = "rgba(255,255,255,0.5)";
const TEXT = "rgba(255,255,255,0.88)";
const LINE = "rgba(255,255,255,0.12)";
const PERI = "#7C83DB";

const CSS = `
@keyframes scIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes scSlide{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
@keyframes scShine{0%{background-position:200% 0}100%{background-position:-200% 0}}
@keyframes scBar{0%{transform:translateX(-100%)}100%{transform:translateX(250%)}}
@keyframes scPulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes scScan{0%{top:0}100%{top:100%}}
.sc-shine{background:linear-gradient(100deg,rgba(196,200,208,.4) 0%,rgba(196,200,208,.4) 35%,#fff 50%,rgba(196,200,208,.4) 65%,rgba(196,200,208,.4) 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:scShine 1.8s linear infinite}
.sc-panel{height:100%;width:100%;background:#0d0d0c;display:flex;flex-direction:column;animation:scSlide .22s ease}
.sc-body{flex:1;overflow-y:auto;padding:12px 14px 20px}
.sc-tabs{display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin}
.sc-tab{flex:0 0 auto;max-width:170px;display:flex;align-items:center;gap:6px;padding:6px 10px;border:1px solid rgba(255,255,255,.12);border-bottom:none;border-radius:10px 10px 0 0;background:rgba(255,255,255,.03);color:rgba(255,255,255,.5);font-size:12px;cursor:pointer}
.sc-tab.on{background:#151514;color:rgba(255,255,255,.9);border-color:rgba(255,255,255,.22)}
.sc-view{border:1px solid rgba(255,255,255,.22);border-radius:0 10px 10px 10px;background:#0a0a09;overflow:hidden}
.sc-scan{position:absolute;left:0;right:0;height:2px;background:#7C83DB;box-shadow:0 0 12px #7C83DB;animation:scScan 1.5s linear infinite;z-index:2;pointer-events:none}
.sc-chip{display:inline-flex;align-items:center;max-width:100%;padding:5px 10px;border:1px solid rgba(255,255,255,.14);border-radius:999px;background:rgba(255,255,255,.04);color:rgba(255,255,255,.8);font-size:12px;text-decoration:none;transition:background .15s,border-color .15s;animation:scIn .25s ease both}.sc-chip:hover{background:rgba(124,131,219,.18);border-color:#7C83DB}.sc-src{display:block;padding:9px 11px;margin-bottom:8px;border:1px solid rgba(255,255,255,.1);border-radius:12px;text-decoration:none;background:rgba(255,255,255,.025);transition:border-color .15s,background .15s;animation:scIn .3s ease both}.sc-src:hover{border-color:#7C83DB;background:rgba(124,131,219,.08)}.sc-bar{position:relative;height:3px;border-radius:2px;background:rgba(255,255,255,.08);overflow:hidden;margin-top:8px}
.sc-bar i{position:absolute;top:0;bottom:0;width:40%;background:#7C83DB;animation:scBar 1.2s ease-in-out infinite}
.sc-row{display:flex;align-items:center;gap:8px;padding:6px 8px;border:1px solid rgba(255,255,255,.1);border-radius:10px;text-decoration:none;margin-bottom:6px;animation:scIn .25s ease both}
`;

function domainOf(s) {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
}
function cleanSnip(t) {
  let s = String(t || "");
  const i = s.indexOf("Markdown Content:");
  if (i >= 0) s = s.slice(i + 17);
  s = s.replace(/^\s*Title:.*?URL Source:\s*\S+/i, "");
  s = s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[Skip to[^\]]*\]/gi, "").replace(/https?:\/\/\S+/g, "").replace(/[#*_>|]/g, " ").replace(/\s+/g, " ").trim();
  return s.slice(0, 260);
}
const clamp = (n) => ({ display: "-webkit-box", WebkitLineClamp: n, WebkitBoxOrient: "vertical", overflow: "hidden" });
const ell = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

function Fav({ d, size }) {
  return <img alt="" width={size} height={size} style={{ borderRadius: "50%", flexShrink: 0 }} src={"https://www.google.com/s2/favicons?domain=" + d + "&sz=64"} onError={(e) => { e.currentTarget.style.display = "none"; }} />;
}

function collect(steps) {
  const map = {};
  const items = [];
  const queries = [];
  const get = (d) => {
    d = String(d || "").toLowerCase().replace(/^www\./, "");
    if (!d || BLOCK.test(d)) return null;
    if (!map[d]) { map[d] = { d: d, title: "", url: "", snippet: "", frames: [], read: false }; items.push(map[d]); }
    return map[d];
  };
  steps.forEach((st) => {
    if (st.kind === "search") {
      (st.queries || []).forEach((q) => { if (q && queries.indexOf(q) < 0) queries.push(q); });
      (st.sources || []).forEach((s) => {
        if (BLOCK.test((s.title || "") + " " + (s.url || ""))) return;
        const it = get(domainOf(s));
        if (!it) return;
        if (s.title && !it.title) it.title = s.title;
        if (s.url && !it.url) it.url = s.url;
        if (s.snippet && !it.snippet) it.snippet = cleanSnip(s.snippet);
        if (s.shot && !it.frames.length) it.frames = [s.shot].concat(s.more || []);
      });
    } else if (String(st.title || "").indexOf("Read ") === 0) {
      const it = get(String(st.title).replace(/^Read\s+/i, "").trim());
      if (!it) return;
      it.read = true;
      const fr = [st.shot].concat(Array.isArray(st.more) ? st.more : []).filter(Boolean);
      if (fr.length) it.frames = fr;
      if (st.url && !it.url) it.url = st.url;
      if (st.text) it.snippet = cleanSnip(st.text);
    }
  });
  return { items: items, queries: queries };
}

export default function SearchCanvas({ list, streaming, elapsed, onClose, pin: pinProp }) {
  const steps = Array.isArray(list) ? list : [];
  const { items, queries } = collect(steps);
  const tabs = items.filter((x) => x.read);
  const others = items.filter((x) => !x.read);
  const live = !!streaming;

  const [pin, setPin] = useState(pinProp || null);
  const [fi, setFi] = useState(0);
  const body = useRef(null);
  const tabsRef = useRef(null);

  const pinned = pin ? tabs.find((x) => x.d === pin) : null;
  const latest = tabs.length ? tabs[tabs.length - 1] : null;
  const cur = pinned || latest;
  const following = !pinned;
  const frames = useGoodFrames(cur ? cur.frames : []);
  const playing = live && following && frames.length > 1;
  const idx = playing ? fi % frames.length : Math.max(0, frames.length - 1);

  const lastTitle = steps.length ? String(steps[steps.length - 1].title || "") : "";
  const answering = /writ|answer|pick|reason/i.test(lastTitle);
  const searching = live && !answering;
  const acts = steps.filter((st) => !(st.kind !== "search" && String(st.title || "").indexOf("Read ") === 0));
  const total = items.length;

  useEffect(() => { document.body.classList.add("bd-open"); return () => document.body.classList.remove("bd-open"); }, []);
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape" && onClose) onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  useEffect(() => { setFi(0); }, [cur ? cur.d : ""]);
  useEffect(() => {
    if (!playing) return undefined;
    const t = setInterval(() => setFi((v) => v + 1), 800);
    return () => clearInterval(t);
  }, [playing]);
  useEffect(() => { const el = tabsRef.current; if (el && live && !pinned) el.scrollLeft = el.scrollWidth; }, [tabs.length, live, pin]);
  const userScrolled = useRef(false);
  useEffect(() => {
    const el = body.current;
    if (!el) return undefined;
    const stop = () => { userScrolled.current = true; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((nm) => el.addEventListener(nm, stop, { passive: true }));
    return () => ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach((nm) => el.removeEventListener(nm, stop));
  }, []);
  useEffect(() => { if (live) userScrolled.current = false; }, [live]);
  useEffect(() => {
    const el = body.current;
    if (!el || !live || userScrolled.current) return undefined;
    const t = setTimeout(() => { try { el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); } catch (e) {} }, 250);
    return () => clearTimeout(t);
  }, [items.length, acts.length, queries.length, tabs.length, live]);

  const addr = cur ? (cur.url || cur.d) : (queries.length ? "Searching: " + queries[queries.length - 1] : "Starting search");

  const node = (
    <div className="sc-panel" role="dialog" aria-label="Live research">
      <style>{CSS}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "12px 14px", borderBottom: "1px solid " + LINE }}>
        <StoicFace size={30} mood={searching ? "search" : live ? "think" : "smile"} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: TEXT, fontSize: 14, fontWeight: 600 }}>{live ? "Stoic is researching" : "Research finished"}</div>
          <div style={{ color: MUTED, fontSize: 12 }}>{(elapsed != null ? elapsed + "s \u00b7 " : "") + total + " sources \u00b7 " + tabs.length + " pages opened"}</div>
        </div>
        <button onClick={onClose} aria-label="Close" style={{ background: "none", border: "1px solid " + LINE, color: TEXT, borderRadius: 8, width: 30, height: 30, cursor: "pointer", fontSize: 16, lineHeight: 1 }}>{"\u00d7"}</button>
      </div>

      <div className="sc-body" ref={body}>
        {tabs.length > 0 ? (
          <div className="sc-tabs" ref={tabsRef}>
            {tabs.map((it) => (
              <button key={it.d} className={"sc-tab" + (cur && cur.d === it.d ? " on" : "")} onClick={() => setPin(it.d)}>
                <Fav d={it.d} size={13} />
                <span style={ell}>{it.d}</span>
                {live && following && it === latest ? <i style={{ width: 6, height: 6, borderRadius: "50%", background: PERI, flexShrink: 0, animation: "scPulse 1s ease-in-out infinite" }} /> : null}
              </button>
            ))}
          </div>
        ) : null}

        <div className="sc-view" style={tabs.length ? undefined : { borderRadius: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 10px", borderBottom: "1px solid " + LINE, background: "rgba(255,255,255,.03)" }}>
            <span style={{ color: MUTED, fontSize: 12 }}>{"\u{1F512}"}</span>
            <span style={{ flex: 1, minWidth: 0, color: MUTED, fontSize: 12, ...ell }}>{addr}</span>
            {live && following && cur ? (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 5, color: PERI, fontSize: 10.5, letterSpacing: 0.6 }}>
                <i style={{ width: 6, height: 6, borderRadius: "50%", background: PERI, animation: "scPulse 1s ease-in-out infinite" }} />LIVE
              </span>
            ) : null}
            {pinned && live ? <button onClick={() => setPin(null)} style={{ background: "none", border: "none", color: PERI, cursor: "pointer", fontSize: 11.5, padding: 0 }}>Follow live</button> : null}
          </div>
          <div style={{ position: "relative", aspectRatio: "16 / 10", background: "#080807" }}>
            {cur && frames.length ? (
              <ZoomImg alt="" src={frames[idx]} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
            ) : cur ? (
              <div style={{ position: "absolute", inset: 0, padding: "16px 18px", overflow: "hidden" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8, color: MUTED, fontSize: 12.5 }}><Fav d={cur.d} size={16} /><span>{cur.d}</span></div>
                <div style={{ color: TEXT, fontSize: 16, fontWeight: 600, lineHeight: 1.3, marginTop: 10, ...clamp(2) }}>{cur.title || cur.d}</div>
                <div style={{ color: MUTED, fontSize: 12.5, lineHeight: 1.5, marginTop: 8, ...clamp(5) }}>{cur.snippet}</div>
                <div style={{ color: MUTED, fontSize: 11.5, marginTop: 10 }}>{live ? "Opening page..." : "No preview captured for this page"}</div>
              </div>
            ) : (
              <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", color: MUTED, fontSize: 13 }}>
                <span className={live ? "sc-shine" : undefined}>{live ? "Opening pages..." : "No pages were opened"}</span>
              </div>
            )}
            {live && following && cur ? <div className="sc-scan" /> : null}
          </div>
        </div>

        {cur && cur.snippet ? (
          <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
            <span style={{ width: 3, borderRadius: 2, background: PERI, flexShrink: 0 }} />
            <div style={{ minWidth: 0 }}>
              <a href={cur.url || ("https://" + cur.d)} target="_blank" rel="noreferrer" style={{ color: PERI, fontSize: 11.5, textDecoration: "none" }}>{"Taking from " + cur.d + " \u2197"}</a>
              <div style={{ color: TEXT, fontSize: 12.5, lineHeight: 1.45, marginTop: 2, ...clamp(4) }}>{cur.snippet}</div>
            </div>
          </div>
        ) : null}

        <div style={{ marginTop: 16 }}>
          <div style={{ color: TEXT, fontSize: 12.5, fontWeight: 600, marginBottom: 4 }}>Activity</div>
          {acts.map((st, i) => {
            const active = live && i === acts.length - 1;
            const nq = st.kind === "search" && (st.queries || []).length ? " \u00b7 " + st.queries.length + (st.queries.length === 1 ? " search" : " searches") : "";
            return (
              <div key={i} style={{ display: "flex", gap: 8, alignItems: "center", padding: "4px 0" }}>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: active ? PERI : "rgba(255,255,255,.3)", flexShrink: 0 }} />
                <span className={active ? "sc-shine" : undefined} style={{ color: active ? undefined : MUTED, fontSize: 12.5 }}>{st.title + nq}</span>
              </div>
            );
          })}
          {false && queries.map((q, k) => (
            <div key={k} style={{ display: "flex", gap: 8, alignItems: "center", color: MUTED, fontSize: 12, padding: "2px 0 2px 14px" }}>
              <span style={{ color: PERI }}>{"\u2315"}</span><span>{q}</span>
            </div>
          ))}
        </div>

        {queries.length > 0 ? (
          <div style={{ marginTop: 16 }}>
            <div style={{ color: TEXT, fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Relevant searches</div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {queries.map((q, k) => (
                <a key={"q" + k} className="sc-chip" href={"https://www.google.com/search?q=" + encodeURIComponent(q)} target="_blank" rel="noreferrer" title="Open this search" style={{ animationDelay: (k * 0.05) + "s" }}><span style={ell}>{"\u2315 " + q}</span></a>
              ))}
            </div>
          </div>
        ) : null}
        {items.length > 0 ? (
          <div style={{ marginTop: 16 }}>
            <div style={{ color: TEXT, fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>{"Sources (" + items.length + ")"}</div>
            {items.map((it, i) => (
              <a key={it.d} className="sc-src" href={it.url || ("https://" + it.d)} target="_blank" rel="noreferrer" style={{ animationDelay: (Math.min(i, 8) * 0.05) + "s" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Fav d={it.d} size={15} />
                  <span style={{ color: MUTED, fontSize: 11.5, flex: 1, minWidth: 0, ...ell }}>{it.d}</span>
                  <span style={{ fontSize: 10.5, padding: "1px 8px", borderRadius: 999, border: "1px solid rgba(255,255,255,.14)", color: it.read ? PERI : MUTED, flexShrink: 0 }}>{it.read ? "Opened and read" : "Found"}</span>
                </div>
                <div style={{ color: TEXT, fontSize: 13, lineHeight: 1.35, marginTop: 6, ...clamp(2) }}>{it.title || it.d}</div>
                {it.snippet ? <div style={{ color: MUTED, fontSize: 12, lineHeight: 1.45, marginTop: 4, ...clamp(3) }}>{it.snippet}</div> : null}
                <div style={{ color: PERI, fontSize: 11, marginTop: 6 }}>{"Open page \u2197"}</div>
              </a>
            ))}
          </div>
        ) : null}
        {false && others.length > 0 ? (
          <div style={{ marginTop: 16 }}>
            <div style={{ color: TEXT, fontSize: 12.5, fontWeight: 600, marginBottom: 6 }}>Also found</div>
            {others.slice(0, 14).map((it, i) => (
              <a key={it.d} className="sc-row" href={it.url || undefined} target="_blank" rel="noreferrer" style={{ animationDelay: (i * 0.04) + "s" }}>
                <Fav d={it.d} size={14} />
                <span style={{ color: TEXT, fontSize: 12.5, flex: 1, minWidth: 0, ...ell }}>{it.title || it.d}</span>
                <span style={{ color: MUTED, fontSize: 11.5, flexShrink: 0 }}>{it.d}</span>
              </a>
            ))}
          </div>
        ) : null}
      </div>

      <div style={{ padding: "10px 16px 14px", borderTop: "1px solid " + LINE }}>
        <div style={{ color: TEXT, fontSize: 12.5 }}>
          {live ? (answering ? "Taking the answer from " + total + " sources" : "Searching and reading live") : "Answer ready \u00b7 " + total + " sources"}
        </div>
        {live ? <div className="sc-bar"><i /></div> : null}
      </div>
    </div>
  );
  return createPortal(<div className="bd-dock">{node}</div>, document.body);
}