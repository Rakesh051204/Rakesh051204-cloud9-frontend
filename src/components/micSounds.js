let ctx = null;
function ac() {
  try {
    ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
  } catch (e) { return null; }
}
function note(f, t0, dur, type, vol) {
  const c = ac(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.value = f;
  const t = c.currentTime + t0;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(c.destination);
  o.start(t); o.stop(t + dur + 0.02);
}
const SOUNDS = {
  "dict:880": () => { note(740, 0, 0.07, "sine", 0.12); note(1109, 0.065, 0.09, "sine", 0.12); },
  "dict:440": () => { note(1109, 0, 0.07, "sine", 0.12); note(1480, 0.06, 0.12, "sine", 0.1); },
  "dict:300": () => { note(494, 0, 0.07, "sine", 0.1); note(330, 0.06, 0.1, "sine", 0.1); },
  "voice:880": () => { [523, 659, 784].forEach((f, i) => note(f, i * 0.08, 0.28, "triangle", 0.1)); },
  "voice:440": () => { [784, 659, 523].forEach((f, i) => note(f, i * 0.08, 0.3, "triangle", 0.1)); },
  "voice:660": () => { note(587, 0, 0.1, "triangle", 0.09); },
};
window.__stoicMicSound = (kind, freq) => {
  const fn = SOUNDS[kind + ":" + Math.round(freq)];
  if (!fn) return false;
  try { fn(); } catch (e) {}
  return true;
};
export {};