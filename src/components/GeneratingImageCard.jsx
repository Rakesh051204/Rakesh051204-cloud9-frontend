import React, { useEffect, useRef, useState } from 'react';

const isInv = () => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } };
const flip = (hex) => (isInv() ? '#' + (0xffffff - parseInt(hex.slice(1), 16)).toString(16).padStart(6, '0') : hex);

export default function GeneratingImageCard({ label = 'Generating image', startedAt, secs: secsProp, showTimer = true }) {
  const ref = useRef(null);
  const [secs, setSecs] = useState(0);
  useEffect(() => {
    const t0 = startedAt || Date.now();
    const iv = setInterval(() => setSecs(Math.max(0, Math.floor((Date.now() - t0) / 1000))), 500);
    return () => clearInterval(iv);
  }, [startedAt]);
  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d');
    const W = 120, H = 84, dpr = window.devicePixelRatio || 1;
    cv.width = W * dpr; cv.height = H * dpr; ctx.scale(dpr, dpr);
    const cols = 14, rows = 9, gx = W / cols, gy = H / rows, start = performance.now();
    let raf;
    const draw = (now) => {
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, W, H);
      const cx = W / 2 + Math.cos(t * 0.9) * W * 0.28, cy = H / 2 + Math.sin(t * 1.3) * H * 0.25;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const x = (c + 0.5) * gx, y = (r + 0.5) * gy;
          const d = Math.hypot(x - cx, y - cy);
          const k = Math.max(0, 1 - d / 40);
          const wave = 0.5 + 0.5 * Math.sin(t * 3 - d * 0.12);
          const a = 0.12 + k * (0.3 + 0.7 * wave);
          const rad = 0.6 + k * 1.5;
          const hue = 215 + (((x / W) + t * 0.08) % 1) * 135;
          ctx.fillStyle = 'hsla(' + hue + ',75%,58%,' + a.toFixed(3) + ')';
          ctx.beginPath(); ctx.arc(x, y, rad, 0, 6.2832); ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <div style={{ margin: '8px 0 14px' }}>
      {showTimer && <div style={{ fontSize: 13, color: flip('#6b7a80') }}>Working <span style={{ opacity: 0.7 }}>{typeof secsProp === 'number' ? secsProp : secs}s</span></div>}
      <div style={{ width: 120, marginTop: 8, border: '1px solid ' + flip('#e4e4e0'), borderRadius: 12, overflow: 'hidden', background: flip('#ffffff') }}>
        <canvas ref={ref} style={{ width: 120, height: 84, display: 'block' }} />
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '8px 10px', background: flip('#f6f6f4'), fontSize: 12.5, fontWeight: 600, color: flip('#13343b') }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="M21 15l-5-5L5 21" /></svg>
          {label}
        </div>
      </div>
    </div>
  );
}