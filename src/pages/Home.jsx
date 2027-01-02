import StoicFace from '../components/StoicFace.jsx';
import SideCanvas from '../components/SideCanvas';
import IncognitoHat from '../components/IncognitoHat.jsx';
import confirmDeleteChat from '../components/ConfirmDeleteModal.jsx';
import StoicSkull from '../components/StoicSkull';
import { saveThinking, rehydrate } from '../lib/thinkingStore.js';
import BuildMessage from '../components/BuildMessage';
import { buildFileSteps, fileStepsSeconds } from '../lib/fileSteps';
import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { conversationsApi, projectsApi } from '../api/conversations';
import MessageBubble from '../components/MessageBubble';
import SearchBox from '../components/SearchBox';
import ThinkingPanel from '../components/ThinkingPanel';
import StoicThinking from '../components/StoicThinking';

import ChatTopBar from '../components/ChatTopBar';
import Disclaimer from '../components/Disclaimer';
import VoiceOverlay from '../components/VoiceOverlay';
import SourcesPanel from '../components/SourcesPanel';
import { useActiveMessageTracking } from '../components/ConversationNavigator';
const ConversationNavigator = () => null; /* ticks removed */
import { ChevronDown, Image, Pencil } from 'lucide-react';
import { BookOpen as SgBook, Palette as SgPalette, Gamepad2 as SgGame, FlaskConical as SgFlask, Briefcase as SgCase, Calculator as SgCalc, Dumbbell as SgGym, Globe as SgGlobe, Sparkles as SgSpark } from 'lucide-react';
import ScrollDownButton from '../components/ScrollDownButton';
import { useNavigate } from 'react-router-dom';
import getDailyQuote from '../utils/getDailyQuote';
import buildComputerScenes from '../components/buildComputerScenes.jsx';
import StoicComputerPanel from '../components/StoicComputerPanel';

const API_BASE = 'http://localhost:3001';

async function fetchSessionTitle(id) {
  const find = (list) => {
    const arr = Array.isArray(list) ? list : ((list && (list.sessions || list.conversations || list.data)) || []);
    const s = Array.isArray(arr) ? arr.find((x) => x && String(x.id) === String(id)) : null;
    return (s && s.title) || '';
  };
  try {
    const fn = conversationsApi && (conversationsApi.list || conversationsApi.getAll || conversationsApi.fetchAll || conversationsApi.getSessions);
    if (typeof fn === 'function') { const t = find(await fn.call(conversationsApi)); if (t) return t; }
  } catch (e) {}
  try {
    const r = await fetch(API_BASE + '/api/conversations');
    if (r.ok) return find(await r.json());
  } catch (e) {}
  return '';
}

