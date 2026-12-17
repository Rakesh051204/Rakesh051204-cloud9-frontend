import React, { useState } from "react"
import StepIcon from "./StepIcon.jsx"

const MUTED = "rgba(255,255,255,0.5)"

function Card({ v }) {
  const [bad, setBad] = useState(false)
  const thumb = v.thumb || v.thumbnail || v.image || ""
  const href = v.url || v.link
  return (
    <a href={href} target="_blank" rel="noreferrer" onClick={(e) => { const m = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(String(href || "")); if (m) { e.preventDefault(); window.dispatchEvent(new CustomEvent("stoic-video", { detail: { id: m[1], title: v.title, url: href } })); } }} style={{ flex: "0 0 auto", width: 190, textDecoration: "none", color: "inherit" }}>
      <div style={{ position: "relative", width: 190, aspectRatio: "16 / 9", borderRadius: 12, overflow: "hidden", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.12)" }}>
        {thumb && !bad ? <img src={thumb} alt="" referrerPolicy="no-referrer" onError={() => setBad(true)} style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} /> : null}
        <span style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", width: 34, height: 34, borderRadius: "50%", background: "rgba(0,0,0,0.6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13 }}>{"\u25B6"}</span>
      </div>
      <div style={{ marginTop: 6, fontSize: 12.5, lineHeight: 1.35, color: "rgba(255,255,255,0.88)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{v.title}</div>
      <div style={{ marginTop: 3, fontSize: 11.5, color: MUTED }}>{"Watch on YouTube \u2197"}</div>
    </a>
  )
}

export default function VideoLinks({ items }) {
  const list = (Array.isArray(items) ? items : []).filter((v) => v && (v.url || v.link))
  if (!list.length) return null
  return (
    <div style={{ margin: "4px 0 16px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 7, color: MUTED, fontSize: 12.5, marginBottom: 8 }}>
        <StepIcon kind="video" size={15} color={MUTED} />
        <span>Videos</span>
      </div>
      <div style={{ display: "flex", gap: 12, overflowX: "auto", paddingBottom: 2 }}>
        {list.map((v, i) => <Card key={i} v={v} />)}
      </div>
    </div>
  )
}