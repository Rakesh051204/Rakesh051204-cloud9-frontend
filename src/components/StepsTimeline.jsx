import React, { useState } from "react";

const MUTED = "rgba(255,255,255,0.45)";
const TEXT = "rgba(255,255,255,0.82)";
const LINE = "rgba(255,255,255,0.14)";

const domainOf = (s) => {
  if (!s) return "";
  if (s.domain) return String(s.domain).replace(/^www\./, "");
  try { return new URL(s.url).hostname.replace(/^www\./, ""); } catch { return ""; }
};

function Chevron({ open, size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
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
      <span style={{ ...box, background: "rgba(255,255,255,0.14)", color: TEXT, fontSize: 9,
        display: "inline-flex", alignItems: "center", justifyContent: "center", fontWeight: 600 }}>
        {(domain || "?")[0].toUpperCase()}
      </span>
    );
  }
  return (
    <img src={"https://www.google.com/s2/favicons?domain=" + domain + "&sz=64"} alt=""
      style={{ ...box, objectFit: "cover" }} onError={() => setBad(true)} />
  );
}

function SourceRow({ s }) {
  const d = domainOf(s);
  const inner = (
    <>
      <Favicon domain={d} />
      <span style={{ color: TEXT, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", minWidth: 0 }}>
        {s.title || d || s.url}
      </span>
      <span style={{ color: MUTED, flexShrink: 0 }}>{d}</span>
    </>
  );
  const style = { display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, padding: "3px 0",
    textDecoration: "none", minWidth: 0 };
  return s.url
    ? <a href={s.url} target="_blank" rel="noreferrer" style={style}>{inner}</a>
    : <div style={style}>{inner}</div>;
}

export default function StepsTimeline({ steps, sources, query, seconds, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  const [openStep, setOpenStep] = useState({});
  const [showAll, setShowAll] = useState({});

  const list = Array.isArray(steps) && steps.length
    ? steps.map((s) => (typeof s === "string" ? { title: s } : s))
    : (Array.isArray(sources) && sources.length ? [{ title: "Searching the web", query, sources }] : []);
  if (!list.length) return null;

  return (
    <div style={{ margin: "4px 0 10px", fontSize: 13 }}>
      <style>{"@keyframes stlFade{from{opacity:0;transform:translateY(-3px)}to{opacity:1;transform:none}}"}</style>
      <button onClick={() => setOpen(!open)}
        style={{ display: "inline-flex", alignItems: "center", gap: 6, background: "none", border: "none",
          color: MUTED, cursor: "pointer", padding: "2px 0", fontSize: 13 }}>
        <span>{seconds != null ? "Researched " + seconds + "s" : "Researched"}</span>
        <Chevron open={open} />
      </button>

      {open && (
        <div style={{ marginTop: 6, marginLeft: 4, paddingLeft: 16, borderLeft: "1px solid " + LINE,
          animation: "stlFade .18s ease" }}>
          {list.map((st, i) => {
            const srcs = st.sources || [];
            const isOpen = !!openStep[i];
            const all = !!showAll[i];
            const shown = all ? srcs : srcs.slice(0, 3);
            return (
              <div key={i} style={{ position: "relative", padding: "4px 0" }}>
                <span style={{ position: "absolute", left: -20, top: 12, width: 7, height: 7,
                  borderRadius: "50%", background: "#0d0d0c", border: "1px solid " + MUTED }} />
                <button onClick={() => setOpenStep({ ...openStep, [i]: !isOpen })}
                  style={{ display: "inline-flex", alignItems: "center", gap: 8, background: "none",
                    border: "none", color: TEXT, cursor: "pointer", padding: "2px 0", fontSize: 13 }}>
                  <GlobeIcon />
                  <span>{st.title || "Searching the web"}</span>
                  <Chevron open={isOpen} />
                </button>
                {isOpen && (
                  <div style={{ paddingLeft: 22, marginTop: 4, animation: "stlFade .18s ease" }}>
                    {st.query && (
                      <div style={{ display: "flex", alignItems: "center", gap: 8, color: MUTED,
                        fontSize: 12.5, padding: "3px 0" }}>
                        <SearchIcon /><span>{st.query}</span>
                      </div>
                    )}
                    {shown.map((s, j) => <SourceRow key={j} s={s} />)}
                    {srcs.length > 3 && (
                      <button onClick={() => setShowAll({ ...showAll, [i]: !all })}
                        style={{ background: "none", border: "none", color: MUTED, cursor: "pointer",
                          fontSize: 12.5, padding: "3px 0" }}>
                        {all ? "Show less" : "+" + (srcs.length - 3) + " more"}
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}