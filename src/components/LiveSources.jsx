import React, { useEffect, useRef } from "react";

const BLOCK = /porn|xxx|xvideo|xnxx|hentai|onlyfans|desitales/i;
const MUTED = "rgba(255,255,255,0.5)";
const TEXT = "rgba(255,255,255,0.88)";
const LINE = "rgba(255,255,255,0.12)";
const PERI = "#7C83DB";

const CSS = `
@keyframes lsIn{from{opacity:0;transform:translateX(10px)}to{opacity:1;transform:none}}
@keyframes lsScan{0%{top:0}100%{top:100%}}
@keyframes lsPulse{0%,100%{opacity:.45}50%{opacity:1}}
.ls-row{display:flex;gap:10px;overflow-x:auto;padding:4px 2px 8px;scroll-snap-type:x proximity;scrollbar-width:thin}
.ls-card{flex:0 0 196px;scroll-snap-align:start;border:1px solid rgba(255,255,255,.14);border-radius:12px;background:rgba(255,255,255,.03);overflow:hidden;cursor:pointer;animation:lsIn .3s ease both;position:relative}
.ls-shot{position:relative;height:118px;background:rgba(255,255,255,.05);overflow:hidden}
.ls-scan{position:absolute;left:0;right:0;height:2px;background:#7C83DB;box-shadow:0 0 10px #7C83DB;animation:lsScan 1.4s linear infinite}
`;

function domainOf(s) {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch (e) { return ""; }
}
const clamp1 = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" };

export default function LiveSources({ list, streaming, onOpen }) {
  const row = useRef(null);
  const map = {};
  const items = [];
  const add = (d, o) => {
    d = String(d || "").toLowerCase().replace(/^www\./, "");
    if (!d || BLOCK.test(d + " " + (o.title || ""))) return;
    let it = map[d];
    if (!it) { it = { d: d, title: "", url: "", shot: "", read: false }; map[d] = it; items.push(it); }
    if (o.title && !it.title) it.title = o.title;
    if (o.url && !it.url) it.url = o.url;
    if (o.shot && !it.shot) it.shot = o.shot;
    if (o.read) it.read = true;
  };
  (Array.isArray(list) ? list : []).forEach((st) => {
    if (st.kind === "search") {
      (st.sources || []).forEach((s) => add(domainOf(s), { title: s.title, url: s.url, shot: s.shot }));
    } else if (/^Read\s+/i.test(String(st.title || ""))) {
      add(String(st.title).replace(/^Read\s+/i, "").trim(), { shot: st.shot, read: true });
    }
  });

  const readCount = items.filter((x) => x.read || x.shot).length;
  const current = streaming ? items.find((x) => !x.read && !x.shot) : null;
  const curIdx = current ? items.indexOf(current) : Math.max(0, readCount - 1);
  const sig = readCount + ":" + items.length;

  useEffect(() => {
    const el = row.current;
    if (el && streaming) el.scrollTo({ left: Math.max(0, curIdx * 206 - 8), behavior: "smooth" });
  }, [sig, streaming]);

  if (!items.length) return null;
  const label = streaming ? "Reading " + Math.min(readCount + 1, items.length) + " of " + items.length : "Read " + items.length + " sources";

  return (
    <div style={{ margin: "6px 0 10px", maxWidth: 580 }}>
      <style>{CSS}</style>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
        <span style={{ color: TEXT, fontSize: 12.5, fontWeight: 600 }}>Live sources</span>
        <span style={{ color: MUTED, fontSize: 12 }}>{label}</span>
      </div>
      <div style={{ display: "flex", gap: 3, marginBottom: 8 }}>
        {items.map((it, i) => {
          const isCur = it === current;
          const done = !streaming || it.read || !!it.shot;
          return <span key={it.d} style={{ flex: 1, height: 4, borderRadius: 2, background: isCur ? PERI : done ? "rgba(255,255,255,.6)" : "rgba(255,255,255,.12)", animation: isCur ? "lsPulse 1s ease-in-out infinite" : "none" }} />;
        })}
      </div>
      <div className="ls-row" ref={row}>
        {items.map((it, i) => {
          const isCur = it === current;
          const done = !streaming || it.read || !!it.shot;
          return (
            <div key={it.d} className="ls-card" onClick={onOpen} style={{ animationDelay: (i * 0.05) + "s", borderColor: isCur ? PERI : undefined }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", borderBottom: "1px solid " + LINE, background: "rgba(255,255,255,.04)" }}>
                <img alt="" width="12" height="12" style={{ borderRadius: "50%" }} src={"https://www.google.com/s2/favicons?domain=" + it.d + "&sz=64"} onError={(e) => { e.currentTarget.style.display = "none"; }} />
                <span style={{ color: TEXT, fontSize: 11, flex: 1, ...clamp1 }}>{it.d}</span>
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: isCur ? PERI : done ? "#3fb950" : "rgba(255,255,255,.25)" }} />
              </div>
              <div className="ls-shot">
                {it.shot ? (
                  <img alt="" src={it.shot} style={{ display: "block", width: "100%", height: "100%", objectFit: "cover", objectPosition: "top" }} />
                ) : (
                  <div style={{ height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: MUTED, fontSize: 11.5, padding: 10, textAlign: "center" }}>
                    {isCur ? "Opening page..." : done ? it.d : "Queued"}
                  </div>
                )}
                {isCur ? <div className="ls-scan" /> : null}
              </div>
              <div style={{ padding: "6px 8px", color: MUTED, fontSize: 11.5, ...clamp1 }}>{it.title || it.d}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}