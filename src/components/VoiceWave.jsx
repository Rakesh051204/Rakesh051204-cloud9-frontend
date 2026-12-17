import React, { useEffect, useRef, useState } from "react";

const N = 40;

export default function VoiceWave({ active = true, height = 26, color = "#e8e8e6" }) {
  const [levels, setLevels] = useState(() => new Array(N).fill(0));
  const [state, setState] = useState("connecting");
  const ref = useRef({});

  useEffect(() => {
    if (!active) return;
    let stop = false;
    const r = ref.current;
    (async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (stop) { stream.getTracks().forEach((t) => t.stop()); return; }
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const src = ctx.createMediaStreamSource(stream);
        const an = ctx.createAnalyser();
        an.fftSize = 256;
        src.connect(an);
        r.stream = stream; r.ctx = ctx;
        setState("listening");
        const buf = new Uint8Array(an.fftSize);
        const hist = new Array(N).fill(0);
        let last = 0;
        const tick = (t) => {
          if (stop) return;
          r.raf = requestAnimationFrame(tick);
          if (t - last < 55) return;
          last = t;
          an.getByteTimeDomainData(buf);
          let sum = 0;
          for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
          const rms = Math.min(1, Math.sqrt(sum / buf.length) * 5);
          hist.push(rms); hist.shift();
          setLevels(hist.slice());
        };
        r.raf = requestAnimationFrame(tick);
      } catch (e) {
        setState("denied");
      }
    })();
    return () => {
      stop = true;
      if (r.raf) cancelAnimationFrame(r.raf);
      if (r.stream) r.stream.getTracks().forEach((t) => t.stop());
      if (r.ctx && r.ctx.close) r.ctx.close().catch(() => {});
    };
  }, [active]);

  if (state === "denied") {
    return <span style={{ flex: 1, fontSize: 13, color: "rgba(255,255,255,0.5)" }}>Mic blocked. Allow microphone in the browser.</span>;
  }
  if (state === "connecting") {
    return <span style={{ flex: 1, fontSize: 13, color: "rgba(255,255,255,0.5)" }}>Connecting...</span>;
  }
  return (
    <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, height }}>
      {levels.map((l, i) => (
        <span key={i} style={{
          width: 3,
          height: 3 + l * (height - 3),
          borderRadius: 2,
          background: color,
          opacity: 0.35 + l * 0.65,
          transition: "height .08s linear, opacity .08s linear",
        }} />
      ))}
    </div>
  );
}