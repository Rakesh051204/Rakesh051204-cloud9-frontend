import React, { useEffect, useState } from "react";

const BLOCK = /porn|xxx|xvideo|xnxx|hentai|onlyfans|desitales/i;
const MUTED = "rgba(255,255,255,0.5)";
const TEXT = "rgba(255,255,255,0.88)";
const LINE = "rgba(255,255,255,0.14)";
const PERI = "#7C83DB";
const MON = { key: -1, n: 0, m: 0 };

const CSS = `
@keyframes mnFade{from{opacity:0}to{opacity:1}}
@keyframes mnScan{0%{top:0}100%{top:100%}}
@keyframes mnPop{from{opacity:0;transform:translateY(5px) scale(.96)}to{opacity:1;transform:none}}
@keyframes mnPulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes mnShine{0%{background-position:200% 0}100%{background-position:-200% 0}}
.mn-shine{background:linear-gradient(100deg,rgba(196,200,208,.4) 0%,rgba(196,200,208,.4) 35%,#fff 50%,rgba(196,200,208,.4) 65%,rgba(196,200,208,.4) 100%);background-size:200% 100%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;color:transparent;animation:mnShine 1.8s linear infinite}
.mn-scan{position:absolute;left:0;right:0;height:2px;background:#7C83DB;box-shadow:0 0 12px #7C83DB;animation:mnScan 1.5s linear infinite;z-index:2}
.mn-fade{animation:mnFade .4s ease both}
.mn-bar{height:9px;border-radius:5px;background:rgba(255,255,255,.09);animation:mnPulse 1.2s ease-in-out infinite}
.mn-pill{display:inline-flex;align-items:center;gap:6px;padding:4px 10px 4px 7px;border:1px solid rgba(255,255,255,.14);border-radius:999px;background:rgba(255,255,255,.03);color:rgba(255,255,255,.85);font-size:12px;cursor:pointer;animation:mnPop .28s ease both}
.mn-pill.sel{border-color:#7C83DB;background:rgba(124,131,219,.12)}
.mn-img{width:96px;height:64px;border-radius:9px;overflow:hidden;border:1px solid rgba(255,255,255,.14);display:block;animation:mnPop .3s ease both;background:rgba(255,255,255,.05)}
`;

