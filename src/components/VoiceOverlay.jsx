import "./micSounds";
import { showCallFeedback } from "./CallFeedbackHost";
import { useState, useRef, useEffect, useMemo } from "react";
import { createPortal } from "react-dom";
import { X, Mic, Square, Settings, ChevronDown, Check, Play } from "lucide-react";
import { getDailyAccent } from "../utils/dailyAccent";
import { getDailyPitchRatio } from "../utils/dailySound";

import VoiceOrb from "./VoiceOrb";
const API_BASE = "http://localhost:3001";

// ─── Languages ────────────────────────────────────────────────────────
const LANGUAGES = [
  { label: "English", code: "en-US" },
  { label: "Spanish", code: "es-ES" },
  { label: "French", code: "fr-FR" },
  { label: "German", code: "de-DE" },
  { label: "Hindi", code: "hi-IN" },
  { label: "Japanese", code: "ja-JP" },
  { label: "Tamil", code: "ta-IN" },
  { label: "Telugu", code: "te-IN" },
  { label: "Chinese", code: "zh-CN" },
  { label: "Korean", code: "ko-KR" },
  { label: "Arabic", code: "ar-SA" },
  { label: "Portuguese", code: "pt-BR" },
  { label: "Russian", code: "ru-RU" },
  { label: "Italian", code: "it-IT" },
];

// ─── Voice Tones ──────────────────────────────────────────────────────
// These now map to REAL Groq Orpheus voices (canopylabs/orpheus-v1-english)
// via the backend /api/voice/speak endpoint — not browser pitch-shifting.
// playai-tts is dead (Groq deprecated it Dec 2025); this uses its
// replacement. Groq doesn't publish official "husky/deep" style labels
// per voice, so hit the preview (▶) button in this drawer to actually
// hear each one before picking — don't just go by the name.
const TONES = [
  { id: "diana", label: "Diana", color: "#E08FA6", voice: "diana" },
  { id: "autumn", label: "Autumn", color: "#D9B45C", voice: "autumn" },
  { id: "hannah", label: "Hannah", color: "#9B7ED9", voice: "hannah" },
  { id: "austin", label: "Austin", color: "#5CA9D6", voice: "austin" },
  { id: "daniel", label: "Daniel", color: "#7C83DB", voice: "daniel" },
  { id: "troy", label: "Troy", color: "#5FBFA0", voice: "troy" },
  { id: "en-US-AriaNeural", label: "Aria", color: "#E08FA6", voice: "en-US-AriaNeural", desc: "Female voice, English (US)" },
  { id: "en-US-JennyNeural", label: "Jenny", color: "#D9B45C", voice: "en-US-JennyNeural", desc: "Female voice, English (US)" },
  { id: "en-US-AvaNeural", label: "Ava", color: "#9B7ED9", voice: "en-US-AvaNeural", desc: "Female voice, English (US)" },
  { id: "en-US-EmmaNeural", label: "Emma", color: "#E08FA6", voice: "en-US-EmmaNeural", desc: "Female voice, English (US)" },
  { id: "en-US-MichelleNeural", label: "Michelle", color: "#D9B45C", voice: "en-US-MichelleNeural", desc: "Female voice, English (US)" },
  { id: "en-GB-SoniaNeural", label: "Sonia", color: "#9B7ED9", voice: "en-GB-SoniaNeural", desc: "Female voice, English (UK)" },
  { id: "en-AU-NatashaNeural", label: "Natasha", color: "#E08FA6", voice: "en-AU-NatashaNeural", desc: "Female voice, English (AU)" },
  { id: "en-IN-NeerjaNeural", label: "Neerja", color: "#D9B45C", voice: "en-IN-NeerjaNeural", desc: "Female voice, English (India)" },
  { id: "ta-IN-PallaviNeural", label: "Pallavi", color: "#9B7ED9", voice: "ta-IN-PallaviNeural", desc: "Female voice, Tamil" },
  { id: "en-US-GuyNeural", label: "Guy", color: "#5CA9D6", voice: "en-US-GuyNeural", desc: "Male voice, English (US)" },
  { id: "en-US-DavisNeural", label: "Davis", color: "#7C83DB", voice: "en-US-DavisNeural", desc: "Male voice, English (US)" },
  { id: "en-US-AndrewNeural", label: "Andrew", color: "#5FBFA0", voice: "en-US-AndrewNeural", desc: "Male voice, English (US)" },
  { id: "en-US-BrianNeural", label: "Brian", color: "#5CA9D6", voice: "en-US-BrianNeural", desc: "Male voice, English (US)" },
  { id: "en-US-ChristopherNeural", label: "Christopher", color: "#7C83DB", voice: "en-US-ChristopherNeural", desc: "Male voice, English (US)" },
  { id: "en-US-EricNeural", label: "Eric", color: "#5FBFA0", voice: "en-US-EricNeural", desc: "Male voice, English (US)" },
  { id: "en-US-RogerNeural", label: "Roger", color: "#5CA9D6", voice: "en-US-RogerNeural", desc: "Male voice, English (US)" },
  { id: "en-GB-RyanNeural", label: "Ryan", color: "#7C83DB", voice: "en-GB-RyanNeural", desc: "Male voice, English (UK)" },
  { id: "en-AU-WilliamNeural", label: "William", color: "#5FBFA0", voice: "en-AU-WilliamNeural", desc: "Male voice, English (AU)" },
  { id: "en-IN-PrabhatNeural", label: "Prabhat", color: "#5CA9D6", voice: "en-IN-PrabhatNeural", desc: "Male voice, English (India)" },
  { id: "ta-IN-ValluvarNeural", label: "Valluvar", color: "#7C83DB", voice: "ta-IN-ValluvarNeural", desc: "Male voice, Tamil" },
];

