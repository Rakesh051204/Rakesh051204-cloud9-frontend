import React, { useEffect, useRef, useState } from "react";

const N = 26;

export default function DictationBar({ onCancel, onDone, transcribe }) {
  const [state, setState] = useState("connecting");
  const [levels, setLevels] = useState(() => new Array(N).fill(0));
  const r = useRef({ chunks: [], cancelled: false });

  const cleanup = () => {
    const s = r.current;
    if (s.raf) cancelAnimationFrame(s.raf);
    if (s.stream) s.stream.getTracks().forEach((t) => t.stop());
    if (s.ctx && s.ctx.close) s.ctx.close().catch(() => {});
  };

  useEffect(() => {
    const s = r.current;
    let dead = false;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (dead) { stream.getTracks().forEach((t) => t.stop()); return; }
        s.stream = stream;
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        s.ctx = ctx;
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        ctx.createMediaStreamSource(stream).connect(an);
        const rec = new MediaRecorder(stream);
        s.rec = rec;
        rec.ondataavailable = (e) => { if (e.data && e.data.size) s.chunks.push(e.data); };
        rec.onstop = async () => {
          cleanup();
          if (s.cancelled) return;
          setState("transcribing");
          try {
            const blob = new Blob(s.chunks, { type: rec.mimeType || "audio/webm" });
            const text = transcribe ? await transcribe(blob) : "";
            onDone && onDone((text || "").trim());
          } catch (e) {
            onDone && onDone("");
          }
        };
        rec.start();
        setState("listening");
        const buf = new Uint8Array(an.fftSize);
        const hist = new Array(N).fill(0);
        let last = 0;
        const tick = (t) => {
          if (dead) return;
          s.raf = requestAnimationFrame(tick);
          if (t - last < 60) return;
          last = t;
          an.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
          hist.push(Math.min(1, Math.sqrt(sum / buf.length) * 5));
          hist.shift();
          setLevels(hist.slice());
        };
        s.raf = requestAnimationFrame(tick);
      } catch (e) {
        setState("denied");
      }
    })();
    return () => { dead = true; s.cancelled = true; cleanup(); };
  }, []);

  const cancel = () => {
    const s = r.current;
    s.cancelled = true;
    try { if (s.rec && s.rec.state !== "inactive") s.rec.stop(); } catch (e) {}
    cleanup();
    onCancel && onCancel();
  };
  const done = () => {
    const s = r.current;
    if (state !== "listening") return;
    try { s.rec.stop(); } catch (e) { onCancel && onCancel(); }
  };

  useEffect(() => {
    const k = (e) => { if (e.key === "Escape") cancel(); if (e.key === "Enter") { e.preventDefault(); done(); } };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  });

  const label = state === "connecting" ? "Connecting..." : state === "transcribing" ? "Transcribing..." : state === "denied" ? "Mic blocked. Allow microphone." : "Listening...";
  const btn = { width: 28, height: 28, borderRadius: "50%", border: "none", display: "inline-flex", alignItems: "center", justifyContent: "center", cursor: "pointer", padding: 0 };

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", minHeight: 40 }}>
      <span style={{ fontStyle: "italic", fontSize: 14, color: "rgba(255,255,255,0.55)", whiteSpace: "nowrap" }}>{label}</span>
      <div style={{ flex: 1 }} />
      <div style={{ display: "flex", alignItems: "center", gap: 3, height: 22 }}>
        {levels.map((l, i) => (
          <span key={i} style={{ width: 2, height: 2 + l * 20, borderRadius: 2, background: "rgba(255,255,255,0.75)", transition: "height .08s linear" }} />
        ))}
      </div>
      <button onClick={cancel} aria-label="Cancel" style={{ ...btn, background: "rgba(255,255,255,0.08)", color: "#fff" }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg>
      </button>
      <button onClick={done} aria-label="Done" disabled={state !== "listening"} style={{ ...btn, background: "rgba(255,255,255,0.08)", color: "#fff", opacity: state === "listening" ? 1 : 0.4 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="5 12 10 17 19 7" /></svg>
      </button>
    </div>
  );
}