function domainOf(s) {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
}
function imgOf(im) { return (im && (im.url || im.src || im.image || im.thumbnail || im.imageUrl)) || ""; }
function cleanSnip(t) {
  let s = String(t || "");
  const i = s.indexOf("Markdown Content:");
  if (i >= 0) s = s.slice(i + 17);
  s = s.replace(/^\s*Title:.*?URL Source:\s*\S+/i, "");
  s = s.replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\[Skip to[^\]]*\]/gi, "").replace(/https?:\/\/\S+/g, "").replace(/[#*_>|]/g, " ").replace(/\s+/g, " ").trim();
  return s.slice(0, 240);
}
const clamp = (n) => ({ display: "-webkit-box", WebkitLineClamp: n, WebkitBoxOrient: "vertical", overflow: "hidden" });

function collect(list) {
  const map = {};
  const items = [];
  const queries = [];
  const add = (d, o) => {
    d = String(d || "").toLowerCase().replace(/^www\./, "");
    if (!d || BLOCK.test(d + " " + (o.title || ""))) return;
    let it = map[d];
    if (!it) { it = { d: d, title: "", url: "", shot: "", snippet: "" }; map[d] = it; items.push(it); }
    if (o.title && !it.title) it.title = o.title;
    if (o.url && !it.url) it.url = o.url;
    if (o.shot && !it.shot) it.shot = o.shot;
    if (o.snippet && !it.snippet) it.snippet = o.snippet;
  };
  (Array.isArray(list) ? list : []).forEach((st) => {
    if (st.kind === "search") {
      (st.queries || []).forEach((q) => { if (q && queries.indexOf(q) < 0) queries.push(q); });
      (st.sources || []).forEach((s) => add(domainOf(s), { title: s.title, url: s.url, shot: s.shot, snippet: cleanSnip(s.snippet) }));
    } else if (/^Read\s+/i.test(String(st.title || ""))) {
      add(String(st.title).replace(/^Read\s+/i, "").trim(), { shot: st.shot });
    }
  });
  return { items: items, queries: queries };
}

function Typed({ text, live }) {
  const [n, setN] = useState(live ? 0 : text.length);
  useEffect(() => { setN(live ? 0 : text.length); }, [text, live]);
  useEffect(() => {
    if (!live || n >= text.length) return undefined;
    const t = setTimeout(() => setN((v) => v + 2), 22);
    return () => clearTimeout(t);
  }, [n, live, text]);
  return <span>{text.slice(0, live ? n : text.length)}</span>;
}

function Fav({ d, size }) {
  return <img alt="" width={size} height={size} style={{ borderRadius: "50%", flexShrink: 0 }} src={"https://www.google.com/s2/favicons?domain=" + d + "&sz=64"} onError={(e) => { e.currentTarget.style.display = "none"; }} />;
}

export default function ResearchMonitor({ list, images, streaming, runKey, onOpen }) {
  const { items, queries } = collect(list);
  const seenImg = {};
  const imgs = (Array.isArray(images) ? images : []).filter((im) => {
    const s = imgOf(im);
    if (!s || seenImg[s]) return false;
    seenImg[s] = 1;
    return true;
  }).slice(0, 4);

  if (MON.key !== runKey) { MON.key = runKey; MON.n = 0; MON.m = 0; }
  const [n, setN] = useState(streaming ? Math.min(MON.n, items.length) : items.length);
  const [m, setM] = useState(streaming ? Math.min(MON.m, imgs.length) : imgs.length);
  const [pin, setPin] = useState(-1);
  const live = !!streaming;

  useEffect(() => { setPin(-1); }, [runKey]);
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

  if (!items.length && !live) return null;

  const shownN = live ? Math.min(n, items.length) : items.length;
  const sel = pin >= 0 ? Math.min(pin, Math.max(0, shownN - 1)) : shownN - 1;
  const cur = sel >= 0 ? items[sel] : null;
  const following = pin < 0;
  const typing = live && following && sel === shownN - 1;
  const lastStep = Array.isArray(list) && list.length ? list[list.length - 1] : null;
  let doing = lastStep ? String(lastStep.title || "") : "Working";
  if (lastStep && lastStep.kind === "search" && queries.length) doing = "Searching: " + queries[queries.length - 1];
  if (!live) doing = "Done \u00b7 " + items.length + " sources read";
  const addr = cur ? (cur.url || cur.d) : (queries.length ? "Searching: " + queries[queries.length - 1] : "Starting search");

  return (
    <div style={{ marginTop: 12, maxWidth: 560 }}>
      <style>{CSS}</style>
      <div style={{ border: "1px solid " + LINE, borderRadius: 14, background: "#0d0d0c", padding: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8, padding: "1px 2px 8px" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 5, fontSize: 10.5, letterSpacing: 0.6, color: live ? PERI : MUTED, flexShrink: 0 }}>
            <i style={{ width: 6, height: 6, borderRadius: "50%", background: live ? PERI : "#3fb950", animation: live ? "mnPulse 1s ease-in-out infinite" : "none" }} />
            {live ? "LIVE" : "DONE"}
          </span>
          <div style={{ flex: 1, minWidth: 0, border: "1px solid " + LINE, borderRadius: 999, padding: "3px 10px", color: MUTED, fontSize: 11.5, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{addr}</div>
        </div>

        <div onClick={onOpen} title="Open live view" style={{ position: "relative", aspectRatio: "16 / 9", borderRadius: 8, overflow: "hidden", background: "#080807", border: "1px solid " + LINE, cursor: "pointer" }}>
          {cur && cur.shot ? (
            <img key={cur.d} className="mn-fade" alt="" src={cur.shot} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
          ) : (
            <div key={cur ? cur.d : "wait"} className="mn-fade" style={{ position: "absolute", inset: 0, padding: "14px 16px", display: "flex", flexDirection: "column", gap: 9, overflow: "hidden" }}>
              {cur ? (
                <>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, color: MUTED, fontSize: 12 }}><Fav d={cur.d} size={16} /><span>{cur.d}</span></div>
                  <div style={{ color: TEXT, fontSize: 15, fontWeight: 600, lineHeight: 1.3, ...clamp(2) }}>{cur.title || cur.d}</div>
                  <div className="mn-bar" style={{ width: "92%" }} />
                  <div className="mn-bar" style={{ width: "78%", animationDelay: ".15s" }} />
                  <div className="mn-bar" style={{ width: "86%", animationDelay: ".3s" }} />
                </>
              ) : (
                <>
                  <div className="mn-bar" style={{ width: "40%" }} />
                  <div className="mn-bar" style={{ width: "92%", animationDelay: ".15s" }} />
                  <div className="mn-bar" style={{ width: "70%", animationDelay: ".3s" }} />
                </>
              )}
            </div>
          )}
          {live && following ? <div className="mn-scan" /> : null}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 9 }}>
          <span style={{ width: 3, borderRadius: 2, background: PERI, flexShrink: 0 }} />
          <div style={{ minWidth: 0 }}>
            <div style={{ color: MUTED, fontSize: 11.5 }}>{cur ? "Taking from " + cur.d : "Waiting for a source"}</div>
            <div style={{ color: TEXT, fontSize: 12.5, lineHeight: 1.45, marginTop: 2, ...clamp(3) }}>
              {cur && cur.snippet ? <Typed key={cur.d} text={cur.snippet} live={typing} /> : (cur ? cur.title : "")}
            </div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 9, paddingTop: 8, borderTop: "1px solid " + LINE }}>
          <span className={live ? "mn-shine" : undefined} style={{ flex: 1, minWidth: 0, fontSize: 12.5, color: MUTED, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{doing}</span>
          <button onClick={onOpen} style={{ background: "none", border: "none", color: PERI, cursor: "pointer", fontSize: 12, padding: 0, flexShrink: 0 }}>{"Open live view \u2197"}</button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div style={{ width: 34, height: 8, background: "rgba(255,255,255,.10)" }} />
        <div style={{ width: 110, height: 4, borderRadius: 3, background: "rgba(255,255,255,.14)" }} />
      </div>

      {shownN > 0 ? (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 7, marginTop: 10 }}>
          {items.slice(0, shownN).map((it, i) => {
            const isCur = live && i === shownN - 1;
            return (
              <button key={it.d} className={"mn-pill" + (i === sel ? " sel" : "")} onClick={() => setPin(pin === i ? -1 : i)}>
                <Fav d={it.d} size={14} />
                <span>{it.d}</span>
                {isCur ? <i style={{ width: 6, height: 6, borderRadius: "50%", background: PERI, animation: "mnPulse 1s ease-in-out infinite" }} /> : <span style={{ color: "#3fb950", fontSize: 12 }}>{"\u2713"}</span>}
              </button>
            );
          })}
        </div>
      ) : null}

      {imgs.length > 0 && (live ? m : imgs.length) > 0 ? (
        <div style={{ marginTop: 10 }}>
          <div style={{ color: MUTED, fontSize: 11.5, marginBottom: 6 }}>Images found</div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {imgs.slice(0, live ? m : imgs.length).map((im, k) => (
              <a key={imgOf(im)} className="mn-img" href={im.sourceUrl || im.link || imgOf(im)} target="_blank" rel="noreferrer">
                <img alt="" src={imgOf(im)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} onError={(e) => { e.currentTarget.parentNode.style.display = "none"; }} />
              </a>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}