// ─── SONAR BURST ──────────────────────────────────────────────────────
function SonarBurst({ color, onDone }) {
  const particles = useMemo(
    () =>
      Array.from({ length: 28 }, (_, i) => {
        const angle = (i / 28) * Math.PI * 2 + Math.random() * 0.3;
        const distance = 70 + Math.random() * 50;
        return {
          x: Math.cos(angle) * distance,
          y: Math.sin(angle) * distance,
          delay: Math.random() * 0.15,
          size: 1.5 + Math.random() * 2,
        };
      }),
    []
  );

  return (
    <div
      className="sonar-burst"
      onAnimationEnd={(e) => {
        if (e.animationName === "sonarRingFade3") onDone?.();
      }}
    >
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`sonar-ring sonar-ring-${i}`}
          style={{ borderColor: color }}
        />
      ))}
      <svg width="220" height="220" viewBox="0 0 220 220" className="sonar-particles">
        <g transform="translate(110,110)">
          {particles.map((p, i) => (
            <circle
              key={i}
              cx="0"
              cy="0"
              r={p.size}
              fill={color}
              style={{
                animation: `sonarFly 0.9s ease-out ${p.delay}s forwards`,
                "--tx": `${p.x}px`,
                "--ty": `${p.y}px`,
              }}
            />
          ))}
        </g>
      </svg>
      <style>{`
        .sonar-burst {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          pointer-events: none;
          z-index: 5;
        }
        .sonar-ring {
          position: absolute;
          width: 60px;
          height: 60px;
          border-radius: 9999px;
          border: 2px solid;
          opacity: 0.8;
        }
        .sonar-ring-0 { animation: sonarRingFade1 0.9s ease-out forwards; }
        .sonar-ring-1 { animation: sonarRingFade2 0.9s ease-out 0.1s forwards; }
        .sonar-ring-2 { animation: sonarRingFade3 0.9s ease-out 0.2s forwards; }
        @keyframes sonarRingFade1 {
          from { transform: scale(0.6); opacity: 0.8; }
          to { transform: scale(2.6); opacity: 0; }
        }
        @keyframes sonarRingFade2 {
          from { transform: scale(0.6); opacity: 0.7; }
          to { transform: scale(3); opacity: 0; }
        }
        @keyframes sonarRingFade3 {
          from { transform: scale(0.6); opacity: 0.6; }
          to { transform: scale(3.4); opacity: 0; }
        }
        .sonar-particles {
          position: absolute;
        }
        @keyframes sonarFly {
          from { transform: translate(0, 0); opacity: 1; }
          to { transform: translate(var(--tx), var(--ty)); opacity: 0; }
        }
      `}</style>
    </div>
  );
}