function makeSessionId() {
  if (window.crypto?.randomUUID) return window.crypto.randomUUID();
  return `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

const SuggestCards = () => null; /* removed */
import ManusHome from '../components/ManusHome';
import '../components/selectionPopup.js';
const SG_POOL = [
  { Icon: SgBook, items: ["Break down how neural networks learn", "Teach me SQL joins with simple examples", "Explain how GPS finds your location", "How do vaccines train the immune system?", "Explain blockchain like I am 12"] },
  { Icon: SgPalette, items: ["Create an image of a lion at golden hour", "Create an image of an astronaut on a quiet beach", "Create an image of a cozy cabin in a snowstorm", "Create an image of a neon city street in the rain"] },
  { Icon: SgGame, items: ["Build me a racing game", "Build a landing page for a coffee shop", "Build a simple calculator app", "Build me a spy stealth game"] },
  { Icon: SgFlask, items: ["Biology research: how does CRISPR gene editing work?", "Molecule builder: caffeine", "Biology research: why do bacteria become resistant to antibiotics?", "Molecule builder: glucose"] },
  { Icon: SgCase, items: ["Find fresh junior jobs with direct apply links", "Prepare me for a data science interview", "Write a cover letter for an AI engineer role", "What skills should I learn for an AI career?", "Plan a 90-day roadmap to become an AI engineer"] },
  { Icon: SgCalc, items: ["Solve step by step: 2x + 7 = 31", "Solve step by step: derivative of x squared times sin x", "Explain the Pythagorean theorem with a real-life example", "Make a monthly budget plan I can follow", "Plan a 30-day study schedule for exams"] },
  { Icon: Pencil, items: ["Write a short poem about the sea", "Help me write a polite follow-up email to a recruiter", "Rewrite my LinkedIn bio to sound confident"] },
  { Icon: SgGym, items: ["Plan a 4-week beginner home workout", "Reset my focus in 5 minutes", "Plan a simple weekly meal prep", "Give me a 10-minute morning routine", "Plan a weekly balanced diet with a grocery list", "Build a 4-week fat-loss workout and meal plan", "Make me a 7-day healthy meal plan"] },
  { Icon: SgGlobe, items: ["What's the latest AI news today?", "Give me today's world news", "What happened in tech this week?", "Plan a 5-day trip to Japan with a budget"] },
  { Icon: SgSpark, items: ["Tell me a surprising fact about space", "Give me a riddle to solve", "Suggest three movies for tonight", "Teach me a simple magic trick"] },
];

function pickSuggestions() {
  const cats = SG_POOL.slice().sort(() => Math.random() - 0.5).slice(0, 3);
  return cats.map((c) => ({ Icon: c.Icon, text: c.items[Math.floor(Math.random() * c.items.length)] }));
}

function SuggestionRows({ onSelect }) {
  const [rows] = useState(pickSuggestions);
  return (
    <div className="sg-wrap">
      {rows.map((r, i) => {
        const Icon = r.Icon;
        return (
          <button
            key={r.text}
            className="sg-row"
            style={{ animationDelay: (0.25 + i * 0.22) + 's' }}
            onClick={() => onSelect && onSelect(r.text)}
          >
            <Icon size={16} strokeWidth={1.8} />
            <span>{r.text}</span>
          </button>
        );
      })}
      <style>{`
        .sg-wrap { width: 100%; display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 0 14px; text-align: left; }
        .sg-row { display: flex; align-items: center; gap: 12px; padding: 9px 12px; background: transparent; border: none; border-radius: 10px; color: #D6D6D2; font-size: 14.5px; cursor: pointer; opacity: 0; animation: sg-in 0.45s ease forwards; text-align: left; }
        .sg-row svg { color: #8A8A8E; flex-shrink: 0; }
        .sg-row:hover { background: rgba(255,255,255,0.06); color: #FFFFFF; }
        @keyframes sg-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        @media (prefers-reduced-motion: reduce) { .sg-row { animation: none; opacity: 1; } }
      `}</style>
    </div>
  );
}

const QUICK_ACTIONS = [
  { icon: Image, label: 'Create an image', prompt: 'Generate an image based on this description: ' },
  { icon: Pencil, label: 'Write or edit', prompt: 'Help me write or edit: ' },
];

function QuickActionPills({ onSelect }) {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3 w-full">
      {QUICK_ACTIONS.map((item) => {
        const Icon = item.icon;
        return (
          <button
            key={item.label}
            onClick={() => onSelect(item.prompt)}
            className="flex items-center gap-2 rounded-full px-4 py-2 border transition-colors"
            style={{ borderColor: '#2a2a2a', backgroundColor: 'transparent', color: '#c9c9c6' }}
            onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = '#1a1a1a'; e.currentTarget.style.color = '#F2F2F0'; }}
            onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = '#c9c9c6'; }}
          >
            <Icon size={15} />
            <span className="text-[14px] font-medium">{item.label}</span>
          </button>
        );
      })}
    </div>
  );
}

const BK = (sid) => 'stoic_builds_' + sid
const qk = (s) => { s = String(s || '').trim().slice(0, 200); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return String(h) }
function readBuilds(sid) { try { return JSON.parse(localStorage.getItem(BK(sid)) || '{}') } catch (_e) { return {} } }
function withBuilds(sid, list) {
  const store = readBuilds(sid)
  let lastIdx = -1
  const out = list.map((m, i) => {
    if (!m || m.role !== 'assistant' || m.build) return m
    const q = list[i - 1]
    if (!q || q.role !== 'user') return m
    const hit = store[qk(q.content || q.text)]
    if (!hit) return m
    lastIdx = i
    return { ...m, ...hit }
  })
  if (lastIdx >= 0 && out[lastIdx].build) out[lastIdx] = { ...out[lastIdx], build: { ...out[lastIdx].build, autoOpen: true } }
  return out
}
let LM_RAW = null, LM_LIST = []
function sessionList() { const raw = localStorage.getItem('stoic_sessions') || '[]'; if (raw !== LM_RAW) { LM_LIST = JSON.parse(raw); LM_RAW = raw } return LM_LIST }
function localMsgs(id) { try { const s = sessionList().find((x) => x && x.id === id); const l = s && s.messages; return l && l.length ? l.map((m) => ({ ...m, streaming: false })) : null } catch (e) { return null } }
export default function Home({ activeTab, setActiveTab, openSession, onSessionChange, newChatTick }) {
  const navigate = useNavigate();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const [selectedModel, setSelectedModel] = useState('openai/gpt-oss-120b');
  const [incognito, setIncognito] = useState(false);
  const messagesEndRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const [showScrollButton, setShowScrollButton] = useState(false);
  const [userName, setUserName] = useState('there');
  const abortControllerRef = useRef(null);
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [sessions, setSessions] = useState([]);
  const [currentSessionId, setCurrentSessionId] = useState(() => makeSessionId());
  const [chatTitleInfo, setChatTitleInfo] = useState({ id: '', title: '' });
  useEffect(() => {
    if (!currentSessionId || messages.length === 0) return undefined;
    if (messages.some((m) => m.streaming)) return undefined;
    let dead = false;
    const delays = chatTitleInfo.id === currentSessionId ? [0] : [0, 2500, 6000];
    const timers = delays.map((d) => setTimeout(async () => {
      const t = await fetchSessionTitle(currentSessionId);
      if (!dead && t) setChatTitleInfo((prev) => ((prev.id === currentSessionId && prev.title === t) ? prev : { id: currentSessionId, title: t }));
    }, d));
    return () => { dead = true; timers.forEach(clearTimeout); };
  }, [currentSessionId, messages.length, messages.some((m) => m.streaming)]);
  const [opening, setOpening] = useState(() => { try { return !!localStorage.getItem('stoic_last_session') && !new URLSearchParams(window.location.search).get('session'); } catch (e) { return false; } });
  const chatCache = useRef(window.__stoicChatCache || (window.__stoicChatCache = new Map())); const curSidRef = useRef(currentSessionId); curSidRef.current = currentSessionId;
  const instantRef = useRef(false); const runIdRef = useRef(0); const aliveRef = useRef(true); const messagesRef = useRef([]); messagesRef.current = messages; const tickRef = useRef(newChatTick); useEffect(() => { aliveRef.current = true; return () => { aliveRef.current = false; try { const m = messagesRef.current; if (m && m.length && !String(m[0].id).startsWith('load-err-') && !String(m[0].id).startsWith('empty-')) chatCache.current.set(curSidRef.current, m); } catch (e) {} }; }, []); useEffect(() => { if (newChatTick !== tickRef.current) { tickRef.current = newChatTick; newChat(); } }, [newChatTick]); useEffect(() => { const sid = currentSessionId; if (!(window.__stoicOrphans && window.__stoicOrphans[sid]) || !messages.some((m) => m && m.streaming)) return undefined; const t = setInterval(() => { const c = chatCache.current.get(curSidRef.current); if (c && c !== messagesRef.current) setMessages(c); }, 250); return () => clearInterval(t); }, [currentSessionId, messages.some((m) => m && m.streaming)]);

  const [deepResearchEnabled, setDeepResearchEnabled] = useState(false);
  const [codeAnalysisEnabled, setCodeAnalysisEnabled] = useState(false);

  const [panelOpen, setPanelOpen] = useState(false);
  /* stoic-one-canvas */ useEffect(() => { if (panelOpen) { window.__stoicSwapUntil = Date.now() + 500; window.dispatchEvent(new CustomEvent('stoic:close-file')); } }, [panelOpen]);
  useEffect(() => { const h = () => { window.__stoicSwapUntil = Date.now() + 500; setPanelOpen(false); }; window.addEventListener('stoic:close-panel', h); return () => window.removeEventListener('stoic:close-panel', h); }, []);
  const [panelTab, setPanelTab] = useState('sources');
  const [panelSources, setPanelSources] = useState([]);
  const [panelImages, setPanelImages] = useState([]);
  const [focusedItem, setFocusedItem] = useState(null);
  const [panelMode, setPanelMode] = useState('manual');

  const [computerOpen, setComputerOpen] = useState(false);

  const lastMsg = messages[messages.length - 1]; window.__stoicInChat = messages.length > 0 || opening; useEffect(() => () => { window.__stoicInChat = false; }, []);
  const isLastStreaming = lastMsg?.role === 'assistant' && lastMsg.streaming;
  const computerScenes = lastMsg?.role === 'assistant'
    ? buildComputerScenes(lastMsg.steps || [], lastMsg.sources || [], lastMsg.content || '', lastMsg.images || [])
    : [];
  const liveStep = computerScenes.length > 0
    ? computerScenes[computerScenes.length - 1]?.label
    : null;
  useEffect(() => {
    setComputerOpen(false);
  }, [lastMsg?.id]);
  const isLivePanel = panelMode === 'live' && lastMsg?.role === 'assistant';
  const panelStepsToShow = isLivePanel ? (lastMsg.steps || []) : [];
  const panelStreamingToShow = isLivePanel ? !!lastMsg.streaming : false;
  const panelSourcesToShow = isLivePanel ? (lastMsg.sources || []) : panelSources;
  const panelImagesToShow = isLivePanel ? (lastMsg.images || []) : panelImages;

  const messageRefs = useRef({});
  const [activeMsgId, setActiveMsgId] = useState(null);
  useActiveMessageTracking(scrollContainerRef, messageRefs, setActiveMsgId);
  const handleJumpToMessage = (id) => {
    setActiveMsgId(id);
    clearInterval(pinRef.current); messageRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const openSourcesPanel = (sources, images) => {
    setPanelMode('manual');
    setPanelMode('static'); /* stoic-pin-sources */ setPanelSources(sources || []); setPanelImages(images || []); setPanelTab('sources'); setFocusedItem(null); setPanelOpen(true);
  };
  const openImagesPanel = (sources, images) => {
    setPanelMode('manual');
    setPanelMode('static'); /* stoic-pin-sources */ setPanelSources(sources || []); setPanelImages(images || []); setPanelTab('images'); setFocusedItem(null); setPanelOpen(true);
  };
  const openSourceDetail = (source, sources, images) => {
    setPanelMode('manual');
    setPanelMode('static'); /* stoic-pin-sources */ setPanelSources(sources || []); setPanelImages(images || []); setPanelTab('sources'); setFocusedItem({ type: 'source', data: source }); setPanelOpen(true);
  };
  const openEntityDetail = (name, sources, images) => {
    setPanelMode('manual');
    setPanelMode('static'); /* stoic-pin-sources */ setPanelSources(sources || []); setPanelImages(images || []); setFocusedItem({ type: 'entity', data: { name } }); setPanelOpen(true);
  };
  const closePanel = () => setPanelOpen(false);
  useEffect(() => { if (panelOpen) window.dispatchEvent(new CustomEvent('stoic:close-file')); }, [panelOpen]);
  useEffect(() => { const hh = () => setPanelOpen(false); window.addEventListener('stoic:file-open', hh); return () => window.removeEventListener('stoic:file-open', hh); }, []);
  /* RIGHT-TOGGLE */ useEffect(() => { const h = () => { if (panelOpen) { setPanelOpen(false); return; } const _s = []; const _i = []; const _ss = new Set(); const _is = new Set(); messages.forEach((m) => { if (!m || m.role !== 'assistant') return; (m.sources || []).forEach((x) => { const k = x && (x.url || x.domain); if (k && !_ss.has(k)) { _ss.add(k); _s.push(x); } }); (m.images || []).forEach((x) => { const k = x && (x.url || x.src); if (k && !_is.has(k)) { _is.add(k); _i.push(x); } }); }); openSourcesPanel(_s, _i); }; window.addEventListener('stoic:toggle-right', h); return () => window.removeEventListener('stoic:toggle-right', h); }, [panelOpen, messages]);
  const handlePanelBack = () => setFocusedItem(null);
  /* FORK-BAR */ const [forkPending, setForkPending] = useState(null);
  useEffect(() => { setForkPending(null); }, [currentSessionId]);
  const forkSend = async (text, options = {}) => {
    const fp = forkPending;
    if (!fp) return sendMessage(text, options);
    if (loading) return;
    let nid = null;
    try {
      const r = await fetch(API_BASE + '/api/conversations/' + fp.sid + '/branch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: fp.count }) });
      const d = await r.json();
      if (!r.ok || !d.conversation || !d.conversation.id) throw new Error(d.error || 'failed');
      nid = d.conversation.id;
      try { const _bp = JSON.parse(localStorage.getItem('stoic-branch-parents') || '{}'); _bp[nid] = { id: fp.sid, title: d.conversation.title || 'Previous chat', n: fp.count }; localStorage.setItem('stoic-branch-parents', JSON.stringify(_bp)); } catch (_e) {}
      window.dispatchEvent(new CustomEvent('stoic:sessions-changed'));
    } catch (err) { alert('Could not create the fork: ' + err.message); return; }
    setForkPending(null);
    await handleSessionClick(nid);
    return sendMessage(text, { ...options, sid: nid });
  };
  useEffect(() => {
    const onBranch = async (e) => {
      try {
        const txt = String((e.detail && e.detail.text) || '').trim();
        const list = messagesRef.current || [];
        let idx = -1;
        for (let i = list.length - 1; i >= 0; i--) { const m = list[i]; if (m && m.role === 'assistant' && String(m.content || '').trim() === txt) { idx = i; break; } }
        if (idx < 0) { for (let i = list.length - 1; i >= 0; i--) { if (list[i] && list[i].role === 'assistant') { idx = i; break; } } }
        if (idx < 0) { alert('Branch: there is no answer in this chat to branch from yet.'); return; }
        if (!curSidRef.current) { alert('Branch: this chat is not saved yet. Send a message and wait for the answer first.'); return; } const r = await fetch(API_BASE + '/api/conversations/' + curSidRef.current + '/branch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ count: idx + 1 }) });
        const d = await r.json();
        if (!r.ok || !d.conversation || !d.conversation.id) throw new Error(d.error || 'failed');
        window.dispatchEvent(new CustomEvent('stoic:sessions-changed'));
        try { const _bp = JSON.parse(localStorage.getItem('stoic-branch-parents') || '{}'); _bp[d.conversation.id] = { id: curSidRef.current, title: d.conversation.title || 'Previous chat', n: idx + 1 }; localStorage.setItem('stoic-branch-parents', JSON.stringify(_bp)); } catch (_e) {} handleSessionClick(d.conversation.id);
      } catch (err) { alert('Could not branch this chat: ' + err.message); }
    };
    window.addEventListener('stoic:branch', onBranch);
    return () => window.removeEventListener('stoic:branch', onBranch);
  });
  const handlePanelTabChange = (t) => { setPanelTab(t); setFocusedItem(null); };
  const handleAskMore = (name) => { setPanelOpen(false); sendMessage(`Tell me more about ${name}`); };

  const stoicOwn = (c, top) => { window.__stoicOwnScroll = true; try { c.scrollTo({ top, behavior: 'instant' }); } finally { window.__stoicOwnScroll = false; } }; const pinRef = useRef(0);
  const stoicPin = (c, el) => {
    clearInterval(pinRef.current);
    let touched = false;
    const stop = () => { touched = true; clearInterval(pinRef.current); };
    c.addEventListener('wheel', stop, { once: true, passive: true });
    c.addEventListener('touchstart', stop, { once: true, passive: true });
    c.addEventListener('mousedown', stop, { once: true });
    window.addEventListener('keydown', stop, { once: true });
    const t0 = Date.now();
    pinRef.current = setInterval(() => {
      if (touched || Date.now() - t0 > 45000 || !el.isConnected) { clearInterval(pinRef.current); return; }
      if (Date.now() - t0 < 1500) return;
      const off = el.getBoundingClientRect().top - c.getBoundingClientRect().top - 12;
      if (Math.abs(off) > 24) stoicOwn(c, c.scrollTop + off * 0.4);
    }, 120);
  };
  const glideRaf = useRef(0);
  const stoicGlideTo2 = (c, el) => {
    try { fitSpacer(); } catch (e) {}
    cancelAnimationFrame(glideRaf.current);
    const absTop = () => Math.max(0, c.scrollTop + (el.getBoundingClientRect().top - c.getBoundingClientRect().top) - 12);
    const from = c.scrollTop;
    const dist = absTop() - from;
    if (Math.abs(dist) < 2) return;
    const ms = Math.max(650, Math.min(1100, 450 + Math.abs(dist) * 0.45));
    const t0 = performance.now();
    let stopped = false;
    const stop = () => { stopped = true; cancelAnimationFrame(glideRaf.current); };
    ['wheel', 'touchstart', 'mousedown', 'keydown'].forEach((nm) => c.addEventListener(nm, stop, { once: true, passive: true }));
    const step = (now) => {
      if (stopped) return;
      const k = Math.min(1, (now - t0) / ms);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      stoicOwn(c, from + (absTop() - from) * e);
      if (k < 1) glideRaf.current = requestAnimationFrame(step);
    };
    glideRaf.current = requestAnimationFrame(step);
  };
  const stoicGlideTo = (c, el) => { try { fitSpacer(); } catch (e) {} { const _tt = Math.max(0, c.scrollTop + (el.getBoundingClientRect().top - c.getBoundingClientRect().top) - 12); window.__stoicOwnScroll = true; try { c.scrollTo({ top: _tt, behavior: 'smooth' }); } finally { window.__stoicOwnScroll = false; } return; }
    cancelAnimationFrame(glideRaf.current);
    const from = c.scrollTop;
    try { fitSpacer(); } catch (e) {} const absTop = () => Math.max(0, c.scrollTop + (el.getBoundingClientRect().top - c.getBoundingClientRect().top) - 12); const to = absTop();
    const dist = to - from;
    if (Math.abs(dist) < 2) return;
    const ms = Math.max(420, Math.min(800, 300 + Math.abs(dist) * 0.45));
    const t0 = performance.now();
    const stop = () => cancelAnimationFrame(glideRaf.current);
    c.addEventListener('wheel', stop, { once: true, passive: true });
    c.addEventListener('touchstart', stop, { once: true, passive: true });
    const step = (now) => {
      const k = Math.min(1, (now - t0) / ms);
      const e = 1 - Math.pow(1 - k, 3);
      stoicOwn(c, from + (absTop() - from) * e);
      if (k < 1) glideRaf.current = requestAnimationFrame(step);
    };
    glideRaf.current = requestAnimationFrame(step);
  };
  const autoStickRef = useRef(true);
  // stoic-follow2: smooth follow once the answer grows past the screen
  useEffect(() => {
    let raf = 0; let held = false; let seen = 0;
    const el0 = () => scrollContainerRef.current;
    const inChat = (t) => { const c = el0(); return !!(c && t && c.contains(t)); };
    const hold = () => { held = true; };
    const onWheel = (e) => { if (e.deltaY < 0 && inChat(e.target)) hold(); };
    const onTouch = (e) => { if (inChat(e.target)) hold(); };
    const onDown = (e) => { if (e.target === el0()) hold(); };
    const onKey = (e) => { if (['PageUp', 'ArrowUp', 'Home'].includes(e.key) && inChat(document.activeElement)) hold(); };
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchmove', onTouch, { passive: true });
    window.addEventListener('mousedown', onDown, { passive: true });
    window.addEventListener('keydown', onKey);
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const el = el0();
      if (!el) return;
      if (lastMessageAddedAtRef.current !== seen) { seen = lastMessageAddedAtRef.current; held = false; }
      if (held || !window.__stoicStreaming) return;
      if (Date.now() - lastMessageAddedAtRef.current < 700) return;
      const sp = spacerRef.current ? spacerRef.current.offsetHeight : 0;
      const gap = (el.scrollHeight - sp) - (el.scrollTop + el.clientHeight) + 24;
      if (gap > 2) {
        try { clearInterval(pinRef.current); } catch (e) {}
        window.__stoicOwnScroll = true;
        try { el.scrollTop = el.scrollTop + Math.max(1, gap * 0.2); } finally { window.__stoicOwnScroll = false; }
      } else if (gap < -40) { /* user is near bottom, nothing to do */ }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouch);
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, []);
  const lastMessageAddedAtRef = useRef(0);
  const spacerRef = useRef(null);
  const fitSpacer = () => {
    const c = scrollContainerRef.current;
    const sp = spacerRef.current;
    if (!c || !sp) return;
    const users = c.querySelectorAll('[data-role="user"]');
    const lastUser = users[users.length - 1];
    const items = c.querySelectorAll('[data-role]');
    const lastEl = items[items.length - 1];
    if (instantRef.current || !lastUser || !lastEl) { sp.style.height = '0px'; return; }
    const used = lastEl.getBoundingClientRect().bottom - lastUser.getBoundingClientRect().top;
    sp.style.height = Math.max(0, c.clientHeight - used + 12) + 'px';
  };
  useEffect(() => { fitSpacer(); });

  useEffect(() => {
    const storedSessions = localStorage.getItem('stoic_sessions');
    if (storedSessions) try { setSessions(JSON.parse(storedSessions)); } catch(e) {}
  }, []);

  useEffect(() => {
    const name = localStorage.getItem('stoic_user_name') || 'Rakesh';
    setUserName(name);
    const stored = localStorage.getItem('stoic_recent_searches');
    if (stored) try { setRecentSearches(JSON.parse(stored)); } catch(e) {}
  }, []);

  useEffect(() => {
    if (recentSearches.length > 0 && !incognito) {
      localStorage.setItem('stoic_recent_searches', JSON.stringify(recentSearches));
    }
  }, [recentSearches, incognito]);

  useEffect(() => {
    if (messages.length === 0 || incognito || !currentSessionId) return; if (instantRef.current || messages.some((m) => m && m.streaming)) return;
    const firstUserMsg = messages.find(m => m.role === 'user');
    const title = firstUserMsg?.content?.slice(0,60) || 'Untitled';
    setSessions(prev => {
      const idx = prev.findIndex(s => s.id === currentSessionId);
      const updated = { id: currentSessionId, title, updatedAt: Date.now(), messages };
      let next = idx >= 0 ? [...prev] : [updated, ...prev];
      if (idx >= 0) next[idx] = updated;
      localStorage.setItem('stoic_sessions', JSON.stringify(next));
      return next;
    });
  }, [messages, incognito, currentSessionId]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const userMsgEls = container.querySelectorAll('[data-role="user"]');
    const lastUserMsgEl = userMsgEls[userMsgEls.length - 1];
    if (instantRef.current) { lastMessageAddedAtRef.current = Date.now(); return; }
    if (lastUserMsgEl) { stoicGlideTo2(container, lastUserMsgEl); /* PIN-MARK */ try { stoicPin(container, lastUserMsgEl); } catch (_p) {} }
    else messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    lastMessageAddedAtRef.current = Date.now();
    autoStickRef.current = true;
  }, [messages.length]);

  useEffect(() => {
    if (!autoStickRef.current) return;
    if (Date.now() - lastMessageAddedAtRef.current < 400) return;
    const container = scrollContainerRef.current;
    if (!container) return;
    /* stoic: no jump to bottom while the answer writes */
  }, [messages]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const handleScroll = () => {
      const distanceFromBottom = Math.max(0, container.scrollHeight - container.scrollTop - container.clientHeight - (spacerRef.current ? spacerRef.current.offsetHeight : 0));
      const nearBottom = distanceFromBottom < 80;
      autoStickRef.current = nearBottom;
      setShowScrollButton(distanceFromBottom > 150);
    };
    container.addEventListener('scroll', handleScroll);
    return () => container.removeEventListener('scroll', handleScroll);
  }, [messages]);

  const scrollToBottom = () => { clearInterval(pinRef.current); autoStickRef.current = true; const el = messagesEndRef.current; if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'end' }); let p = el.parentElement; while (p) { if (p.scrollHeight > p.clientHeight + 1 && /(auto|scroll)/.test(getComputedStyle(p).overflowY)) { p.scrollTo({ top: p.scrollHeight, behavior: 'smooth' }); break; } p = p.parentElement; } } };

  const getGreeting = () => {
    const hour = new Date().getHours();
    const time = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    return `${time}, ${userName}. What can I help you with?`;
  };

  const runStream = async (text, sessionIdToUse, assistantId, options = {}) => {
    const { model, webSearchOn, mode, attachments, voicePersona } = options;
    const effectiveModel = model || selectedModel;
    const effectiveSearch = webSearchOn !== undefined ? webSearchOn : true;

    const controller = new AbortController();
    abortControllerRef.current = controller;

    const patchAssistant = (patchFn) => {
      if (aliveRef.current && curSidRef.current === sessionIdToUse) setMessages(prev => prev.map(msg => msg.id === assistantId ? patchFn(msg) : msg)); else { if (!aliveRef.current) { (window.__stoicOrphans = window.__stoicOrphans || {})[sessionIdToUse] = true; } const bl = chatCache.current.get(sessionIdToUse); if (bl) chatCache.current.set(sessionIdToUse, bl.map(msg => msg.id === assistantId ? patchFn(msg) : msg)); }
    };
    flushTok(); TOK.patch = patchAssistant;

    try {
      const response = await fetch(`${API_BASE}/api/chat/stream`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: text || '',
          sessionId: sessionIdToUse,
          model: effectiveModel,
          webSearchOn: effectiveSearch,
          mode: mode || 'balanced',
          incognito,
          attachments: attachments || [], voicePersona: voicePersona || undefined,
        }),
        signal: controller.signal,
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        buffer += chunk;

        let boundary;
        while ((boundary = buffer.indexOf('\n\n')) !== -1) {
          const rawEvent = buffer.slice(0, boundary);
          buffer = buffer.slice(boundary + 2);
          const line = rawEvent.split('\n').find(l => l.startsWith('data: '));
          if (!line) continue;
          let payload;
          try { payload = JSON.parse(line.slice(6)); } catch (e) { continue; }

          switch (payload.event) {
            case 'filestep': {
              const st = payload.step || {};
              const fixed = { ...st, images: (st.images || []).map((im) => ({ ...im, url: String(im.url || '').startsWith('http') ? im.url : API_BASE + im.url })) };
              patchAssistant(msg => ({ ...msg, fileSteps: [...(msg.fileSteps || []).filter((s) => !(fixed && fixed.id) || s.id !== fixed.id), fixed] }));
              break;
            }
            case 'thinking':
              patchAssistant(msg => ({ ...msg, steps: (payload.text === 'Understanding your question' && (msg.steps || []).some((s) => s.text === payload.text)) ? (msg.steps || []) : [...(msg.steps || []), { text: payload.text, sources: payload.sources, detail: payload.detail, pill: payload.pill, cmd: payload.cmd }] }));
              break;
            case 'sources':
              patchAssistant(msg => ({ ...msg, sources: payload.sources || [] }));
              break;
            case 'clocks':
        patchAssistant(msg => ({ ...msg, clocks: payload.clocks || [] }));
        break;
      case 'report':
        patchAssistant(msg => ({ ...msg, report: payload.report || null }));
        break;
      case 'video':
              patchAssistant(msg => ({ ...msg, film: { url: payload.url, title: payload.title } }));
              break;
            case 'storyboard':
              patchAssistant(msg => ({ ...msg, storyboard: [...(msg.storyboard || []).filter(s => s.index !== payload.index), { index: payload.index, total: payload.total, title: payload.title, narration: payload.narration, prompt: payload.prompt, image: payload.image }].sort((a, b) => a.index - b.index) }));
              break;case 'videos':
        patchAssistant(msg => ({ ...msg, videos: payload.videos || [] }));
        break;
      case 'images':
                if (payload.generating) { patchAssistant(msg => ({ ...msg, images: [{ creating: true, query: payload.query || '' }] })); break; }
                patchAssistant(msg => ({ ...msg, images: payload.images || [] }));
              break;
            case 'email':
              patchAssistant(msg => ({ ...msg, email: { to: payload.to, subject: payload.subject, body: payload.body } }));
              break;
            case 'jobs':
              /* old jobs card disabled */
              break;
            case 'stock': patchAssistant(msg => ({ ...msg, stock: payload })); break;
            case 'corrected': setMessages((prev) => { const a = prev.slice(); for (let i = a.length - 1; i >= 0; i--) { if (a[i].role === 'user') { a[i] = { ...a[i], content: payload.text || a[i].content }; break; } } return a; }); break;
            case 'token': {
        const chunk = payload.text || '';
        pushTok(chunk);
        patchAssistant(msg => {
          const buf = (msg._buildBuf || '') + chunk;
          const m = buf.match(/```website\s*\n([\s\S]*?)(\n```|$)/);
          if (!m || !m[1].trim()) return { ...msg, _buildBuf: buf };
          const html = m[1];
          const closed = !!(m[2] && m[2].includes('```'));
          const tMatch = /<title>([^<]{1,60})<\/title>/i.exec(html);
          const hMatch = /<h1[^>]*>([^<]{1,80})<\/h1>/i.exec(html);
          const b = msg.build || { steps: [], files: {}, t0: Date.now() };
          const title = b.title || (tMatch && tMatch[1].trim()) || (hMatch && hMatch[1].trim()) || 'Mobile App';
          const mobile = b.mobile != null ? b.mobile : (/<meta[^>]+name=["']viewport["']/i.test(html) || /\b(mobile|phone|android|ios|iphone|app)\b/i.test(title + ' ' + buf.slice(0, 200)));
          const steps = [
            { id: 'plan', label: 'Planning layout', status: 'done' },
            { id: 'build', label: 'Writing code', status: closed ? 'done' : 'active' },
          ];
          if (closed) steps.push({ id: 'polish', label: 'Polishing details', status: 'done' });
          return {
            ...msg,
            _buildBuf: buf,
            build: {
              ...b,
              title,
              headline: b.headline || (hMatch && hMatch[1].trim()) || '',
              mobile,
              steps,
              files: { ...b.files, '__bundle.html': { content: html, path: '__bundle.html' } },
            },
          };
        });
        break;
      }
            case 'build_update':
              patchAssistant(msg => { const b = msg.build; if (!b) return msg; return { ...msg, build: { ...b, steps: b.steps.map(s => (s.id === payload.id ? { ...s, ...payload.patch } : s)) } }; });
              break;
            case 'build_step':
              console.log('[build event]', payload && payload.step && payload.step.label);
              patchAssistant(msg => { const b = msg.build || { steps: [], files: {}, t0: Date.now() }; return { ...msg, build: { ...b, steps: [...b.steps.map(s => ({ ...s, live: false })), { ...payload.step, live: true }] } }; });
              break;
            case 'build_child':
              patchAssistant(msg => { const b = msg.build; if (!b) return msg; return { ...msg, build: { ...b, steps: b.steps.map(s => (s.id === payload.to ? { ...s, children: [...(s.children || []), payload.step] } : s)) } }; });
              break;
            case 'build_files':
              patchAssistant(msg => { const b = msg.build || { steps: [], files: {}, t0: Date.now() }; return { ...msg, build: { ...b, files: { ...b.files, ...(payload.files || {}) } } }; });
              break;
            case 'game':
                patchAssistant(msg => ({ ...msg, game: payload.game || null }));
                break;
            case 'title':
              if (payload && payload.title) { setChatTitleInfo({ id: sessionIdToUse, title: payload.title }); }
              break;
              case 'followups':
              patchAssistant(msg => ({ ...msg, followUps: payload.followUps || [] }));
              break;
            case 'error':
              patchAssistant(msg => ({ ...msg, content: payload.message || 'Error occurred', streaming: false }));
              break;
            case 'done':
              flushTok(); patchAssistant(msg => ({ ...msg, streaming: false, images: (msg.images || []).filter((im) => !(im && im.creating)) }));
              break;
            default:
              break;
          }
        }
      }
      flushTok(); patchAssistant(msg => ({ ...msg, streaming: false, images: (msg.images || []).filter((im) => !(im && im.creating)) }));
    } catch (error) {
      if (error.name === 'AbortError') { /* STOP-MARK */ setTimeout(() => { try { patchAssistant(msg => (msg && !String(msg.content || '').trim() && !msg.build && !msg.film ? { ...msg, content: '*Stopped.*' } : msg)); } catch (_s) {} setTimeout(() => { try { if (instantRef.current) return; const _c = scrollContainerRef.current; const _u = _c ? _c.querySelectorAll('[data-role=\u0022user\u0022]') : []; fitSpacer(); if (_c && _u.length) stoicGlideTo2(_c, _u[_u.length - 1]); } catch (_g) {} }, 120); }, 80);
        flushTok(); patchAssistant(msg => ({ ...msg, streaming: false, images: (msg.images || []).filter((im) => !(im && im.creating)) }));
      } else {
        patchAssistant(msg => ({ ...msg, content: (error && (error.name === 'TypeError' || /Failed to fetch|NetworkError|Load failed|network/i.test(String(error.message || '')))) ? "**Couldn\u2019t connect.** Check your internet connection and try again." : `Error: ${error.message}`, streaming: false }));
      }
    } finally {
      abortControllerRef.current = null;
    }
  };

  window.__stoicRegenerate = (img) => {
      try {
        const list = (typeof messagesRef !== 'undefined' && messagesRef.current) || (typeof messages !== 'undefined' ? messages : []);
        const u = (x) => (x && (x.url || x.src)) || '';
        const key = u(img);
        let ai = -1;
        for (let i = list.length - 1; i >= 0; i--) { const m = list[i]; if (m.role === 'assistant' && Array.isArray(m.images) && m.images.some((x) => u(x) === key)) { ai = i; break; } }
        if (ai < 0) ai = list.length - 1;
        for (let j = ai - 1; j >= 0; j--) { if (list[j].role === 'user' && list[j].content) { sendMessage(String(list[j].content)); return; } }
      } catch (e) {}
    };
    const sendMessage = async (text, options = {}) => {
    const { webSearchOn, model, mode, attachments, attachmentsMeta = [] } = options;

    if ((!text || !text.trim()) && attachmentsMeta.length === 0) return;
    instantRef.current = false;
    if (loading && !options.force) return; setPanelOpen(false);

    const sessionIdToUse = options.sid || currentSessionId || makeSessionId();
    if (!currentSessionId) setCurrentSessionId(sessionIdToUse);

    const userMsg = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: text || '',
      attachments: attachmentsMeta,
    };
    const assistantId = Date.now() + 1;
    const assistantMsg = {
      id: assistantId,
      role: 'assistant',
      content: '',
      steps: [{ text: 'Understanding your question' }],
      sources: [],
      images: [],
      jobs: [],
      followUps: [],
      file: null, fileSteps: buildFileSteps(typeof attachmentsMeta !== 'undefined' ? attachmentsMeta : []), fileSeconds: fileStepsSeconds(typeof attachmentsMeta !== 'undefined' ? attachmentsMeta : []), streaming: true,
    };

    setMessages(prev => [...prev, userMsg, assistantMsg]);
    setLoading(true);

    const myRun = ++runIdRef.current; await runStream(text, sessionIdToUse, assistantId, { webSearchOn, model, mode, attachments, voicePersona: options.voicePersona }); if (myRun !== runIdRef.current) return; if (options.voiceCb) { setTimeout(() => { setMessages(prev => { const _vm = prev.find(x => x.id === assistantId); const _vt = _vm ? String(_vm.content || "") : ""; if (!options.__voiceFired) { options.__voiceFired = true; setTimeout(() => options.voiceCb(_vt), 0); } return prev; }); }, 150); }
    setLoading(false);
  };

  const regenerateMessage = async (messageId) => {
    const idx = messages.findIndex(m => m.id === messageId);
    if (idx === -1) return;

    let userIdx = idx;
    if (messages[idx].role === 'assistant') userIdx = idx - 1;
    if (userIdx < 0 || messages[userIdx].role !== 'user') return;
    instantRef.current = false;

    const text = messages[userIdx].content;
    if (!text || !text.trim()) return;
    if (loading) return;

    const sessionIdToUse = currentSessionId || makeSessionId();
    if (!currentSessionId) setCurrentSessionId(sessionIdToUse);

    setMessages(prev => prev.slice(0, userIdx + 1));

    const assistantId = Date.now() + 1;
    const assistantMsg = {
      id: assistantId,
      role: 'assistant',
      content: '',
      steps: [{ text: 'Understanding your question' }],
      sources: [],
      images: [],
      jobs: [],
      followUps: [],
      file: null, fileSteps: buildFileSteps(typeof attachmentsMeta !== 'undefined' ? attachmentsMeta : []), fileSeconds: fileStepsSeconds(typeof attachmentsMeta !== 'undefined' ? attachmentsMeta : []), streaming: true,
    };
    setMessages(prev => [...prev, assistantMsg]);
    setLoading(true);

    await runStream(text, sessionIdToUse, assistantId, {});
    setLoading(false);
  };

  const handleEditMessage = (userMessageId, newText) => {
    const idx = messages.findIndex(m => m.id === userMessageId);
    if (idx === -1) return;
    setMessages(prev => prev.slice(0, idx));
    try { abortControllerRef.current && abortControllerRef.current.abort(); } catch (e) {} setLoading(false); setTimeout(() => sendMessage(newText, { force: true }), 0);
  };

  const handleMessageFeedback = (messageId, type) => {
    console.log('Feedback:', messageId, type);
  };

  const handleSendQuery = (text, options = {}) => {
    if (options.edit && options.messageId) {
      handleEditMessage(options.messageId, text);
      return;
    }
    sendMessage(text, options);
  };

  const handleStop = () => abortControllerRef.current?.abort();
  const handleToggleIncognito = () => { setIncognito(v => !v); newChat(); };
  const handleOpenVoice = () => setVoiceOpen(true);
  const newChat = () => { if (scrollContainerRef.current && messages.length) { const c = scrollContainerRef.current; (window.__stoicPos = window.__stoicPos || {})[currentSessionId] = c.scrollHeight - c.scrollTop - c.clientHeight < 60 ? null : c.scrollTop; } clearInterval(pinRef.current); try { if (messages.length && !String(messages[0].id).startsWith('load-err-') && !String(messages[0].id).startsWith('empty-')) chatCache.current.set(currentSessionId, messages) } catch (e) {} loadSeq.current++; instantRef.current = false; setOpening(false); /* stream keeps running */ setMessages([]); { const nid = makeSessionId(); curSidRef.current = nid; setCurrentSessionId(nid); try { localStorage.removeItem('stoic_last_session') } catch (e) {} } setPanelOpen(false); };
  const loadSeq = useRef(0)
      const scrollPos = useRef(new Map())
  const revealRef = useRef(null)
  useLayoutEffect(() => {
    const r = revealRef.current;
    const c = scrollContainerRef.current;
    if (!r || r.started || !c || !messages.length) return;
    r.started = true;
    let raf = 0;
    const t0 = Date.now();
    const names = ['wheel', 'touchstart', 'mousedown', 'keydown'];
    const stop = () => { cancelAnimationFrame(raf); names.forEach((n) => window.removeEventListener(n, stop, true)); };
    const hold = () => {
      c.scrollTop = r.top == null ? c.scrollHeight : r.top;
      if (Date.now() - t0 < 5000) raf = requestAnimationFrame(hold); else stop();
    };
    r.stop = stop;
    names.forEach((n) => window.addEventListener(n, stop, { capture: true, passive: true }));
    c.style.transition = 'none';
    c.style.opacity = '1';
    hold();
  }, [messages])
  useEffect(() => { const h = setTimeout(() => { try { saveThinking(currentSessionId, messages) } catch (e) {} }, messages.some((m) => m && m.streaming) ? 1500 : 0); return () => clearTimeout(h) }, [messages, currentSessionId])
  
  const handleSessionClick = async (id) => {
    if (scrollContainerRef.current && messages.length) { const c = scrollContainerRef.current; (window.__stoicPos = window.__stoicPos || {})[currentSessionId] = c.scrollHeight - c.scrollTop - c.clientHeight < 60 ? null : c.scrollTop; } try { const _c0 = scrollContainerRef.current; if (_c0 && currentSessionId) scrollPos.current.set(currentSessionId, { top: _c0.scrollTop, atBottom: (_c0.scrollHeight - _c0.scrollTop - _c0.clientHeight) < 60 }) } catch (e) {} const seq = ++loadSeq.current; clearInterval(pinRef.current)
    /* stream keeps running */
    if (messages.length && !String(messages[0].id).startsWith('load-err-') && !String(messages[0].id).startsWith('empty-')) chatCache.current.set(currentSessionId, messages)
    curSidRef.current = id; setCurrentSessionId(id)
    setPanelOpen(false)
    instantRef.current = true; try { scrollContainerRef.current.style.scrollBehavior = 'auto'; } catch (e) {} cancelAnimationFrame(glideRaf.current); revealRef.current?.stop?.(); revealRef.current = { top: (window.__stoicPos || {})[id] }
    const hit = chatCache.current.get(id)
    if (hit) setMessages(rehydrate(id, hit))
    else { const _lm0 = localMsgs(id); if (_lm0 && _lm0.length) { setMessages(withBuilds(id, rehydrate(id, _lm0))) } else { const _lm0 = localMsgs(id); if (_lm0 && _lm0.length) { setMessages(withBuilds(id, rehydrate(id, _lm0))) } else { setMessages([]); setOpening(true) } } }
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        const { messages: saved } = await conversationsApi.messages(id)
        if (seq !== loadSeq.current) return
        const list = saved || []
        if (list.length) chatCache.current.set(id, list)
        /* hist-same */ const _lmx = localMsgs(id) || []; const _same = !hit && list.length > 0 && _lmx.length === list.length && String((_lmx[_lmx.length - 1] || {}).content || '').length === String((list[list.length - 1] || {}).content || '').length;
        if (!_same && (!hit || list.length !== hit.length) && !(hit && hit.some((m) => m && m.streaming))) {
          setMessages(list.length && !((localMsgs(id) || []).length > list.length) ? withBuilds(id, rehydrate(id, list)) : (localMsgs(id) || [{ id: 'empty-' + id, role: 'assistant', content: 'This chat has no saved messages on the server.' }]))
        }
        setOpening(false)
        return
      } catch (err) {
        console.error('load chat failed', err)
        if (seq !== loadSeq.current) return
        await new Promise((r) => setTimeout(r, 700))
      }
    }
    if (seq === loadSeq.current) {
      setOpening(false)
      if (!hit) { const lm = localMsgs(id); if (lm && lm.length) setMessages(withBuilds(id, rehydrate(id, lm))); else setMessages([{ id: 'load-err-' + id, role: 'assistant', content: "**Couldn\u2019t connect.** Check your internet connection and try again." }]) }
    }
  };

  useEffect(() => { if (openSession && openSession.id) handleSessionClick(openSession.id); }, [openSession]);
