import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function Lightbox({ src, alt, onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  return (
    <div onClick={onClose} style={{ position: "fixed", inset: 0, zIndex: 2147483000, background: "rgba(0,0,0,.88)", display: "flex", alignItems: "center", justifyContent: "center", cursor: "zoom-out", animation: "zmFade .18s ease" }}>
      <style>{"@keyframes zmFade{from{opacity:0}to{opacity:1}}"}</style>
      <img src={src} alt={alt || ""} style={{ maxWidth: "92vw", maxHeight: "90vh", objectFit: "contain", borderRadius: 10, boxShadow: "0 20px 80px rgba(0,0,0,.6)" }} />
      <button onClick={onClose} aria-label="Close" style={{ position: "absolute", top: 16, right: 18, width: 34, height: 34, borderRadius: 10, border: "1px solid rgba(255,255,255,.2)", background: "rgba(0,0,0,.5)", color: "#fff", fontSize: 18, cursor: "pointer" }}>{"\u00d7"}</button>
    </div>
  );
}

export default function ZoomImg({ src, alt, style, className, onError }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <img src={src} alt={alt || ""} className={className} onError={onError}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); setOpen(true); }}
        style={{ cursor: "zoom-in", ...(style || {}) }} />
      {open ? createPortal(<Lightbox src={src} alt={alt} onClose={() => setOpen(false)} />, document.body) : null}
    </>
  );
}