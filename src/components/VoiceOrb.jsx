import { useEffect, useRef } from 'react';

/* STOIC-VOICEORB: sonar particle orb. state: idle | listening | thinking | speaking */
export default function VoiceOrb({ state = 'idle', level = 0, levelRef = null, size = 120, color = '#8a8a8f' }) {
  const cv = useRef(null);
  const st = useRef({ state, level, levelRef, color });
  st.current.state = state; st.current.level = level; st.current.levelRef = levelRef; st.current.color = color;

  useEffect(() => {
    const c = cv.current; if (!c) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = size * dpr; c.height = size * dpr;
    const g = c.getContext('2d'); g.scale(dpr, dpr);
    const cx = size / 2, cy = size / 2, R0 = size * 0.17, RMAX = size * 0.5;
    const core = [];
    for (let i = 0; i < 170; i++) {
      const a = i * 2.39996323, r = Math.sqrt((i + 0.5) / 170) * R0;
      core.push({ a, r, ph: Math.random() * 6.28, s: 0.7 + Math.random() * 0.9 });
    }
    const waves = []; let last = 0, spin = 0, lv = 0, raf = 0, t0 = performance.now();
    const loop = (now) => {
      const t = (now - t0) / 1000, dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now;
      const S = st.current;
      const raw = S.levelRef && typeof S.levelRef.current === 'number' ? S.levelRef.current : S.level;
      lv += (Math.max(0, Math.min(1, raw || 0)) - lv) * 0.25;
      g.clearRect(0, 0, size, size);
      g.fillStyle = S.color;
      const speed = S.state === 'thinking' ? 2.2 : S.state === 'idle' ? 0.25 : 0.7;
      spin += dt * speed;
      let interval = 0;
      if (S.state === 'listening') interval = 1.5 - lv * 1.0;
      else if (S.state === 'speaking') interval = 0.85;
      if (interval && (!waves.length || t - waves[waves.length - 1].t >= interval)) waves.push({ t, seed: Math.random() * 6.28, amp: 0.5 + lv * 0.5 });
      const breathe = 1 + Math.sin(t * (S.state === 'idle' ? 1.2 : 2.4)) * 0.06 + (S.state === 'listening' ? lv * 0.45 : S.state === 'speaking' ? 0.12 + Math.sin(t * 9) * 0.06 : 0);
      for (let i = 0; i < core.length; i++) {
        const p = core[i];
        const sw = S.state === 'thinking' ? Math.sin(t * 3 + p.ph) * R0 * 0.18 : 0;
        const r = p.r * breathe + sw;
        const a = p.a + spin;
        const x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        g.globalAlpha = 0.45 + 0.4 * Math.abs(Math.sin(t * 1.6 + p.ph));
        g.beginPath(); g.arc(x, y, p.s * (size / 120), 0, 6.283); g.fill();
      }
      for (let w = waves.length - 1; w >= 0; w--) {
        const wv = waves[w], life = 2.6, age = (t - wv.t) / life;
        if (age >= 1) { waves.splice(w, 1); continue; }
        const rr = R0 * breathe + (RMAX - R0 * breathe) * (1 - Math.pow(1 - age, 2));
        const n = 28 + Math.floor(rr * 0.9);
        g.globalAlpha = Math.pow(1 - age, 1.6) * 0.65 * wv.amp;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * 6.283 + wv.seed + age * 0.6;
          const j = 1 + Math.sin(i * 12.9898 + wv.seed * 43.7) * 0.035;
          g.beginPath(); g.arc(cx + Math.cos(a) * rr * j, cy + Math.sin(a) * rr * j, (size / 120) * (1.3 - age * 0.6), 0, 6.283); g.fill();
        }
      }
      g.globalAlpha = 1;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [size]);

  return <canvas ref={cv} style={{ width: size, height: size, display: 'block' }} />;
}