useEffect(() => { try { const last = localStorage.getItem('stoic_last_session'); if (last && !(openSession && openSession.id)) handleSessionClick(last); } catch (e) {} }, []);
useEffect(() => { try { if (incognito || !currentSessionId || !messages.length) return; const f0 = String(messages[0].id || ''); if (f0.startsWith('empty-') || f0.startsWith('load-err-')) return; localStorage.setItem('stoic_last_session', currentSessionId); } catch (e) {} }, [messages.length, currentSessionId]);
  useEffect(() => {
    try {
      if (!currentSessionId || (typeof incognito !== 'undefined' && incognito)) return
      if (messages.some((m) => m && m.streaming)) return
      let store = null
      messages.forEach((m, i) => {
        if (!m || m.role !== 'assistant' || !(m.build && m.build.steps && m.build.steps.length)) return
        const q = messages[i - 1]
        if (!q || q.role !== 'user') return
        store = store || readBuilds(currentSessionId)
        const b = { ...m.build, done: true }
        delete b.autoOpen
        store[qk(q.content || q.text)] = { build: b, film: m.film, storyboard: m.storyboard }
      })
      if (store) localStorage.setItem(BK(currentSessionId), JSON.stringify(store))
    } catch (_e) {}
  }, [messages, currentSessionId]);
  useEffect(() => { if (onSessionChange) onSessionChange(currentSessionId); }, [currentSessionId]); useEffect(() => { try { if (incognito || !currentSessionId || !messages.length || instantRef.current) return; const f0 = String(messages[0].id || ''); if (f0.startsWith('empty-') || f0.startsWith('load-err-')) return; const fu = messages.find((m) => m.role === 'user'); const rec = { id: currentSessionId, title: ((fu && fu.content) || 'Untitled').slice(0, 60), updatedAt: Date.now(), messages: messages.map((m) => ({ ...m, streaming: false })) }; const all = JSON.parse(localStorage.getItem('stoic_sessions') || '[]'); const i = all.findIndex((s) => s && s.id === currentSessionId); if (i >= 0) all[i] = rec; else all.unshift(rec); localStorage.setItem('stoic_sessions', JSON.stringify(all)); } catch (e) {} }, [messages.length, currentSessionId]);
  useEffect(() => { const b = !!loading || messages.some((m) => m.streaming); window.__stoicStreaming = b; window.dispatchEvent(new CustomEvent('stoic:busy', { detail: { busy: b, id: currentSessionId } })); }, [loading, currentSessionId, messages.some((m) => m.streaming)]);
  useEffect(() => () => { window.dispatchEvent(new CustomEvent('stoic:busy', { detail: { busy: false } })); }, []);
  const handleTaskClick = (taskText) => sendMessage(taskText);
  const handleOpenDiscover = (tabId) => navigate(`/discover?tab=${tabId || 'top'}`);

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Stoic Chat', text: 'Check out this conversation on Stoic', url: window.location.href });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        alert('Link copied!');
      }
    } catch(e) { console.error(e); }
  };
  const handleUpgrade = () => alert('Upgrade coming soon!');
  const [stoicProjects, setStoicProjects] = useState([]);
  useEffect(() => {
    let dead = false;
    (async () => {
      try {
        const r = await projectsApi.list();
        const arr = Array.isArray(r) ? r : ((r && (r.projects || r.data)) || []);
        if (!dead) setStoicProjects(arr.map((p) => ({ id: p.id, name: p.name || p.title || 'Untitled' })));
      } catch (e) { console.error('Projects load failed:', e); }
    })();
    return () => { dead = true; };
  }, []);
  const handlePin = async () => { try { window.__stoicPinned = window.__stoicPinned || {}; const next = !window.__stoicPinned[currentSessionId]; await conversationsApi.pin(currentSessionId, next); window.__stoicPinned[currentSessionId] = next; window.dispatchEvent(new CustomEvent('stoic:sessions-changed')); } catch (e) { console.error('Pin failed:', e); } };
  const handleRenameChat = async (t) => { setChatTitleInfo({ id: currentSessionId, title: t }); try { await conversationsApi.rename(currentSessionId, t); window.dispatchEvent(new CustomEvent('stoic:sessions-changed')); } catch (e) { console.error('Rename failed:', e); } };
  const handleCreateProject = async (name) => {
    try {
      const r = await projectsApi.create(name);
      const p = (r && (r.project || r.data)) || r || {};
      if (!p.id) { console.error('Create project: no id in reply', r); return; }
      setStoicProjects((prev) => [...prev, { id: p.id, name: p.name || name }]);
      await conversationsApi.moveToProject(currentSessionId, p.id);
      window.dispatchEvent(new CustomEvent('stoic:sessions-changed'));
    } catch (e) { console.error('Create project failed:', e); }
  };
  const handleMoveToProject = async (projectId) => { try { await conversationsApi.moveToProject(currentSessionId, projectId); window.dispatchEvent(new CustomEvent('stoic:sessions-changed')); } catch (e) { console.error('Move failed:', e); } };
  const handleDeleteChat = async () => { try { if (!(await confirmDeleteChat())) return; await conversationsApi.remove(currentSessionId); window.dispatchEvent(new CustomEvent('stoic:sessions-changed')); newChat(); } catch (e) { console.error('Delete failed:', e); } };

  useEffect(() => { const h = (e) => { if (e && e.detail && e.detail.id === currentSessionId) newChat(); }; window.addEventListener('stoic:chat-deleted', h); return () => window.removeEventListener('stoic:chat-deleted', h); }, [currentSessionId]);
  const handleFileUploaded = (data) => {
    console.log('File uploaded:', data);
  };
  const handleAddLocation = () => {
    if (!navigator.geolocation) { alert('Geolocation is not supported in this browser.'); return; }
    navigator.geolocation.getCurrentPosition(
      (pos) => { console.log('Location:', pos.coords.latitude, pos.coords.longitude); },
      (err) => alert('Could not get location: ' + err.message)
    );
  };
  const handleConnectApps = () => navigate('/plugins');

  if (messages.length === 0 && !opening) {
    return (
      <>
        <div className="h-full flex flex-col bg-black overflow-hidden relative">
          <ChatTopBar
            title={(chatTitleInfo.id === currentSessionId && chatTitleInfo.title) || (messages.find(m => m.role === 'user')?.content?.slice(0, 60) || '')}
              titleIsAi={chatTitleInfo.id === currentSessionId && (() => { const tt = String(chatTitleInfo.title || '').toLowerCase().replace(/\.+$/, '').trim(); const uu = String(messages.find(m => m.role === 'user')?.content || '').toLowerCase().trim(); return !!tt && !uu.startsWith(tt); })()}
            incognito={incognito}
            onToggleIncognito={handleToggleIncognito}
            onShare={handleShare}
            onUpgrade={handleUpgrade}
            onPin={handlePin}
            onRename={handleRenameChat}
            onMoveToProject={handleMoveToProject}
            onDelete={handleDeleteChat}
            projects={stoicProjects}
            onCreateProject={handleCreateProject}
          />
          <div className="flex-1 overflow-hidden px-4" style={{ overscrollBehavior: 'none', overflowY: 'auto' }}>
            <div className="min-h-full flex flex-col items-center justify-center stoic-centered" style={{ paddingTop: 0, paddingBottom: '9vh' }}>
              <div className="max-w-3xl w-full text-center">
                {incognito ? (
                  <>
                    <div className="flex flex-col items-center justify-center gap-4 mb-0">
                      <IncognitoHat size={26} filled />
                      <h1 className="text-2xl sm:text-[28px] font-normal text-white">You&apos;re incognito</h1>
                    </div>
                    <p className="text-sm mb-6" style={{ color: 'rgba(242,242,240,0.5)' }}>
                      {null}
                    </p>
                  </>
                ) : (
                  <>
                    <h1 className="mx-h1 text-white" style={{ marginBottom: 28, fontSize: 40, fontWeight: 400, fontFamily: 'Georgia, serif' }}>
                      What can I do for you?
                    </h1>
                  </>
                )}
                {incognito ? <p className="mt-6 text-sm" style={{ color: "rgba(242,242,240,0.5)" }}>Sessions you create won&apos;t save to your history and expire after 24 hours</p> : (!voiceOpen && <div className="mb-5 stoic-suggest"><ManusHome onConnect={handleConnectApps} /></div>)}
<div className="mx-composer"><SearchBox
                  onSend={forkSend} loading={loading} answering={!!(typeof messages !== 'undefined' && messages && messages.length && String((messages[messages.length - 1] || {}).content || '').length > 0)} onStop={handleStop} onOpenVoice={handleOpenVoice}
                  model={selectedModel} onModelChange={setSelectedModel} incognito={incognito} sessionId={currentSessionId}
                  onFileUploaded={handleFileUploaded} deepResearchEnabled={deepResearchEnabled}
                  onToggleDeepResearch={() => setDeepResearchEnabled(v => !v)} codeAnalysisEnabled={codeAnalysisEnabled}
                  onToggleCodeAnalysis={() => setCodeAnalysisEnabled(v => !v)} onAddLocation={handleAddLocation}
                  onConnectApps={handleConnectApps}
                  liveStep={liveStep}
                  computerOpen={computerOpen}
                  onToggleComputer={() => setComputerOpen((v) => !v)}
                  computerScenes={computerScenes}
                /></div>
                
              </div>
            </div>
          </div>
        </div>
        {voiceOpen && <VoiceOverlay onClose={() => setVoiceOpen(false)} onSend={sendMessage} />}
      </>
    );
  }

  return (
    <>
      <div className="h-full w-full flex overflow-hidden relative">
        <div className="flex-1 min-w-0 h-full flex flex-col bg-black overflow-hidden relative">
          <ChatTopBar
            title={(chatTitleInfo.id === currentSessionId && chatTitleInfo.title) || (messages.find(m => m.role === 'user')?.content?.slice(0, 60) || '')}
              titleIsAi={chatTitleInfo.id === currentSessionId && (() => { const tt = String(chatTitleInfo.title || '').toLowerCase().replace(/\.+$/, '').trim(); const uu = String(messages.find(m => m.role === 'user')?.content || '').toLowerCase().trim(); return !!tt && !uu.startsWith(tt); })()}
            incognito={incognito}
            onToggleIncognito={handleToggleIncognito}
            onShare={handleShare}
            onUpgrade={handleUpgrade}
            onPin={handlePin}
            onRename={handleRenameChat}
            onMoveToProject={handleMoveToProject}
            onDelete={handleDeleteChat}
            projects={stoicProjects}
            onCreateProject={handleCreateProject}
          />
          <div className="flex-1 relative overflow-hidden">
            <style>{'@keyframes stoicEnter{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}'}</style><div ref={scrollContainerRef} style={{ overflowAnchor: 'none', WebkitMaskImage: 'linear-gradient(to bottom, transparent 0, #000 18px, #000 calc(100% - 40px), transparent 100%)', maskImage: 'linear-gradient(to bottom, transparent 0, #000 18px, #000 calc(100% - 40px), transparent 100%)' }} className="h-full overflow-y-auto overflow-x-hidden px-4 py-6">
              <div className="max-w-3xl mx-auto w-full space-y-4" style={messages.length <= 2 && !instantRef.current ? { animation: 'stoicEnter .5s cubic-bezier(.22,1,.36,1) both' } : undefined}>
                {/* BRANCH-FROM2 */}{(() => { let _p = null; try { _p = (JSON.parse(localStorage.getItem('stoic-branch-parents') || '{}'))[currentSessionId] || null; } catch (_e) {} return false && _p ? (<><style>{'.stoic-cont{transition:background .15s}.stoic-cont:hover{background:rgba(128,128,128,0.12)}'}</style><div role="button" className="stoic-cont" onClick={() => handleSessionClick(_p.id)} style={{ cursor: 'pointer', margin: '4px 0 22px', padding: '12px 16px', width: '100%', boxSizing: 'border-box', border: '1px solid rgba(128,128,128,0.3)', borderRadius: 12 }}><div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11.5, color: 'rgba(128,128,128,0.95)' }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg>Continued from</div><div style={{ marginTop: 3, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{_p.title}</div></div></>) : null; })()}
{messages.map((msg, idx) => (
                  <div
                    key={msg.id || idx}
                    data-role={msg.role}
                    ref={(el) => { messageRefs.current[msg.id || idx] = el; }}
                  >{(() => { let _p = null; try { _p = (JSON.parse(localStorage.getItem('stoic-branch-parents') || '{}'))[currentSessionId] || null; } catch (_e) {} return _p && _p.n === idx ? (<div className="stoic-from" role="button" onClick={() => handleSessionClick(_p.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '26px 0', cursor: 'pointer', color: 'rgba(128,128,128,0.95)', fontSize: 13 }}><span style={{ flex: 1, borderTop: '1px solid rgba(128,128,128,0.3)' }} /><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg>From {String(_p.title || 'previous chat').replace(/^Branch \u2022 /, '')}</span><span style={{ flex: 1, borderTop: '1px solid rgba(128,128,128,0.3)' }} /></div>) : null; })()}
                    {msg.role === 'assistant' && (msg.streaming || (msg.steps && msg.steps.length > 0)) && (
                      (msg.streaming && !msg.content && !(msg.build && msg.build.steps && msg.build.steps.length)) ? ((msg.fileSteps && msg.fileSteps.length > 0) ? <StoicThinking steps={Object.assign([...(msg.steps || [])], { fileSteps: msg.fileSteps, fileSeconds: msg.fileSeconds })} sources={msg.sources} streaming={msg.streaming} /> : <StoicThinking steps={msg.steps} sources={msg.sources} images={msg.images} streaming={msg.streaming} />) : null
                    )}
                    <MessageBubble
                      message={(idx === messages.length - 1 && !msg.streaming) ? msg : { ...msg, followUps: [] }} isUser={msg.role === 'user'} isStreaming={msg.streaming}
                      onSendQuery={handleSendQuery}
                      onRegenerate={regenerateMessage}
                      onFeedback={(type) => handleMessageFeedback(msg.id, type)}
                      onOpenSources={openSourcesPanel} onOpenImages={openImagesPanel}
                      onOpenSourceDetail={openSourceDetail} onOpenEntity={openEntityDetail}
                    />
                    
                  </div>
                ))}
                {opening && messages.length === 0 && (<div aria-hidden="true" style={{ paddingTop: 24 }}><style>{'@keyframes stoicPulse{0%,100%{opacity:.18}50%{opacity:.45}}'}</style>{[62, 88, 74, 46].map((w, i) => (<div key={i} style={{ height: 12, width: w + '%', borderRadius: 6, background: '#222', marginBottom: 14, animation: 'stoicPulse 1.3s ease-in-out infinite', animationDelay: (i * 0.12) + 's' }} />))}</div>)}{(() => { let _p = null; try { _p = (JSON.parse(localStorage.getItem('stoic-branch-parents') || '{}'))[currentSessionId] || null; } catch (_e) {} return _p && _p.n === messages.length ? (<div className="stoic-from" role="button" onClick={() => handleSessionClick(_p.id)} style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '26px 0', cursor: 'pointer', color: 'rgba(128,128,128,0.95)', fontSize: 13 }}><span style={{ flex: 1, borderTop: '1px solid rgba(128,128,128,0.3)' }} /><span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg>From {String(_p.title || 'previous chat').replace(/^Branch \u2022 /, '')}</span><span style={{ flex: 1, borderTop: '1px solid rgba(128,128,128,0.3)' }} /></div>) : null; })()}<div ref={messagesEndRef} /><div ref={spacerRef} aria-hidden="true" style={{ height: 0, flexShrink: 0 }} />
              </div>
            </div>

            {showScrollButton && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                  <ScrollDownButton onClick={scrollToBottom} loading={!!(messages && messages.length && messages[messages.length - 1].streaming)} />
                </div>
              )}

            <ConversationNavigator
              messages={messages}
              activeId={activeMsgId}
              onJump={handleJumpToMessage}
              hidden={panelOpen}
            />
          </div>
          <div className="flex-shrink-0 bg-black p-4">
            <div className="max-w-3xl mx-auto">
              {forkPending && (<div /* FORK-BAR3 */ style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '0 16px -20px', padding: '8px 12px 26px', borderRadius: '14px 14px 0 0', backgroundColor: 'rgba(255,255,255,0.07)', fontSize: 11.5, color: 'rgba(255,255,255,0.55)' }}><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="6" y1="3" x2="6" y2="15" /><circle cx="18" cy="6" r="3" /><circle cx="6" cy="18" r="3" /><path d="M18 9a9 9 0 0 1-9 9" /></svg><span style={{ flex: 1 }}>New branch &middot; send a message to start it</span><button type="button" title="Cancel" onClick={() => setForkPending(null)} style={{ display: 'flex', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', padding: 2 }}><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><line x1="6" y1="6" x2="18" y2="18" /><line x1="18" y1="6" x2="6" y2="18" /></svg></button></div>)}
<SearchBox
                onSend={forkSend} loading={loading} answering={!!(typeof messages !== 'undefined' && messages && messages.length && String((messages[messages.length - 1] || {}).content || '').length > 0)} onStop={handleStop} onOpenVoice={handleOpenVoice}
                model={selectedModel} onModelChange={setSelectedModel} incognito={incognito} sessionId={currentSessionId}
                onFileUploaded={handleFileUploaded} deepResearchEnabled={deepResearchEnabled}
                onToggleDeepResearch={() => setDeepResearchEnabled(v => !v)} codeAnalysisEnabled={codeAnalysisEnabled}
                onToggleCodeAnalysis={() => setCodeAnalysisEnabled(v => !v)} onAddLocation={handleAddLocation}
                onConnectApps={handleConnectApps}
                liveStep={liveStep}
                computerOpen={computerOpen}
                onToggleComputer={() => setComputerOpen((v) => !v)}
                computerScenes={computerScenes}
              />
            </div>
          </div>
        </div>

        <StoicComputerPanel
          open={computerOpen}
          onClose={() => setComputerOpen(false)}
          scenes={computerScenes}
        />

        <div id="paste-dock" className="h-full flex-shrink-0 flex" />
      <SideCanvas />
<SourcesPanel
          open={panelOpen} onClose={closePanel}
          sources={panelSourcesToShow} images={panelImagesToShow}
          steps={panelStepsToShow} streaming={panelStreamingToShow}
          focusedItem={focusedItem}
          onBack={handlePanelBack} onSelectSource={(s) => setFocusedItem({ type: 'source', data: s })}
          tab={panelTab} onTabChange={handlePanelTabChange} onImageClick={() => {}} onAskMore={handleAskMore}
        />
      </div>
      {voiceOpen && <VoiceOverlay onClose={() => setVoiceOpen(false)} onSend={sendMessage} />}
    </>
  );
}


const TOK = { buf: '', timer: null, patch: null };
function drainTok() {
  if (!TOK.buf) { clearInterval(TOK.timer); TOK.timer = null; return; }
  const n = Math.max(2, Math.ceil(TOK.buf.length / 10));
  const part = TOK.buf.slice(0, n);
  TOK.buf = TOK.buf.slice(n);
  if (TOK.patch) TOK.patch((msg) => ({ ...msg, content: (msg.content || '') + part }));
}
function pushTok(s) {
  TOK.buf += s;
  if (!TOK.timer) TOK.timer = setInterval(drainTok, 28);
}
function flushTok() {
  if (TOK.timer) { clearInterval(TOK.timer); TOK.timer = null; }
  if (TOK.buf && TOK.patch) { const rest = TOK.buf; TOK.buf = ''; TOK.patch((msg) => ({ ...msg, content: (msg.content || '') + rest })); }
  TOK.buf = '';
}