// ─── PARTICLE SPHERE ORB ────────────────────────────────────────────────
function hexToRgbTriplet(hex) {
  if (!hex) return "124,131,219";
  const clean = hex.replace("#", "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  const int = parseInt(full, 16);
  return `${(int >> 16) & 255},${(int >> 8) & 255},${int & 255}`;
}

function ParticleOrb({ orbState, accent, toneColor }) {
  const canvasRef = useRef(null);
  const liveRef = useRef({ orbState, accent, toneColor });

  useEffect(() => {
    liveRef.current = { orbState, accent, toneColor };
  }, [orbState, accent, toneColor]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const DPR = Math.min(window.devicePixelRatio || 1, 2);
    const SIZE = 180;
    canvas.width = SIZE * DPR;
    canvas.height = SIZE * DPR;
    ctx.scale(DPR, DPR);

    const N = 520;
    const points = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = golden * i;
      points.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        seed: Math.random() * Math.PI * 2,
      });
    }

    let rotY = 0;
    const rotX = 0.15;
    let t = 0;
    let energy = 0.16;
    let raf;

    const project = (p, radius) => {
      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);
      let x = p.x * cosY - p.z * sinY;
      let z = p.x * sinY + p.z * cosY;
      let y = p.y * cosX - z * sinX;
      z = p.y * sinX + z * cosX;
      const scale = 1 / (2 - z);
      return { x: x * radius * scale, y: y * radius * scale, z };
    };

    const draw = () => {
      const { orbState: state, accent: a, toneColor: tc } = liveRef.current;

      const colorMap = {
        idle: "120,120,120",
        listening: hexToRgbTriplet(a || "#7C83DB"),
        thinking: hexToRgbTriplet("#CC785C"),
        speaking: hexToRgbTriplet(tc || "#7C83DB"),
      };
      const rgb = colorMap[state] || colorMap.idle;

      const energyTarget = { idle: 0.16, listening: 0.62, thinking: 0.42, speaking: 0.5 }[state] ?? 0.16;
      const speed = { idle: 1.1, listening: 2.6, thinking: 2.0, speaking: 2.2 }[state] ?? 1.1;

      t += 0.016;
      energy += (energyTarget - energy) * 0.06;
      rotY += 0.0032 + (state !== "idle" ? 0.0026 : 0);

      ctx.clearRect(0, 0, SIZE, SIZE);
      const cx = SIZE / 2, cy = SIZE / 2, baseR = 64;

      const projected = points
        .map((p) => {
          const jitter = Math.sin(t * speed + p.seed) * energy;
          const rad = baseR * (1 + jitter * 0.14);
          return project(p, rad);
        })
        .sort((a2, b2) => a2.z - b2.z);

      for (const p of projected) {
        const depth = (p.z + 1) / 2;
        const alpha = state === "idle" ? 0.1 + depth * 0.35 : 0.15 + depth * 0.65 + energy * 0.25;
        const size = 0.7 + depth * 1.5 + energy * 1.3;
        ctx.beginPath();
        ctx.fillStyle = `rgba(${rgb}, ${Math.min(alpha, 0.95)})`;
        ctx.arc(cx + p.x, cy + p.y, size, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const glowColor = {
    idle: "120,120,120",
    listening: hexToRgbTriplet(accent || "#7C83DB"),
    thinking: hexToRgbTriplet("#CC785C"),
    speaking: hexToRgbTriplet(toneColor || "#7C83DB"),
  }[orbState] || "120,120,120";

  return (
    <div className={`orb-wrap orb-${orbState}`}>
      <div
        className="orb-glow"
        style={{ background: `rgba(${glowColor}, 1)` }}
      />
      <canvas ref={canvasRef} style={{ width: 180, height: 180, position: "relative" }} />
      <style>{`
        .orb-wrap {
          position: relative;
          width: 180px;
          height: 180px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .orb-glow {
          position: absolute;
          width: 90px;
          height: 90px;
          border-radius: 9999px;
          filter: blur(30px);
          opacity: 0.22;
          transition: opacity 0.4s ease, background 0.4s ease;
        }
        .orb-listening .orb-glow,
        .orb-speaking .orb-glow { opacity: 0.4; }
        .orb-thinking .orb-glow {
          animation: orbPulse 1.1s ease-in-out infinite;
        }
        @keyframes orbPulse {
          0%, 100% { opacity: 0.28; transform: scale(1); }
          50% { opacity: 0.5; transform: scale(1.15); }
        }
      `}</style>
    </div>
  );
}

// ─── SOURCES PILL ─────────────────────────────────────────────────────
function SourcesPill({ sources }) {
  if (!sources || sources.length === 0) return null;
  const shown = sources.slice(0, 5);

  return (
    <div className="sources-pill">
      <div className="sources-pill-favicons">
        {shown.map((s, i) => (
          <img
            key={i}
            src={s.favicon || `https://www.google.com/s2/favicons?domain=${s.domain}&sz=64`}
            alt={s.domain || ""}
            className="sources-pill-favicon"
            style={{ zIndex: shown.length - i }}
          />
        ))}
      </div>
      <span className="sources-pill-count">{sources.length} sources</span>
      <style>{`
        .sources-pill {
          display: flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,0.06);
          border: 1px solid rgba(255,255,255,0.1);
          border-radius: 9999px;
          padding: 6px 14px 6px 8px;
        }
        .sources-pill-favicons {
          display: flex;
        }
        .sources-pill-favicon {
          width: 18px;
          height: 18px;
          border-radius: 9999px;
          border: 1.5px solid #141413;
          margin-left: -6px;
          background: #1a1a1a;
          object-fit: cover;
        }
        .sources-pill-favicon:first-child {
          margin-left: 0;
        }
        .sources-pill-count {
          font-size: 13px;
          color: rgba(242,242,240,0.7);
          white-space: nowrap;
        }
      `}</style>
    </div>
  );
}

// ─── SSE STREAM CONSUMER ──────────────────────────────────────────────
async function consumeSSE(response, onEvent) {
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const parts = buffer.split("\n\n");
    buffer = parts.pop();

    for (const part of parts) {
      const line = part.trim();
      if (!line.startsWith("data:")) continue;
      const jsonStr = line.slice(5).trim();
      if (!jsonStr) continue;
      try {
        const data = JSON.parse(jsonStr);
        onEvent(data);
      } catch (e) {
        console.warn("Failed to parse SSE chunk:", jsonStr);
      }
    }
  }
}

const VOICE_DESC = { diana: "Female voice", autumn: "Female voice", hannah: "Female voice", austin: "Male voice", daniel: "Male voice", troy: "Male voice" }; TONES.forEach((t) => { if (t.desc) VOICE_DESC[t.id] = t.desc; });
const VOICE_SPEEDS = [0.8, 1, 1.1, 1.25, 1.5];

function VoiceDotWave({ state, color }) {
  const ref = useRef(null);
  const stRef = useRef(state);
  const lvRef = useRef(0);
  stRef.current = state;

  useEffect(() => {
    if (state !== "listening") return undefined;
    let stream = null, ac = null, raf = 0, dead = false;
    (async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (dead) { stream.getTracks().forEach((x) => x.stop()); return; }
        const AC = window.AudioContext || window.webkitAudioContext;
        ac = new AC();
        const an = ac.createAnalyser();
        an.fftSize = 256;
        ac.createMediaStreamSource(stream).connect(an);
        const buf = new Uint8Array(an.frequencyBinCount);
        const tick = () => {
          an.getByteTimeDomainData(buf);
          let m = 0;
          for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
          lvRef.current = Math.min(1, m / 50);
          raf = requestAnimationFrame(tick);
        };
        tick();
      } catch (e) {}
    })();
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      if (stream) stream.getTracks().forEach((x) => x.stop());
      if (ac) ac.close().catch(() => {});
    };
  }, [state === "listening"]);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const fit = () => {
      const r = cv.getBoundingClientRect();
      cv.width = Math.max(1, Math.floor(r.width * dpr));
      cv.height = Math.max(1, Math.floor(r.height * dpr));
    };
    fit();
    window.addEventListener("resize", fit);
    let raf = 0, t = 0, amp = 0;
    const draw = () => {
      t += 0.045;
      const s = stRef.current;
      let target = 0;
      if (s === "listening") target = 0.12 + lvRef.current * 0.9;
      else if (s === "speaking") target = 0.35 + 0.3 * Math.abs(Math.sin(t * 2.3));
      else if (s === "thinking") target = 0.12 + 0.08 * Math.sin(t * 3);
      amp += (target - amp) * 0.15;
      const W = cv.width, H = cv.height, mid = H / 2, gap = 6 * dpr;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = color;
      for (let x = gap / 2; x < W; x += gap) {
        const env = 0.5 + 0.5 * Math.sin(x / (22 * dpr) + t * 2) * Math.cos(x / (57 * dpr) - t);
        const h = amp * env * (H / 2 - 2 * dpr);
            ctx.globalAlpha = 0.75; ctx.beginPath(); ctx.arc(x, mid, 1 * dpr, 0, 6.2832); ctx.fill(); ctx.globalAlpha = 1;
        for (let y = 0; y <= h; y += 4 * dpr) {
          ctx.beginPath(); ctx.arc(x, mid - y, 1 * dpr, 0, 6.2832); ctx.fill();
          if (y > 0) { ctx.beginPath(); ctx.arc(x, mid + y, 1 * dpr, 0, 6.2832); ctx.fill(); }
        }
      }
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => { cancelAnimationFrame(raf); window.removeEventListener("resize", fit); };
  }, [color]);

  return <canvas ref={ref} style={{ flex: 1, minWidth: 0, width: "100%", height: 32 }} />;
}

function VoiceDotCloud({ state, color }) {
  const ref = useRef(null);
  const stRef = useRef(state);
  stRef.current = state;
  useEffect(() => {
    const cv = ref.current;
    if (!cv) return undefined;
    const ctx = cv.getContext("2d");
    const dpr = window.devicePixelRatio || 1;
    const S = 46;
    cv.width = S * dpr;
    cv.height = S * dpr;
    const pts = [];
    for (let i = 0; i < 70; i++) {
      pts.push({ a: Math.random() * 6.2832, r: Math.sqrt(Math.random()) * 19, ph: Math.random() * 6.2832, sz: 0.8 + Math.random() * 1.1 });
    }
    let raf = 0, t = 0;
    const draw = () => {
      t += 0.03;
      const s = stRef.current;
      const j = s === "listening" ? 2.6 : s === "speaking" ? 3.2 : s === "thinking" ? 1.6 : 0.6;
      const spin = s === "thinking" ? t * 1.2 : 0;
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.fillStyle = color;
      pts.forEach((p) => {
        const a = p.a + spin;
        const wob = Math.sin(t * 2 + p.ph) * j;
        const x = S / 2 + Math.cos(a) * (p.r + wob);
        const y = S / 2 + Math.sin(a) * (p.r + wob * 0.8);
        ctx.beginPath(); ctx.arc(x * dpr, y * dpr, p.sz * dpr, 0, 6.2832); ctx.fill();
      });
      raf = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(raf);
  }, [color]);
  return <canvas ref={ref} style={{ width: 46, height: 46, flexShrink: 0 }} />;
}

export default function VoiceOverlay({ onClose, onSend }) {
  const [isListening, setIsListening] = useState(false);
  const [isThinking, setIsThinking] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [response, setResponse] = useState("");
  const [spokenCaption, setSpokenCaption] = useState("");
  const [sources, setSources] = useState([]);
  const [showSettings, setShowSettings] = useState(false);
  const [language, setLanguage] = useState("English");
  const [tone, setTone] = useState(TONES[0]); // default: Diana
  const [burst, setBurst] = useState(null);
  const [accent, setAccent] = useState("#7C83DB");
  const [previewingId, setPreviewingId] = useState(null);
  const [ttsError, setTtsError] = useState(null);
  const recognitionRef = useRef(null);
  const abortControllerRef = useRef(null);
  const dailyPitch = useRef(1);
  const transcriptRef = useRef("");
  const audioRef = useRef(null);
  const captionTimerRef = useRef(null);
  /* TALK-LOOP */
  const [chat, setChat] = useState([]);
  const turnRef = useRef(0), hearRef = useRef(null), micOn = useRef(false), echoUntil = useRef(0);
  const setLast = (t) => setChat((c) => [...c.slice(0, -1), { me: false, text: t.replace(/\[\[[^\]]*\]\]|[*#`]/g, "") }]);
  const recordRef = useRef(null); useEffect(() => () => { echoUntil.current = Date.now() + 1500; if (recordRef.current) recordRef.current(); }, [isSpeaking]);

  useEffect(() => {
    setAccent(getDailyAccent());
    dailyPitch.current = getDailyPitchRatio();
  }, []);

  const currentLangCode = LANGUAGES.find((l) => l.label === language)?.code || "en-US";

  const selectTone = (t) => {
    setTone(t);
    setBurst({ color: t.color, id: Date.now() });
    setTimeout(() => { try { previewVoice(t); } catch (e) {} }, 0);
  };

  const playTone = (freq, duration = 100) => { if (window.__stoicMicSound && window.__stoicMicSound("voice", freq)) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq * dailyPitch.current;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.06, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration / 1000);
    } catch (e) {}
  };

  // ─── Real TTS via backend (Groq Orpheus) ──────────────────────────
  // Fetches actual synthesized audio and plays it with a normal <audio>
  // element. Caption is revealed on a timer proportional to audio
  // duration (Orpheus doesn't give per-word boundaries like the browser
  // API did, so this is an approximation — still far better than no
  // sync at all).
  const speak = async (text) => {
        if (!text || !text.trim()) return;
        stopSpeaking();
        const tok = window.__speakTok;
        setTtsError(null);
        setSpokenCaption("");
        setIsThinking(false);
        setIsSpeaking(true);

        const sentences = text.replace(/\s+/g, " ").trim().match(/[^.!?\u2026]+[.!?\u2026]*\s*/g) || [text];
        const chunks = [];
        let cur = "";
        for (const s of sentences) {
          if (s.length > 180) {
            if (cur.trim()) { chunks.push(cur.trim()); cur = ""; }
            (s.match(/.{1,170}(\s|$)/g) || [s]).forEach((x) => { if (x.trim()) chunks.push(x.trim()); });
          } else {
            if (cur && (cur + s).length > 180) { chunks.push(cur.trim()); cur = ""; }
            cur += s;
          }
        }
        if (cur.trim()) chunks.push(cur.trim());
            if (chunks.length && chunks[0].length > 70) { const _m = chunks[0].match(/^(.{25,70}?[,;:.!?])\s+(.+)$/s); if (_m) chunks.splice(0, 1, _m[1], _m[2]); }

        const fetchChunk = async (t2) => {
          const res = await fetch(`${API_BASE}/api/voice/speak`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ text: t2, voice: tone.voice, speed: 1.0 }),
          });
          if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.error || `TTS request failed (${res.status})`);
          }
          return URL.createObjectURL(await res.blob());
        };

        try {
          let said = "";
          let nextP = fetchChunk(chunks[0]);
          for (let i = 0; i < chunks.length; i++) {
            const url = await nextP;
            if (window.__speakTok !== tok) { URL.revokeObjectURL(url); return; }
            nextP = i + 1 < chunks.length ? fetchChunk(chunks[i + 1]) : null;
            if (nextP) nextP.catch(() => {});
            if (!aliveRef.current) return; const audio = new Audio(url);
            audioRef.current = audio;
            try { audio.playbackRate = window.__voiceSpeed || 1; } catch (e) {}
            await new Promise((resolve, reject) => {
              audio.onloadedmetadata = () => {
                if (i === 0) playTone(520, 100);
                const words = chunks[i].split(/\s+/);
                const perWordMs = Math.max(((audio.duration || 1) * 1000) / (window.__voiceSpeed || 1), 400) / words.length;
                let w = 0;
                clearInterval(captionTimerRef.current);
                captionTimerRef.current = setInterval(() => {
                  w += 1;
                  setSpokenCaption((said + " " + words.slice(0, w).join(" ")).trim());
                  if (w >= words.length) clearInterval(captionTimerRef.current);
                }, perWordMs);
              };
              audio.onended = () => { clearInterval(captionTimerRef.current); URL.revokeObjectURL(url); resolve(); };
              audio.onerror = () => { clearInterval(captionTimerRef.current); reject(new Error("Playback failed.")); };
              audio.play().catch(reject);
            });
            said = (said + " " + chunks[i]).trim();
            setSpokenCaption(said);
            if (window.__speakTok !== tok) return;
          }
          setIsSpeaking(false);
          playTone(340, 80);
          setTimeout(() => { try { startRef.current && startRef.current(); } catch (e) {} }, 500);
        } catch (error) {
          if (window.__speakTok !== tok) return;
          console.error("[VoiceOverlay] TTS error:", error);
          setIsSpeaking(false);
          setTtsError(error.message || "Couldn't reach the voice engine.");
        }
      };

      const startStreamSpeak = () => {
  window.__speakTok = (window.__speakTok || 0) + 1;
  const tok = window.__speakTok;
  const q = [];
  let pend = "", acc = "", first = true, ended = false, running = false, said = "", started = false;
  setTtsError(null); setSpokenCaption("");
  const clean = (s) => s
    .replace(/\[\[(?:cite|img):[^\]]*\]\]/g, "")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*`#]+/g, "").replace(/[_|~<>]+/g, " ")
    .replace(/^\s*[-\u2022]\s+/gm, "");
  const fetchChunk = async (t2) => {
    const res = await fetch(`${API_BASE}/api/voice/speak`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: t2, voice: tone.voice, speed: 1.0 }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || `TTS request failed (${res.status})`);
    }
    return URL.createObjectURL(await res.blob());
  };
  const ensure = (it) => { if (it && !it.p) { it.p = fetchChunk(it.t); it.p.catch(() => {}); } };
  const run = async () => {
    if (running) return;
    running = true;
    try {
      let n = 0;
      while (true) {
        if (window.__speakTok !== tok) return;
        if (!q.length) { if (ended) break; await new Promise((r) => setTimeout(r, 40)); continue; }
        const it = q.shift(); ensure(it); ensure(q[0]);
        const url = await it.p;
        if (window.__speakTok !== tok) { URL.revokeObjectURL(url); return; }
        if (!aliveRef.current) return; const audio = new Audio(url);
        audioRef.current = audio;
        try { audio.playbackRate = window.__voiceSpeed || 1; } catch (e) {}
        await new Promise((resolve, reject) => {
          audio.onloadedmetadata = () => {
            if (n === 0) playTone(520, 100);
            const words = it.t.split(/\s+/);
            const perWordMs = Math.max(((audio.duration || 1) * 1000) / (window.__voiceSpeed || 1), 400) / words.length;
            let w = 0;
            clearInterval(captionTimerRef.current);
            captionTimerRef.current = setInterval(() => {
              w += 1;
              setSpokenCaption((said + " " + words.slice(0, w).join(" ")).trim());
              if (w >= words.length) clearInterval(captionTimerRef.current);
            }, perWordMs);
          };
          audio.onended = () => { clearInterval(captionTimerRef.current); URL.revokeObjectURL(url); resolve(); };
          audio.onerror = () => { clearInterval(captionTimerRef.current); reject(new Error("Playback failed.")); };
          audio.play().catch(reject);
        });
        said = (said + " " + it.t).trim();
        setSpokenCaption(said);
        n++;
      }
      if (window.__speakTok !== tok) return;
      setIsSpeaking(false);
      playTone(340, 80);
      setTimeout(() => { try { startRef.current && startRef.current(); } catch (e) {} }, 500);
    } catch (error) {
      if (window.__speakTok !== tok) return;
      console.error("[VoiceOverlay] TTS error:", error);
      setIsSpeaking(false);
      setTtsError(error.message || "Couldn't reach the voice engine.");
    }
  };
  const emit = (t) => {
    if (!/[\p{L}\p{N}]/u.test(t)) return;
    const it = { t };
    q.push(it);
    if (q.length <= 2) ensure(it);
    if (!started) { started = true; setIsThinking(false); setIsSpeaking(true); }
    run();
  };
  const flush = () => { if (acc) { emit(acc); acc = ""; } first = false; };
  const add = (s) => {
    s = s.trim(); if (!s) return;
    acc = (acc + " " + s).trim();
    if (acc.length >= (first ? 12 : 60)) flush();
  };
  return {
    feed: (tk) => {
      pend += tk;
      let hold = -1;
      const o = pend.lastIndexOf("[[");
      if (o > -1 && pend.indexOf("]]", o) === -1) hold = o;
      else if (pend.endsWith("[")) hold = pend.length - 1;
      else { const lw = pend.match(/\S*$/)[0]; if (/^https?:/i.test(lw)) hold = pend.length - lw.length; }
      const tail = hold === -1 ? "" : pend.slice(hold);
      let head = clean(hold === -1 ? pend : pend.slice(0, hold));
      let m;
      while ((m = head.match(/^[\s\S]*?(?:[.!?\u2026]["')\]]*\s|\n)/))) {
        add(m[0]); head = head.slice(m[0].length);
      }
      if (head.length > 220) { const k = head.lastIndexOf(" ", 180); if (k > 40) { add(head.slice(0, k)); head = head.slice(k + 1); } }
      pend = head + tail;
    },
    end: () => {
      clean(pend).split(/\n+/).forEach(add);
      pend = "";
      flush();
      ended = true;
      if (!started) setIsThinking(false);
      run();
    },
  };
};
          const stopSpeaking = () => { window.__speakTok = (window.__speakTok || 0) + 1;
    clearInterval(captionTimerRef.current);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
    setIsSpeaking(false);
  };

  // Preview button in Settings — lets you actually hear a voice before
  // committing to it, since Groq doesn't publish tonal descriptions.
  const previewVoice = async (t) => {
    if (previewingId) return;
    setPreviewingId(t.id);
    try {
      const res = await fetch(`${API_BASE}/api/voice/speak`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: `Hi, I'm ${t.label}. How are you?`,
          voice: t.voice,
          speed: 1.0,
        }),
      });
      if (!res.ok) { const _e = await res.text().catch(() => ""); throw new Error("Preview failed (" + res.status + ") " + _e.slice(0, 120)); }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const audio = new Audio(url);
      audio.onended = () => {
        setPreviewingId(null);
        URL.revokeObjectURL(url);
      };
      await audio.play();
    } catch (e) {
      console.error("[VoiceOverlay] preview error:", e); setTtsError(String((e && e.message) || e));
      setPreviewingId(null);
    }
  };

  const whisperRef = useRef(null);
      const whisperListen = async () => {
        if (whisperRef.current) return;
        let stream = null, ac = null, raf = 0;
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          ac = new (window.AudioContext || window.webkitAudioContext)();
          const an = ac.createAnalyser();
          an.fftSize = 256;
          ac.createMediaStreamSource(stream).connect(an);
          const buf = new Uint8Array(an.fftSize);
          const rec = new MediaRecorder(stream);
          const chunks = [];
          let spoke = false, stopped = false, cancelled = false, lastVoice = Date.now();
          rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
          const finish = () => { if (stopped) return; stopped = true; cancelAnimationFrame(raf); try { rec.stop(); } catch (e) {} };
          rec.onstop = async () => {
            try { stream.getTracks().forEach((x) => x.stop()); } catch (e) {}
            try { ac.close(); } catch (e) {}
            whisperRef.current = null;
            setIsListening(false);
            if (cancelled) return;
            const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
            if (!spoke || blob.size < 1500) { setTtsError("Didn't catch that. Tap the mic and try again."); return; }
            setIsThinking(true);
            try {
              const fd = new FormData();
              fd.append("audio", blob, "voice.webm");
              fd.append("language", String(currentLangCode || ""));
              const r = await fetch(`${API_BASE}/api/transcribe`, { method: "POST", body: fd });
              const j = await r.json();
              if (!r.ok) throw new Error(j.error || "failed");
              const text = String(j.text || "").trim();
              if (!text) { setIsThinking(false); setTtsError("Didn't catch that. Tap the mic and try again."); return; }
              setTranscript(text);
              transcriptRef.current = text;
              handleSendVoice(text);
            } catch (e) {
              console.error("Voice transcription failed:", e);
              setIsThinking(false);
              setTtsError("Voice transcription failed: " + ((e && e.message) || e));
            }
          };
          whisperRef.current = { stop: finish, cancel: () => { cancelled = true; finish(); } };
          setTtsError(null); setTranscript(""); transcriptRef.current = "";
          rec.start();
          setIsListening(true);
          playTone(880);
          const tick = () => {
            if (!aliveRef.current) { cancelled = true; finish(); return; }
            an.getByteTimeDomainData(buf);
            let m = 0;
            for (let i = 0; i < buf.length; i++) m = Math.max(m, Math.abs(buf[i] - 128));
            const now = Date.now();
            if (m > 14) { spoke = true; lastVoice = now; }
            if (spoke && now - lastVoice > 1000) { finish(); return; }
            if (!spoke && now - lastVoice > 9000) { finish(); return; }
            raf = requestAnimationFrame(tick);
          };
          tick();
        } catch (e) {
          console.error("Mic error:", e);
          whisperRef.current = null;
          try { if (stream) stream.getTracks().forEach((x) => x.stop()); } catch (e2) {}
          setIsListening(false);
          setTtsError("Microphone blocked. Allow mic permission for this site.");
        }
      };

      /* ONE-EAR */
  const cutIn = () => {
    turnRef.current += 1;
    try { abortControllerRef.current && abortControllerRef.current.abort(); } catch (e) {}
    stopSpeaking();
    setIsThinking(false);
  };
  const live = useRef({});
  const mem = useRef({}).current;
  useEffect(() => { live.current = { busy: isSpeaking || isThinking, speaking: isSpeaking, send: handleSendVoice, cut: cutIn }; });

  const record = () => {
    const parts = [];
    const mr = new MediaRecorder(mem.stream);
    mr.ondataavailable = (ev) => parts.push(ev.data);
    mr.start(200);
    mem.mr = mr; mem.parts = parts; mem.since = Date.now();
  };

  const write = async (blob) => {
    mem.jobs += 1;
    try {
      const fd = new FormData();
      fd.append("audio", blob, "voice.webm");
      fd.append("language", currentLangCode);
      const r = await fetch(`${API_BASE}/api/transcribe`, { method: "POST", body: fd, signal: AbortSignal.timeout(8000) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error || "status " + r.status);
      const t = String(j.text || "").trim();
      if (t && !/^\W*(you|thank you|thanks|thanks for watching)\W*$/i.test(t)) mem.text = (mem.text + " " + t).trim();
    } catch (e) { setTtsError("Transcription failed: " + e.message); }
    mem.jobs -= 1;
    if (!mem.jobs && !mem.talking && mem.text && micOn.current) {
      const said = mem.text;
      mem.text = "";
      setTranscript(said);
      live.current.send(said);
    }
  };

  const tick = () => {
    mem.an.getByteTimeDomainData(mem.data);
    const level = Math.sqrt(mem.data.reduce((s, v) => s + (v - 128) * (v - 128), 0) / mem.data.length) / 128;
    const need = live.current.speaking ? Math.max(0.07, mem.floor * 4) : Math.max(0.025, mem.floor * 3);
    const now = Date.now();
    if (level > need) { mem.loud += 1; mem.last = now; } else { mem.loud = 0; if (!mem.talking) mem.floor = mem.floor * 0.95 + level * 0.05; }
    if (!mem.talking && mem.loud >= (live.current.speaking ? 6 : 3)) {
      mem.talking = true; mem.began = now;
      if (live.current.speaking) live.current.cut();
      setTtsError(null); setTranscript("...");
    } else if (mem.talking && now - mem.last > 1200) {
      mem.talking = false;
      const mr = mem.mr, parts = mem.parts, long = mem.last - mem.began > 250;
      mr.onstop = () => { if (long) write(new Blob(parts, { type: mr.mimeType })); };
      mr.stop();
      record();
    } else if (!mem.talking && !mem.loud && now - mem.since > 4000) {
      mem.mr.stop();
      record();
    }
  };

  const closeMic = () => {
    clearInterval(mem.timer);
    try { if (mem.mr && mem.mr.state !== "inactive") { mem.mr.onstop = null; mem.mr.stop(); } } catch (e) {}
    if (mem.stream) mem.stream.getTracks().forEach((t) => t.stop());
    if (mem.ac) mem.ac.close().catch(() => {});
    mem.stream = null; mem.ac = null;
  };
  useEffect(() => () => { micOn.current = false; closeMic(); }, []);

  const startListening = async () => {
    if (micOn.current) return;
    micOn.current = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
      if (!micOn.current || !aliveRef.current) { stream.getTracks().forEach((t) => t.stop()); return; }
      const ac = new (window.AudioContext || window.webkitAudioContext)();
      const an = ac.createAnalyser();
      an.fftSize = 512;
      ac.createMediaStreamSource(stream).connect(an);
      Object.assign(mem, { stream, ac, an, data: new Uint8Array(an.fftSize), floor: 0.008, loud: 0, talking: false, last: 0, jobs: 0, text: "" });
      record();
      mem.timer = setInterval(tick, 50);
      setIsListening(true);
      playTone(880);
    } catch (e) { micOn.current = false; setTtsError("Microphone blocked."); }
  };

  const stopListening = () => {
    micOn.current = false;
    closeMic();
    setIsListening(false);
    playTone(440);
  };

  const handleSendVoice = async (text) => {
    /* ONE-ANSWER */
    if (!text.trim()) return;
    byeRef.current = /\b(bye|goodbye|good night|see you)\b/i.test(text) && text.length < 40;
    stopSpeaking();
    const turn = ++turnRef.current;
    setIsThinking(true);
    setTtsError(null);
    const giveUp = setTimeout(() => { if (turnRef.current === turn) { setIsThinking(false); setTtsError("No reply came back. Say it again."); } }, 25000);
    window.__voiceReply = (reply) => {
      clearTimeout(giveUp);
      if (turnRef.current !== turn || !aliveRef.current) return;
      const clean = reply.replace(/```[\s\S]*?```|\[\[[^\]]*\]\]|\u3010[^\u3011]*\u3011|https?:\/\/\S+/g, "").replace(/[*#`_|~<>]+/g, " ").trim();
      if (!clean) { setIsThinking(false); return; }
      setResponse(clean);
      window.__voiceExchanged = true;
      speak(clean.length > 500 ? clean.slice(0, clean.lastIndexOf(".", 500) + 1 || 500) : clean);
    };
    playTone(660, 80);
    if (onSend) { try { onSend(text, { mode: "balanced", force: true }); } catch (e) { setTtsError(e.message); } }
  };

  useEffect(() => {
    return () => {
      stopSpeaking();
      abortControllerRef.current?.abort();
      recognitionRef.current?.stop();
    };
  }, []);

  const orbState = isSpeaking ? "speaking" : isThinking ? "thinking" : isListening ? "listening" : "idle";

  const [menuOpen, setMenuOpen] = useState(false);
  const [speed, setSpeed] = useState(typeof window !== "undefined" && window.__voiceSpeed ? window.__voiceSpeed : 1);
  const [box, setBox] = useState(null);
      const [docked, setDocked] = useState(false);
      useEffect(() => { const _t = setTimeout(() => setDocked(true), 60); return () => clearTimeout(_t); }, []);
      useEffect(() => {
        const hid = [];
        const hide = (n) => {
          if (!n || n.dataset.vhid) return;
          n.dataset.vhid = "1";
          hid.push([n, n.style.opacity, n.style.transition, n.style.pointerEvents]);
          n.style.transition = "opacity .35s ease";
          n.style.opacity = "0";
          n.style.pointerEvents = "none";
        };
        const run = () => {
          const line = String(window.__stoicHomeLine || "").trim();
          if (line) document.querySelectorAll("h1,h2,h3,p,span").forEach((n) => { if (n.textContent.trim() === line) hide(n); });
          document.querySelectorAll(".stoic-suggest").forEach(hide);
        };
        run();
        const id = setInterval(run, 400);
        return () => {
          clearInterval(id);
          hid.forEach((a) => { a[0].style.opacity = a[1]; a[0].style.transition = a[2]; a[0].style.pointerEvents = a[3]; delete a[0].dataset.vhid; });
        };
      }, []);
  const [persona, setPersona] = useState(typeof window !== "undefined" && window.__voicePersona ? window.__voicePersona : "Assistant");
  const startRef = useRef(null);
  const aliveRef = useRef(true);
  const menuRef = useRef(null);
  startRef.current = () => { if (aliveRef.current) startListening(); };

  const exitVoice = () => {
    /* HARD-STOP */ aliveRef.current = false;
    turnRef.current += 1;
    window.speechSynthesis && window.speechSynthesis.cancel();
        try { if (window.__voiceExchanged) showCallFeedback(); window.__voiceExchanged = false; } catch (e) {}
        try { whisperRef.current && whisperRef.current.cancel(); } catch (e) {}
    stopSpeaking();
    const r = recognitionRef.current;
    if (r) { r.onend = null; r.onresult = null; r.onerror = null; try { r.abort(); } catch (e) {} }
    transcriptRef.current = "";
    try { abortControllerRef.current && abortControllerRef.current.abort(); } catch (e) {}
    onClose && onClose();
  };

  const byeRef = useRef(false);
  const byeHeard = useRef(false);
  useEffect(() => { window.__voiceOpen = true; return () => { window.__voiceOpen = false; }; }, []);
  useEffect(() => {
    if (!byeRef.current) return undefined;
    if (isSpeaking) { byeHeard.current = true; return undefined; }
    const t = setTimeout(exitVoice, byeHeard.current ? 1200 : 12000);
    return () => clearTimeout(t);
  }, [isSpeaking, isThinking]);

  const spokeRef = useRef(false);
  useEffect(() => {
    if (isSpeaking) { spokeRef.current = true; return undefined; }
    if (!spokeRef.current || isThinking || isListening || (typeof byeRef !== 'undefined' && byeRef.current)) return undefined;
    const t = setTimeout(() => { spokeRef.current = false; try { startRef.current && startRef.current(); } catch (e) {} }, 900);
    return () => clearTimeout(t);
  }, [isSpeaking, isThinking, isListening]);

  const onMic = () => {
    if (isSpeaking || isThinking) { cutIn(); return; }
    if (micOn.current) stopListening(); else startListening();
  };

  useEffect(() => {
    aliveRef.current = true;
    const t = setTimeout(() => { try { startRef.current && startRef.current(); } catch (e) {} }, 400);
    return () => { aliveRef.current = false; clearTimeout(t); };
  }, []);

  useEffect(() => {
    const calc = () => {
      const e2 = document.getElementById("search-box");
      if (!e2) { setBox(null); return; }
      if (e2.style.visibility !== "hidden") e2.style.visibility = "hidden";
      const r = e2.getBoundingClientRect();
      const nb = { left: Math.round(r.left), top: Math.round(r.top), width: Math.round(r.width), height: Math.round(r.height) };
      setBox((p) => (p && p.left === nb.left && p.top === nb.top && p.width === nb.width && p.height === nb.height ? p : nb));
    };
    calc();
    const id = setInterval(calc, 250);
    window.addEventListener("resize", calc);
    return () => {
      clearInterval(id);
      window.removeEventListener("resize", calc);
      const e3 = document.getElementById("search-box");
      if (e3) e3.style.visibility = "";
    };
  }, []);

  useEffect(() => {
    const key = (e) => { if (e.key === "Escape") { if (menuOpen) setMenuOpen(false); else exitVoice(); } };
    const down = (e) => { if (menuOpen && menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false); };
    document.addEventListener("keydown", key);
    document.addEventListener("mousedown", down);
    return () => { document.removeEventListener("keydown", key); document.removeEventListener("mousedown", down); };
  }, [menuOpen]);

  const el = typeof document !== "undefined" ? document.getElementById("search-box") : null;
  let BG = "#0B0B0D";
  if (el) {
    const c = getComputedStyle(el).backgroundColor;
    if (c && c !== "transparent" && !/rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(c)) BG = c;
  }
  const TXT = "#F2F2F0";
  const MUT = "rgba(242,242,240,0.55)";
  const LINE = "rgba(255,255,255,0.12)";
  const HOV = "rgba(255,255,255,0.07)";
  const DOT = "#8a8a8f";
  const PILL = "rgba(255,255,255,0.08)";

  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const W = box ? box.width : Math.min(760, vw - 32);
  const L = box ? box.left : Math.max(16, (vw - W) / 2);
  const B = box ? vh - (box.top + box.height / 2 + 27) : 28;
      const DOCK = 22;
      const lift = Math.max(0, B - DOCK);

  const statusLabel = orbState === "listening" ? "Listening..." : orbState === "thinking" ? "Thinking..." : orbState === "speaking" ? "Speaking..." : "Say something...";
  const sub = ttsError || (isListening ? transcript : "");

  const ibtn = { width: 28, height: 28, borderRadius: "50%", border: "none", background: "transparent", color: TXT, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 };
  const selS = { background: PILL, color: TXT, border: "none", borderRadius: 8, padding: "5px 8px", fontSize: 13, outline: "none", cursor: "pointer" };
  const rowS = { display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10 };

  return createPortal(
    <div style={{ position: "fixed", left: L, width: W, bottom: DOCK, zIndex: 9000, transform: docked ? "translateY(0)" : "translateY(-" + lift + "px)", transition: "transform .55s cubic-bezier(.22,1,.36,1)" }} onClick={(e) => e.stopPropagation()}>
      {false ? (
        <div style={{ display: "flex", flexDirection: "column-reverse", maxHeight: "50vh", overflowY: "auto", background: BG, color: TXT, borderRadius: 18, border: "1px solid " + LINE, padding: 14, marginBottom: 8 }}>
          {[...chat].reverse().map((m, i) => (
            <div key={chat.length - i} style={{ alignSelf: m.me ? "flex-end" : "flex-start", maxWidth: "85%", margin: "5px 0", padding: m.me ? "8px 14px" : "4px 2px", borderRadius: 16, background: m.me ? PILL : "transparent", fontSize: 15, lineHeight: 1.55 }}>{m.text}</div>
          ))}
        </div>
      ) : null}
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 8px", minHeight: 46 }}>
        <div style={{ position: "relative", width: 46, height: 46, flexShrink: 0 }}><div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", pointerEvents: "none" }}><VoiceOrb state={orbState} size={110} color={DOT} /></div></div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, color: MUT }}>{statusLabel}</div>
          {sub ? <div style={{ fontSize: 12, color: MUT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", maxWidth: Math.max(160, W - 90) }}>{sub}</div> : null}
        </div>
      </div>
      <div style={{ position: "relative", height: 54, display: "flex", alignItems: "center", gap: 10, padding: "0 10px", borderRadius: 28, background: BG, border: "1px solid " + LINE }}>
        <div ref={menuRef} style={{ position: "relative", flexShrink: 0 }}>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Voice settings"
            style={{ display: "flex", alignItems: "center", gap: 6, padding: "7px 12px", borderRadius: 999, border: "none", background: PILL, color: TXT, fontSize: 14, cursor: "pointer" }}
          >
            <span>{tone.label + " \u00b7 " + persona}</span>
            <ChevronDown size={14} />
          </button>
          {menuOpen && (
            <div style={{ position: "absolute", left: 0, bottom: "calc(100% + 12px)", width: 300, maxHeight: Math.max(220, Math.min(360, vh - 130)), display: "flex", flexDirection: "column", background: BG, border: "1px solid " + LINE, borderRadius: 16, boxShadow: "0 10px 30px rgba(0,0,0,0.25)", overflow: "hidden" }}>
              <div style={{ padding: "10px 14px 4px", fontSize: 12, color: MUT }}>Voice</div>
              <div style={{ overflowY: "auto", padding: "0 6px 6px" }}>
                {TONES.map((t) => {
                  const active = tone.id === t.id;
                  return (
                    <div key={t.id} onClick={() => selectTone(t)} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 10px", borderRadius: 10, cursor: "pointer", background: active ? HOV : "transparent" }}>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 14, color: TXT }}>{t.label}</div>
                        <div style={{ fontSize: 12, color: MUT }}>{VOICE_DESC[t.id] || ""}</div>
                      </div>
                      <button onClick={(e) => { e.stopPropagation(); previewVoice(t); }} disabled={!!previewingId} aria-label={"Preview " + t.label} style={{ ...ibtn, opacity: previewingId ? 0.4 : 1 }}>
                        <Play size={13} />
                      </button>
                      {active ? <Check size={15} style={{ color: TXT }} /> : null}
                    </div>
                  );
                })}
              </div>
              <div style={{ borderTop: "1px solid " + LINE, padding: "10px 14px", display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={rowS}>
                  <span style={{ fontSize: 13, color: TXT }}>Language</span>
                  <select value={language} onChange={(e) => setLanguage(e.target.value)} style={selS}>
                    {LANGUAGES.map((l) => (<option key={l.label} value={l.label}>{l.label}</option>))}
                  </select>
                </label>
                <label style={rowS}>
                  <span style={{ fontSize: 13, color: TXT }}>Personality</span>
                  <select value={persona} onChange={(e) => { setPersona(e.target.value); window.__voicePersona = e.target.value; }} style={selS}>
                    {["Assistant", "Friendly", "Professional", "Storyteller", "Coach"].map((p) => (<option key={p} value={p}>{p}</option>))}
                  </select>
                </label>
                <label style={rowS}>
                  <span style={{ fontSize: 13, color: TXT }}>Speed</span>
                  <select
                    value={speed}
                    onChange={(e) => {
                      const v = parseFloat(e.target.value) || 1;
                      setSpeed(v);
                      window.__voiceSpeed = v;
                      if (audioRef.current) audioRef.current.playbackRate = v;
                    }}
                    style={selS}
                  >
                    {VOICE_SPEEDS.map((s) => (<option key={s} value={s}>{s + "x"}</option>))}
                  </select>
                </label>
              </div>
            </div>
          )}
        </div>
        <VoiceDotWave state={orbState} color={DOT} />
        <button
          onClick={onMic}
          aria-label={isListening ? "Stop listening" : "Start listening"}
          style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: isListening ? "rgba(255,255,255,0.16)" : "transparent", color: TXT, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
        >
          <Mic size={19} />
        </button>
        <button
          onClick={exitVoice}
          aria-label="End voice mode"
          title="End voice mode"
          style={{ width: 36, height: 36, borderRadius: "50%", border: "none", background: TXT, color: "#141413", display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", flexShrink: 0 }}
        >
          <Square size={13} fill="currentColor" />
        </button>
      </div>
    </div>,
    document.body
  );
}
