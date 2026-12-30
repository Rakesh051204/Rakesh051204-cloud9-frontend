import './searchsuggest.js';
import './searchbox.css';
import QueueBar from './QueueBar';
import NewPane from './NewPane';
import "./micSounds";
import { connectorsApi } from '../api/connectors';
import { FaGithub as __FaGithub } from 'react-icons/fa';
import { SiNotion as __SiNotion, SiGmail as __SiGmail } from 'react-icons/si';
import MicMenu from './MicMenu';
import { Pencil as __PencilIcon } from "lucide-react";
import { Download as __DlIcon, Maximize2 as __MaxIcon, Minimize2 as __MinIcon, Copy as __CopyIcon, FileText as __FtIcon } from "lucide-react";
import { createPortal as __stoicPortal } from 'react-dom';
import ConnectorsPanel from "./ConnectorsPanel";
import MoreToolsPanel from "./MoreToolsPanel";
import { useState, useRef, useEffect, useLayoutEffect } from "react";
import { createPortal } from "react-dom";
import {
  Plus,
  ArrowUp,
  Square,
  Paperclip,
  X,
  Check,
  Brain,
  Zap,
  Image as ImageIcon,
  FileText,
  Globe,
  Plug,
  MapPin,
  ChevronRight,
  Monitor,
} from "lucide-react";
import { SEARCH_MODES } from "../config/searchModes";
import { getDailyPitchRatio } from "../utils/dailySound";
import StoicSkull from "./StoicSkull";

const API_BASE = "http://localhost:3001";

const PLACEHOLDER_PHRASES = [
  "Ask anything",
  "Stoic is ready to think this through",
  "What's on your mind?",
  "Let's dig into something",
  "Ask, and I'll go find out",
  "Curious about something? Ask away",
  "What should we figure out today?",
];
const INCOGNITO_PLACEHOLDER = "Ask privately — this won't be saved";

const DARK_BG = "#0d0d0c";
const DARK_HOVER = "#191918";
const DARK_BORDER = "rgba(255,255,255,0.14)";
const LIGHT_TEXT = "#F2F2F0";
const LIGHT_TEXT_SOFT = "rgba(242,242,240,0.6)";
const LIGHT_TEXT_FAINT = "rgba(242,242,240,0.4)";
const WHITE = "#FFFFFF";
const MIC_WHITE = "#FFFFFF";

const SILVER_BORDER_IDLE = "#C0C0C0";
const SILVER_BORDER_FOCUS = "#9A9AA0";

const ACCEPT_ANY_FILE =
  "image/*,video/*,audio/*,.pdf,.doc,.docx,.txt,.md,.csv,.json,.zip,.rar,.7z,.xlsx,.xls,.ppt,.pptx";

const TEXTAREA_MIN_HEIGHT = 24;
const TEXTAREA_MAX_HEIGHT = 220;
const __TilePrev = ({ url }) => { const [tx, setTx] = useState(''); useEffect(() => { let on = true; fetch(url).then((r) => r.text()).then((s) => { if (on) setTx(String(s).slice(0, 260)); }).catch(() => {}); return () => { on = false; }; }, [url]); return (<div style={{ position: 'absolute', inset: 0, padding: '8px 9px', overflow: 'hidden', background: '#ffffff', color: '#374151', fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 6.5, lineHeight: '9px', whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>{tx}</div>); };
/* MENU-V2 */
const __SlackLogo = (p) => (<svg width={p.size} height={p.size} viewBox="0 0 122.8 122.8"><path d="M25.8,77.6c0,7.1-5.8,12.9-12.9,12.9C5.8,90.5,0,84.7,0,77.6c0-7.1,5.8-12.9,12.9-12.9h12.9V77.6z" fill="#E01E5A" /><path d="M32.3,77.6c0-7.1,5.8-12.9,12.9-12.9c7.1,0,12.9,5.8,12.9,12.9v32.3c0,7.1-5.8,12.9-12.9,12.9c-7.1,0-12.9-5.8-12.9-12.9V77.6z" fill="#E01E5A" /><path d="M45.2,25.8c-7.1,0-12.9-5.8-12.9-12.9C32.3,5.8,38.1,0,45.2,0c7.1,0,12.9,5.8,12.9,12.9v12.9H45.2z" fill="#36C5F0" /><path d="M45.2,32.3c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9H12.9C5.8,58.1,0,52.3,0,45.2c0-7.1,5.8-12.9,12.9-12.9H45.2z" fill="#36C5F0" /><path d="M97,45.2c0-7.1,5.8-12.9,12.9-12.9c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9H97V45.2z" fill="#2EB67D" /><path d="M90.5,45.2c0,7.1-5.8,12.9-12.9,12.9c-7.1,0-12.9-5.8-12.9-12.9V12.9C64.7,5.8,70.5,0,77.6,0c7.1,0,12.9,5.8,12.9,12.9V45.2z" fill="#2EB67D" /><path d="M77.6,97c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9c-7.1,0-12.9-5.8-12.9-12.9V97H77.6z" fill="#ECB22E" /><path d="M77.6,90.5c-7.1,0-12.9-5.8-12.9-12.9c0-7.1,5.8-12.9,12.9-12.9h32.3c7.1,0,12.9,5.8,12.9,12.9c0,7.1-5.8,12.9-12.9,12.9H77.6z" fill="#ECB22E" /></svg>);
const __CamIcon = (p) => (<svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" /><circle cx="12" cy="13" r="4" /></svg>);
const __ImgIcon = (p) => (<svg width={p.size} height={p.size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></svg>);
const __libType = (i) => { const u = String(i.url || ''); const n = String(i.name || '') + u.slice(0, 200); const k = String(i.kind || i.type || '').toLowerCase(); if (k.indexOf('image') > -1 || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(n) || /^data:image/.test(u)) return 'image'; if (/app|game|site|web|html/.test(k) || /\.html?(\?|$)/i.test(n)) return 'app'; return 'doc'; };
const __libDate = (i) => { const v = i.createdAt || i.created_at || i.created || i.ts || i.time || i.date || i.savedAt; if (!v) return 0; const d = new Date(typeof v === 'number' && v < 1e11 ? v * 1000 : v); const x = d.getTime(); return isNaN(x) ? 0 : x; };
const __libGroup = (t) => { if (!t) return 'Earlier'; const now = new Date(); const d = new Date(t); const days = Math.floor((new Date(now.getFullYear(), now.getMonth(), now.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate())) / 86400000); if (days <= 0) return 'Today'; if (days === 1) return 'Yesterday'; if (days <= 7) return 'Earlier this week'; if (d.getFullYear() === now.getFullYear()) return 'Earlier this year'; return 'Older'; };
const __libWhen = (t) => { if (!t) return ''; const d = new Date(t); return __libGroup(t) === 'Today' ? d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
/* RICH-INPUT */
const __richCss = (c, link) => ['h1{font-size:1.55em;font-weight:700;line-height:1.25;margin:.2em 0}', 'h2{font-size:1.3em;font-weight:700;line-height:1.3;margin:.2em 0}', 'h3{font-size:1.12em;font-weight:700;margin:.2em 0}', 'ul{list-style:disc;padding-left:1.5em;margin:.2em 0}', 'ol{list-style:decimal;padding-left:1.5em;margin:.2em 0}', 'code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:rgba(124,131,219,.16);padding:1px 5px;border-radius:5px}', 'pre{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:rgba(124,131,219,.12);padding:8px 10px;border-radius:10px;margin:.3em 0;white-space:pre-wrap}', 'blockquote{border-left:3px solid #7C83DB;padding-left:10px;margin:.2em 0;opacity:.9}', 'a{color:' + link + ';text-decoration:underline}', 'b,strong{font-weight:700}'].map((r) => '.' + c + ' ' + r).join('');
const __richEsc = (x) => String(x).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const __rmdWrap = (m, k) => { const x = k.match(/^(\s*)([\s\S]*?)(\s*)$/); return x && x[2] ? x[1] + m + x[2] + m + x[3] : k; };
const __rmdNode = (n) => {
  if (n.nodeType === 3) return (n.nodeValue || '').replace(/\u00a0/g, ' ').replace(/\u200b/g, '');
  if (n.nodeType !== 1) return '';
  const t = n.nodeName;
  if (t === 'BR') return (!n.previousSibling && !n.nextSibling) ? '\u0002' : (n.nextSibling ? '\n' : '');
  if (t === 'PRE') return '\u0001```\u0001' + (n.textContent || '') + '\u0001```\u0001';
  const k = Array.prototype.map.call(n.childNodes, __rmdNode).join('');
  if (t === 'B' || t === 'STRONG') return __rmdWrap('**', k);
  if (t === 'I' || t === 'EM') return __rmdWrap('*', k);
  if (t === 'S' || t === 'STRIKE' || t === 'DEL') return __rmdWrap('~~', k);
  if (t === 'CODE') return __rmdWrap('`', k);
  if (t === 'A') { const h = n.getAttribute('href'); return h && k ? '[' + k + '](' + h + ')' : k; }
  if (t === 'H1' || t === 'H2' || t === 'H3') return '\u0001' + '#'.repeat(Number(t.charAt(1))) + ' ' + k.trim() + '\u0001';
  if (t === 'BLOCKQUOTE') return '\u0001> ' + k.trim().replace(/\n/g, '\n> ') + '\u0001';
  if (t === 'UL' || t === 'OL') { let i = 0; return '\u0001' + Array.prototype.map.call(n.children, (li) => { i += 1; return (t === 'OL' ? i + '. ' : '- ') + __rmdNode(li).trim(); }).join('\u0001') + '\u0001'; }
  if (t === 'DIV' || t === 'P') return '\u0001' + k + '\u0001';
  return k;
};
const __richToMd = (el) => __rmdNode(el).replace(/\u0001+/g, '\n').replace(/\n\u0002\n/g, '\n\n').replace(/\u0002/g, '').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
const __mdToHtml = (md) => String(md || '').split('\n').map((ln) => __richEsc(ln).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/~~(.+?)~~/g, '<s>$1</s>').replace(/`(.+?)`/g, '<code>$1</code>').replace(/(^|[^*])\*([^*\s][^*]*?)\*(?!\*)/g, '$1<i>$2</i>')).join('<br>');
const __richSan = (el) => {
  const ok = { B: 1, STRONG: 1, I: 1, EM: 1, S: 1, STRIKE: 1, DEL: 1, CODE: 1, H1: 1, H2: 1, H3: 1, UL: 1, OL: 1, LI: 1, DIV: 1, P: 1, BLOCKQUOTE: 1, PRE: 1 };
  const colOk = (c) => /^(#[0-9a-f]{3,8}|rgba?\([\d\s.,%]+\))$/i.test(String(c || '').trim());
  const walk = (n) => {
    if (n.nodeType === 3) return __richEsc(n.nodeValue || '');
    if (n.nodeType !== 1) return '';
    const t = n.nodeName;
    const k = Array.prototype.map.call(n.childNodes, walk).join('');
    if (t === 'BR') return '<br>';
    if (t === 'FONT') { const c = n.getAttribute('color'); const f = n.getAttribute('face'); let s = ''; if (colOk(c)) s += 'color:' + c + ';'; if (f && /^[A-Za-z0-9 ,-]{1,60}$/.test(f)) s += 'font-family:' + f + ' !important;'; return s ? '<span style="' + s + '">' + k + '</span>' : k; }
    if (t === 'SPAN') { const st = n.style || {}; let s = ''; if (colOk(st.backgroundColor)) s += 'background-color:' + st.backgroundColor + ';'; if (colOk(st.color)) s += 'color:' + st.color + ';'; if (st.fontFamily && /^[A-Za-z0-9 ,'"-]{1,80}$/.test(st.fontFamily)) s += 'font-family:' + st.fontFamily.replace(/"/g, '') + ' !important;'; return s ? '<span style="' + s + '">' + k + '</span>' : k; }
    if (t === 'A') { const h = n.getAttribute('href') || ''; return /^https?:\/\//i.test(h) ? '<a href="' + h.replace(/"/g, '%22') + '" target="_blank" rel="noreferrer">' + k + '</a>' : k; }
    if (ok[t]) { const g = t.toLowerCase(); return '<' + g + '>' + k + '</' + g + '>'; }
    return k;
  };
  return Array.prototype.map.call(el.childNodes, walk).join('');
};

function categorizeClientSide(file) {
  const name = file.name || "";
  const ext = name.slice(name.lastIndexOf(".")).toLowerCase();
  if (file.type?.startsWith("image/")) return "image";
  if (file.type?.startsWith("video/")) return "video";
  if (file.type?.startsWith("audio/")) return "audio";
  if (ext === ".pdf") return "pdf";
  if ([".doc", ".docx"].includes(ext)) return "docx";
  if ([".zip", ".rar", ".7z"].includes(ext)) return "archive";
  if ([".xlsx", ".xls", ".csv"].includes(ext)) return "spreadsheet";
  if ([".ppt", ".pptx"].includes(ext)) return "presentation";
  return "other";
}

function extLabel(name = "") {
  const parts = name.split(".");
  return parts.length > 1 ? parts.pop().toUpperCase().slice(0, 4) : "FILE";
}

const FILE_TYPE_META = {
  pdf:          { color: "#DC3B26", label: "PDF" },
  docx:         { color: "#2B579A", label: "DOC" },
  spreadsheet:  { color: "#217346", label: "XLS" },
  presentation: { color: "#D24726", label: "PPT" },
  archive:      { color: "#C9A227", label: "ZIP" },
  video:        { color: "#B23B6B", label: "MP4" },
  audio:        { color: "#1E9E94", label: "AUD" },
  other:        { color: "#6B6B67", label: "FILE" },
};

function getFileTypeMeta(category, name) {
  const base = FILE_TYPE_META[category] || FILE_TYPE_META.other;
  const ext = extLabel(name);
  if (category === "spreadsheet" || category === "other") {
    return { ...base, label: ext };
  }
  return base;
}

function FileGlyph({ color, label, size = 38 }) {
  const w = size, h = size * 1.15;
  return (
    <svg width={w} height={h} viewBox="0 0 34 39" fill="none" style={{ flexShrink: 0 }}>
      <path
        d="M4 2h17l9 9v24a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"
        fill={color}
      />
      <path d="M21 2v7a2 2 0 0 0 2 2h7" fill="#ffffff" opacity="0.28" />
      <text
        x="16"
        y="30"
        textAnchor="middle"
        fontSize="8.5"
        fontWeight="800"
        fill="#ffffff"
        fontFamily="Arial, Helvetica, sans-serif"
        letterSpacing="0.2"
      >
        {label}
      </text>
    </svg>
  );
}

function VoiceWaveIcon({ size = 20, color = "#F2F2F0" }) {
  const bars = [6, 11, 15, 11, 6];
  const barWidth = 2.4, gap = 2.6;
  const totalWidth = bars.length * barWidth + (bars.length - 1) * gap;
  const startX = (size - totalWidth) / 2;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} fill="none">
      {bars.map((h, i) => {
        const x = startX + i * (barWidth + gap);
        const y = (size - h) / 2;
        return <rect key={i} x={x} y={y} width={barWidth} height={h} rx={barWidth/2} fill={color} />;
      })}
    </svg>
  );
}

function HeartbeatMicIcon({ size = 22, active = false, color = MIC_WHITE, glowColor = WHITE }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      style={{ filter: active ? `drop-shadow(0 0 4px ${glowColor})` : "none", transition: "filter 0.2s ease" }}
    >
      <circle cx="2.5" cy="9.5" r="1" fill={active ? glowColor : color} />
      <line x1="3.5" y1="9.5" x2="7" y2="9.5" stroke={active ? glowColor : color} strokeWidth="1.2" />
      <circle cx="21.5" cy="7.5" r="1" fill={active ? glowColor : color} />
      <line x1="20.5" y1="7.5" x2="17" y2="7.5" stroke={active ? glowColor : color} strokeWidth="1.2" />
      <path d="M12 2.5c-2 0-3.5 1.5-3.5 3.5v6c0 2 1.5 3.5 3.5 3.5s3.5-1.5 3.5-3.5V6c0-2-1.5-3.5-3.5-3.5z" stroke={active ? glowColor : color} strokeWidth="1.3" />
      <path d="M7 9.5h2l1-2.5 1.5 5 1-4 0.8 1.5H17" stroke={active ? glowColor : color} strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" style={active ? { animation: "heartbeatDash 1s ease-in-out infinite" } : undefined} />
      <path d="M6.5 13.5a5.5 5.5 0 0 0 11 0" stroke={active ? glowColor : color} strokeWidth="1.3" strokeLinecap="round" />
      <line x1="12" y1="19" x2="12" y2="21.5" stroke={active ? glowColor : color} strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

const ECG_BLIP_PATH = "M0,14 L40,14 L52,14 L58,4 L64,24 L70,8 L76,14 L92,14 L108,14 L118,14 L124,2 L130,26 L136,10 L142,14 L158,14 L400,14";
function EcgClickPulse({ triggerKey, color = WHITE }) {
  return null;
  const pathRef = useRef(null);
  useEffect(() => {
    if (!triggerKey) return;
    const path = pathRef.current;
    if (!path) return;
    path.style.transition = "none";
    path.style.opacity = "1";
    path.setAttribute("stroke-dashoffset", "500");
    path.getBoundingClientRect();
    path.style.transition = "stroke-dashoffset 700ms cubic-bezier(.4,0,.2,1), opacity 250ms ease 550ms";
    requestAnimationFrame(() => path.setAttribute("stroke-dashoffset", "0"));
    const fade = setTimeout(() => { path.style.opacity = "0"; }, 700);
    return () => clearTimeout(fade);
  }, [triggerKey]);
  return (
    <svg viewBox="0 0 400 28" preserveAspectRatio="none" style={{ position: "absolute", left:0, right:0, top:"50%", transform:"translateY(-50%)", width:"100%", height:28, pointerEvents:"none" }}>
      <path ref={pathRef} d={ECG_BLIP_PATH} fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="500" strokeDashoffset="500" style={{ opacity:0 }} />
    </svg>
  );
}

const MENTION_OPTIONS = [
  {
    id: "image", label: "Create an image", keywords: ["image","img","create"], insert: "@create-image ",
    icon: ImageIcon, bg: "#3a2a1f", fg: "#e8a765",
    hint: "Generates an image from your description.",
    examples: ["A watercolor mountain sunset", "A minimal logo for a coffee brand", "A cyberpunk city street at night"],
  },
  {
    id: "write", label: "Write or edit", keywords: ["write","edit"], insert: "@write-edit ",
    icon: FileText, bg: "#1f2a3a", fg: "#6ba3e8",
    hint: "Drafts, rewrites, or polishes text for you.",
    examples: ["Write a follow-up email to a client", "Rewrite this paragraph to sound more formal", "Fix grammar in my cover letter"],
  },
  {
    id: "search", label: "Search the web", keywords: ["search","web"], insert: "@web-search ",
    icon: Globe, bg: "#1f3a28", fg: "#5fbb7a",
    hint: "Looks up current info and cites its sources.",
    examples: ["Who is the CEO of Perplexity?", "Latest OpenAI news", "Current NVIDIA stock price"],
  },
];

export default function SearchBox({
  onSend,
  loading,
  onStop,
  onOpenVoice,
  incognito = false,
  model = "openai/gpt-oss-120b",
  onModelChange,
  sessionId,
  onFileUploaded,
  deepResearchEnabled = false,
  onToggleDeepResearch,
  codeAnalysisEnabled = false,
  onToggleCodeAnalysis,
  onAddLocation,
  onConnectApps,
  liveStep,
  completed = false,
  elapsedSeconds = null,
  computerOpen,
  answering = false,
  onToggleComputer,
}) {
  const [query, setQuery] = useState("");
  const [replyQuote, setReplyQuote] = useState("");
  window.__stoicReplySet = (q) => { setReplyQuote(String(q || "").replace(/^>\s*/, "").trim()); };
  const dk = 'stoic_draft_' + (window.__stoicInChat ? (sessionId || 'x') : 'home');
  const loadedKey = useRef(null);
  useEffect(() => {
    if (loadedKey.current === dk) return;
    loadedKey.current = dk;
    let v = '';
    try { v = sessionStorage.getItem(dk) || localStorage.getItem(dk) || ''; } catch (e) {}
    setQuery(v);
  }, [dk]);
  useEffect(() => {
    if (loadedKey.current !== dk) return undefined;
    const t = setTimeout(() => {
      try { if (query) { try { sessionStorage.setItem(dk, query); } catch (e1) {} try { localStorage.setItem(dk, query); } catch (e2) {} } else { sessionStorage.removeItem(dk); localStorage.removeItem(dk); } } catch (e) {}
    }, 150);
    return () => clearTimeout(t);
  }, [query, dk]);
  const [mentionOpen, setMentionOpen] = useState(false);
  const [mentionFilter, setMentionFilter] = useState("");
  const [activeMentionCard, setActiveMentionCard] = useState(null);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [menuView, setMenuView] = useState("main");
  useEffect(() => { if (!showAttachMenu) setMenuView("main"); }, [showAttachMenu]);
  const [menuPhase, setMenuPhase] = useState("measuring");
  const [attachedFiles, setAttachedFiles] = useState([]);
  /* STOIC-QUEUE */ const [queued, setQueued] = useState([]); const _qRef = useRef(null);
  const _qEdit = (i) => { const it = queued[i]; if (!it) return; setQueued((q) => q.filter((_, k) => k !== i)); try { let p = _qRef.current; let ta = null; while (p && !ta) { ta = p.querySelector ? p.querySelector('textarea') : null; p = p.parentElement; } if (ta) { const set = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set; set.call(ta, it.text); ta.dispatchEvent(new Event('input', { bubbles: true })); ta.focus(); } } catch (_e) {} };
  const _qNow = (i) => { setQueued((q) => (q[i] ? [q[i]].concat(q.filter((_, k) => k !== i)) : q)); try { onStop?.(); } catch (_e) {} };
  const _qMove = (from, to) => setQueued((q) => { const n = q.slice(); const m = n.splice(from, 1)[0]; n.splice(to, 0, m); return n; });
  /* PROC-GRACE */ const [, setProcTick] = useState(0);
  useEffect(() => { const _w = attachedFiles.filter((f) => f.doneAt && Date.now() - f.doneAt < 2500); if (!_w.length) return; const _t = setTimeout(() => setProcTick((n) => n + 1), 2550); return () => clearTimeout(_t); }, [attachedFiles]);
  useEffect(() => { if (!loading && queued.length) { const [_n, ..._r] = queued; setQueued(_r); onSend?.(_n.text, _n.opts); } }, [loading, queued]);
  const [pasteOpen, setPasteOpen] = useState(null);
  useEffect(() => { try { window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: !!pasteOpen })); } catch (_e) {} }, [pasteOpen]);
  useEffect(() => () => { try { window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: false })); } catch (_e) {} }, []);
  const [pasteFile, setPasteFile] = useState(0);
  const [pasteWide, setPasteWide] = useState(false);
  /* FILE-PANEL */ const [fileOpen, setFileOpen] = useState(null);
  const [fileWide, setFileWide] = useState(false); const [newKind, setNewKind] = useState(null); /* stoicNewKind */ useEffect(() => { setNewKind(null); }, [fileOpen]);
  /* CANVAS-PLUS */ const [plusOpen, setPlusOpen] = useState(false);
  /* PICKER */ const [pickerOpen, setPickerOpen] = useState(false); const [pickerQ, setPickerQ] = useState(''); const [pickerType, setPickerType] = useState('all'); const [pickerSel, setPickerSel] = useState(0); const [pickerSet, setPickerSet] = useState([]);
  const [cStatus, setCStatus] = useState({});
  const refreshConn = async () => { try { const r = await connectorsApi.list(); const mm = {}; ((r && r.connectors) || []).forEach((c) => { mm[c.provider] = c; }); setCStatus(mm); } catch (_e) {} };
  useEffect(() => { if (showAttachMenu) refreshConn(); }, [showAttachMenu]);
  const toggleConn = async (id) => {
    const key = id === 'gmail' ? 'google' : id;
    const on = !!(cStatus[key] && cStatus[key].connected);
    if (!on) { if (id === 'github') connectorsApi.connectGithub(); else if (id === 'notion') connectorsApi.connectNotion(); else if (id === 'slack') connectorsApi.connectSlack(); else connectorsApi.connectGoogle(); return; }
    setCStatus((s) => Object.assign({}, s, { [key]: Object.assign({}, s[key], { connected: false }) }));
    try { await connectorsApi.disconnect(key); } catch (_e) {}
    refreshConn();
  };
  const takeShot = async () => {
    try {
      const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, preferCurrentTab: true });
      const v = document.createElement('video'); v.srcObject = stream; v.muted = true; await v.play(); await new Promise((r) => setTimeout(r, 350));
      const cv = document.createElement('canvas'); cv.width = v.videoWidth; cv.height = v.videoHeight; cv.getContext('2d').drawImage(v, 0, 0);
      stream.getTracks().forEach((tk) => tk.stop());
      cv.toBlob((b) => { if (b) uploadFile(new File([b], 'screenshot-' + Date.now() + '.png', { type: 'image/png' })); }, 'image/png');
    } catch (_e) {}
  };
  /* FMT-BAR */ const [fmtBar, setFmtBar] = useState(null); const [fmtMenu, setFmtMenu] = useState(null); const [fmtX, setFmtX] = useState(0);
  useEffect(() => { const h = () => { const el = inputRef.current; const sel = window.getSelection(); if (!el || !sel || sel.rangeCount === 0 || sel.isCollapsed || !el.contains(sel.anchorNode)) { setFmtBar(null); setFmtMenu(null); return; } const r = sel.getRangeAt(0).getBoundingClientRect(); setFmtBar({ top: Math.max(8, r.top - 48), left: Math.max(8, r.left) }); }; document.addEventListener('selectionchange', h); return () => document.removeEventListener('selectionchange', h); }, []);
  const fmtApply = (kind, val) => {
    const el = inputRef.current; if (!el) return; el.focus();
    const ex = (c, v) => { try { document.execCommand(c, false, v); } catch (_e) {} };
    ex('styleWithCSS', false);
    if (kind === 'bold') ex('bold');
    else if (kind === 'italic') ex('italic');
    else if (kind === 'strike') ex('strikeThrough');
    else if (kind === 'code') { const s = String(window.getSelection() || ''); if (s) ex('insertHTML', '<code>' + __richEsc(s) + '</code>'); }
    else if (kind === 'link') { const u = window.prompt('Link URL', 'https://'); if (u && /^https?:\/\//i.test(u)) ex('createLink', u); }
    else if (kind === 'h1' || kind === 'h2' || kind === 'h3') ex('formatBlock', '<' + kind + '>');
    else if (kind === 'text') ex('formatBlock', '<div>');
    else if (kind === 'ol') ex('insertOrderedList');
    else if (kind === 'ul') ex('insertUnorderedList');
    else if (kind === 'quote') ex('formatBlock', '<blockquote>');
    else if (kind === 'codeblock') ex('formatBlock', '<pre>');
    else if (kind === 'color') ex('foreColor', val);
    else if (kind === 'hilite') { ex('styleWithCSS', true); ex('hiliteColor', val); ex('styleWithCSS', false); }
    else if (kind === 'font') { ex('fontName', val); try { el.querySelectorAll('font[face]').forEach((n) => { const fc = n.getAttribute('face'); n.style.setProperty('font-family', "'" + fc + "', " + (fc === 'Georgia' ? 'serif' : fc === 'Consolas' ? 'monospace' : fc === 'Segoe Script' ? 'cursive' : 'sans-serif'), 'important'); }); } catch (_x) {} }
    else if (kind === 'clear') { ex('removeFormat'); ex('formatBlock', '<div>'); }
    setFmtMenu(null);
    requestAnimationFrame(() => { try { handleRichInput(); } catch (_e) {} });
  };
  
  useEffect(() => { if (fileOpen && (attachedFiles.find((x) => x.localId === fileOpen) || {}).type !== 'image') window.dispatchEvent(new CustomEvent('stoic:file-open')); }, [fileOpen]);
  useEffect(() => { const h = () => { setFileOpen(null); setPasteOpen(null); }; window.addEventListener('stoic:close-file', h); return () => window.removeEventListener('stoic:close-file', h); }, []);
  useEffect(() => { if (fileOpen && !attachedFiles.some((x) => x.localId === fileOpen)) setFileOpen(null); }, [attachedFiles, fileOpen]);
  useEffect(() => { try { window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: (!!fileOpen && ((attachedFiles.find((x) => x.localId === fileOpen) || {}).type !== 'image')) || !!pasteOpen })); } catch (_e) {} }, [fileOpen, pasteOpen]);
  useEffect(() => { if (pasteOpen && !attachedFiles.some((x) => x.name === pasteOpen)) setPasteOpen(null); }, [attachedFiles, pasteOpen]);
  /* stoic-one-canvas */ useEffect(() => { if (fileOpen || pasteOpen) { window.__stoicSwapUntil = Date.now() + 500; window.dispatchEvent(new CustomEvent('stoic:close-panel')); } }, [fileOpen, pasteOpen]);
  useEffect(() => { const h = () => { window.__stoicSwapUntil = Date.now() + 500; setFileOpen(null); setPasteOpen(null); }; window.addEventListener('stoic:close-file', h); return () => window.removeEventListener('stoic:close-file', h); }, []);
  const _chatFiles = useRef({}); const _prevSid = useRef(sessionId);
  useEffect(() => { if (_prevSid.current === sessionId) return; if (_prevSid.current) { _chatFiles.current[_prevSid.current] = attachedFiles; setAttachedFiles(sessionId ? (_chatFiles.current[sessionId] || []) : []); } setPasteOpen(null); _prevSid.current = sessionId; }, [sessionId]);
  /* PASTE-LOAD */ const [pasteStage, setPasteStage] = useState({});
  useEffect(() => { attachedFiles.forEach((f) => { if (/^Pasted text/.test(f.name || '') && pasteStage[f.localId] === undefined) { setPasteStage((p) => ({ ...p, [f.localId]: 0 })); (() => { const _n = String((window.__stoicPasted || {})[f.name] || '').split('\n').length; const _u = _n >= 150 ? 1400 : 600; return [_u, _u * 2, _u * 3]; })().forEach((ms, si) => setTimeout(() => setPasteStage((p) => ({ ...p, [f.localId]: si + 1 })), ms)); } }); }, [attachedFiles]);
  const [mode] = useState(SEARCH_MODES?.[0]?.id ?? "fast");
  const [searchOn, setSearchOn] = useState(true);
  const [computerOn] = useState(false);
  const [isRecording, setIsRecording] = useState(false); const [dictPhase, setDictPhase] = useState("idle"); const [dictSlow, setDictSlow] = useState(false);
  const [placeholderIdx, setPlaceholderIdx] = useState(0);
  const [levels, setLevels] = useState(Array(40).fill(2));
  const [showCancelTip, setShowCancelTip] = useState(false);
  const [voicePop, setVoicePop] = useState(false);
  const [circleHover, setCircleHover] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [pulseKey, setPulseKey] = useState(0);
  /* PER-CHAT-DRAFT: each chat keeps its own draft; nothing leaks between chats */
  const draftsRef = useRef(window.__stoicDrafts || (window.__stoicDrafts = new Map()));
  const prevSidRef = useRef(sessionId);
  const liveDraftRef = useRef({ query: "", files: [] });
  liveDraftRef.current = { query, files: attachedFiles };
  /* DRAFT-REMOUNT: SearchBox remounts when Home swaps layouts; restore on mount, save on unmount */
  useEffect(() => {
    const d = draftsRef.current.get(prevSidRef.current);
    if (d) {
      if (d.query) setQuery(d.query);
      if (d.files && d.files.length) setAttachedFiles(d.files);
    }
    return () => { try { draftsRef.current.set(prevSidRef.current, liveDraftRef.current); } catch (e) { /* ignore */ } };
  }, []);
  useEffect(() => {
    const prev = prevSidRef.current;
    if (prev === sessionId) return;
    prevSidRef.current = sessionId;
    try { draftsRef.current.set(prev, liveDraftRef.current); } catch (e) { /* ignore */ }
    const d = draftsRef.current.get(sessionId);
    setQuery(d ? d.query : "");
    setAttachedFiles(d ? d.files : []);
  }, [sessionId]);
  const inputRef = useRef(null);
  const boxRef = useRef(null);
  const plusButtonRef = useRef(null);
  const attachMenuRef = useRef(null);
  const recognitionRef = useRef(null);
  const preRecordQueryRef = useRef("");
  const manualStopRef = useRef(false);
  const audioCtxRef = useRef(null);
  const analyserRef = useRef(null);
  const micStreamRef = useRef(null);
  const rafRef = useRef(null);
  const dailyPitch = useRef(1);
  const voicePopTimeoutRef = useRef(null);
  const circleHoverTimeoutRef = useRef(null);
  const fileInputRef = useRef(null);

  const MENU_WIDTH = 260, GAP = 8, EDGE_PADDING = 8;

  useEffect(() => {
    dailyPitch.current = getDailyPitchRatio();
  }, []);

  useEffect(() => {
    if (query || incognito || window.__stoicInChat) return;
    const interval = setInterval(() => {
      setPlaceholderIdx((i) => (i + 1) % PLACEHOLDER_PHRASES.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [query, incognito]);

  useEffect(() => {
    if (showAttachMenu) setMenuPhase("measuring");
  }, [showAttachMenu]);

  useLayoutEffect(() => {
    if (!showAttachMenu || menuPhase !== "measuring" || !attachMenuRef.current || !plusButtonRef.current) {
      return;
    }
    const menuEl = attachMenuRef.current;
    const btnRect = plusButtonRef.current.getBoundingClientRect();
    const menuHeight = menuEl.offsetHeight;
    const vw = window.innerWidth;
    const vh = window.innerHeight;

    let left = btnRect.left;
    if (left + MENU_WIDTH + EDGE_PADDING > vw) left = vw - MENU_WIDTH - EDGE_PADDING;
    if (left < EDGE_PADDING) left = EDGE_PADDING;

    const spaceAbove = btnRect.top - GAP;
    const spaceBelow = vh - btnRect.bottom - GAP;

    let top;
    if (menuHeight <= spaceAbove || spaceAbove >= spaceBelow) {
      top = btnRect.top - GAP - menuHeight;
      top = Math.max(top, EDGE_PADDING);
    } else {
      top = btnRect.bottom + GAP;
      const maxTop = Math.max(vh - EDGE_PADDING - menuHeight, EDGE_PADDING);
      top = Math.min(top, maxTop);
    }

    menuEl.style.left = `${left}px`;
    menuEl.style.top = `${top}px`;
    if (top < btnRect.top) {
      menuEl.style.top = "auto";
      menuEl.style.bottom = `${vh - btnRect.top + GAP}px`;
      menuEl.style.maxHeight = `${Math.max(spaceAbove - EDGE_PADDING, 160)}px`;
    } else {
      menuEl.style.bottom = "auto";
      menuEl.style.maxHeight = `${Math.max(spaceBelow - EDGE_PADDING, 160)}px`;
    }
    menuEl.style.visibility = "visible";
    setMenuPhase("ready");
  }, [showAttachMenu, menuPhase]);

  useEffect(() => {
    if (!showAttachMenu) return;
    const remeasure = (e) => { if (e && e.target instanceof Node && attachMenuRef.current && attachMenuRef.current.contains(e.target)) return; setMenuPhase("measuring"); };
    window.addEventListener("resize", remeasure);
    window.addEventListener("scroll", remeasure, true);
    return () => {
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("scroll", remeasure, true);
    };
  }, [showAttachMenu]);

  useEffect(() => {
    function handleClick(e) {
      const clickedBox = boxRef.current && boxRef.current.contains(e.target);
      const clickedMenu = attachMenuRef.current && attachMenuRef.current.contains(e.target);
      if (!clickedBox && !clickedMenu) {
        setMentionOpen(false);
        setShowAttachMenu(false);
      }
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  useEffect(() => {
    return () => {
      clearTimeout(voicePopTimeoutRef.current);
      clearTimeout(circleHoverTimeoutRef.current);
    };
  }, []);

  useEffect(() => {
    return () => {
      manualStopRef.current = true;
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch (e) {}
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      micStreamRef.current?.getTracks().forEach((t) => t.stop());
      audioCtxRef.current?.close();
    };
  }, []);

  useEffect(() => {
    return () => {
      attachedFiles.forEach((f) => {
        if (f.previewUrl) URL.revokeObjectURL(f.previewUrl);
      });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const el = inputRef.current;
    if (!el) return;
    el.style.height = "auto"; el.style.overflowY = "hidden";
    const next = Math.min(Math.max(el.scrollHeight, TEXTAREA_MIN_HEIGHT), TEXTAREA_MAX_HEIGHT);
    el.style.height = `${next}px`; el.style.overflowY = el.scrollHeight > TEXTAREA_MAX_HEIGHT ? "auto" : "hidden";
  }, [query]);

  const filteredMentionOptions = mentionOpen
    ? MENTION_OPTIONS.filter((opt) => {
        if (!mentionFilter) return true;
        const f = mentionFilter.toLowerCase();
        return opt.label.toLowerCase().includes(f) || opt.keywords.some((k) => k.startsWith(f));
      })
    : [];

  /* RICH-SYNC */ useEffect(() => { const el = inputRef.current; if (!el || !el.getAttribute || !el.getAttribute('data-rich-input')) return; if (__richToMd(el) === query) return; el.innerHTML = __mdToHtml(query || ''); try { if (document.activeElement === el) { const rg = document.createRange(); rg.selectNodeContents(el); rg.collapse(false); const sl = window.getSelection(); sl.removeAllRanges(); sl.addRange(rg); } } catch (_e) {} }, [query]);
  const handleRichInput = () => {
    const el = inputRef.current; if (!el) return;
    let md = __richToMd(el);
    if (!el.textContent.replace(/[\u200b\s]/g, '') && !el.querySelector('li')) md = '';
    setQuery(md);
    let before = md;
    try { const sel = window.getSelection(); if (sel && sel.rangeCount && el.contains(sel.anchorNode)) { const rg = sel.getRangeAt(0).cloneRange(); rg.selectNodeContents(el); rg.setEnd(sel.anchorNode, sel.anchorOffset); before = rg.toString(); } } catch (_e) {}
    const match = before.match(/(?:^|\s)@([a-zA-Z]*)$/);
    if (match) { setMentionOpen(true); setMentionFilter(match[1]); } else { setMentionOpen(false); setMentionFilter(''); }
  };
  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    const cursor = e.target.selectionStart ?? value.length;
    const textBeforeCursor = value.slice(0, cursor);
    const match = textBeforeCursor.match(/(?:^|\s)@([a-zA-Z]*)$/);
    if (match) {
      setMentionOpen(true);
      setMentionFilter(match[1]);
    } else {
      setMentionOpen(false);
      setMentionFilter("");
    }
  };

  const selectMention = (option) => {
    const cursor = inputRef.current?.selectionStart ?? query.length;
    const before = query.slice(0, cursor).replace(/@([a-zA-Z]*)$/, "");
    const after = query.slice(cursor);
    const next = `${before}${option.insert}${after}`;
    setQuery(next);
    setMentionOpen(false);
    setMentionFilter("");
    setActiveMentionCard(option);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const handleSubmit = (value = query) => {
    try { const _el = inputRef.current; if (_el && _el.getAttribute && _el.getAttribute('data-rich-input')) { const _h = __richSan(_el); if (/<span style="[^"]*(color|font-family|background)/.test(_h)) { window.__stoicRich = window.__stoicRich || {}; window.__stoicRich[String(value).trim()] = _h; } } } catch (_e) {}
    const _rq = replyQuote; const trimmed = value.trim() ? ((_rq ? "> " + _rq.replace(/\n+/g, " ") + "\n\n" : "") + value.trim()) : ""; if (trimmed && _rq) setTimeout(() => setReplyQuote(""), 0);
    const doneAttachments = attachedFiles.filter((f) => f.status === "done");
    if (!trimmed && doneAttachments.length === 0) return; if (attachedFiles.some((f) => f.status === "uploading" || (f.doneAt && Date.now() - f.doneAt < 2500))) return;

    const attachmentsMeta = doneAttachments.map((f) => ({
      url: f.url || f.previewUrl || (() => { const b = Object.values(f).find((x) => typeof Blob !== "undefined" && x instanceof Blob); return b ? URL.createObjectURL(b) : undefined; })(), /*ATT-URL*/
      id: f.id,
      name: f.name,
      type: f.type,
      previewUrl: f.previewUrl || null,
      blobUrl: f.blobUrl || null,
      mime: f.mime || "", steps: f.steps || [],
    }));

    liveDraftRef.current = { query: "", files: [] }; draftsRef.current.delete(prevSidRef.current); (loading ? ((o) => setQueued((q) => [...q, { text: trimmed, opts: o, count: doneAttachments.length }])) : ((o) => onSend?.(trimmed, o)))({
      mode,
      webSearchOn: searchOn,
      deepResearch: deepResearchEnabled,
      codeAnalysis: codeAnalysisEnabled,
      computer: computerOn,
      model,
      attachments: doneAttachments.map((f) => f.id),
      attachmentsMeta,
    });

    setQuery("");
    setAttachedFiles([]);
    setMentionOpen(false);
    setActiveMentionCard(null);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !mentionOpen) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === "Escape") {
      setMentionOpen(false);
      setActiveMentionCard(null);
    }
  };

  const uploadFile = async (file) => {
    if (!file) return;
    if (!sessionId) {
      alert("Still setting up your session — try attaching again in a second.");
      return;
    }

    const localId = `local-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const category = categorizeClientSide(file);
    const blobUrl = URL.createObjectURL(file);
    const previewUrl = category === "image" ? blobUrl : null;

    setAttachedFiles((prev) => [
      ...prev,
      { localId, id: null, name: file.name, type: category, size: file.size, status: "uploading", previewUrl, blobUrl, mime: file.type },
    ]);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("sessionId", sessionId);

    try {
      const data = await new Promise((resolve, reject) => { const xhr = new XMLHttpRequest(); xhr.open("POST", `${API_BASE}/upload`); xhr.upload.onprogress = (ev) => { if (ev.lengthComputable) { const pct = Math.min(99, Math.round((ev.loaded / ev.total) * 100)); setAttachedFiles((prev) => prev.map((f) => (f.localId === localId ? { ...f, progress: pct } : f))); } }; xhr.upload.onload = () => { /* LIVE-PROC */ setAttachedFiles((prev) => prev.map((f) => (f.localId === localId ? { ...f, processing: true } : f))); }; xhr.onload = () => { try { resolve(JSON.parse(xhr.responseText)); } catch (e) { reject(e); } }; xhr.onerror = () => reject(new Error("network")); xhr.send(formData); });
      if (data.success) {
        setAttachedFiles((prev) =>
          prev.map((f) =>
            f.localId === localId
              ? { ...f, id: data.id, name: data.name || f.name, type: data.type || f.type, status: "done", doneAt: Date.now(), steps: (data.steps || []).map((s) => ({ ...s, images: (s.images || []).map((im) => ({ ...im, url: String(im.url || "").startsWith("http") ? im.url : API_BASE + im.url })) })) }
              : f
          )
        );
        onFileUploaded?.(data);
      } else {
        setAttachedFiles((prev) =>
          prev.map((f) => (f.localId === localId ? { ...f, status: "error" } : f))
        );
      }
    } catch (err) {
      setAttachedFiles((prev) =>
        prev.map((f) => (f.localId === localId ? { ...f, status: "error" } : f))
      );
    }
    setShowAttachMenu(false);
  };

  const removeAttachment = (entry) => {
    setAttachedFiles((prev) => prev.filter((f) => f.localId !== entry.localId));
    if (entry.previewUrl) URL.revokeObjectURL(entry.previewUrl);
    if (entry.id && sessionId) {
      fetch(`${API_BASE}/upload/${entry.id}?sessionId=${encodeURIComponent(sessionId)}`, {
        method: "DELETE",
      }).catch(() => {});
    }
  };

  const handleFilePicked = (e) => {
    Array.from(e.target.files || []).forEach((file) => uploadFile(file));
    e.target.value = "";
  };

  const handlePaste = (e) => {
    const items = e.clipboardData?.items;
    if (!items || items.length === 0) return;
    const files = [];
    for (const item of items) {
      if (item.kind === "file") {
        const file = item.getAsFile();
        if (file) files.push(file);
      }
    }
    if (files.length === 0) { /* PASTE-CARD */ const _pt = (e.clipboardData && e.clipboardData.getData('text/plain')) || ''; if (_pt.length > 500) { e.preventDefault(); try { window.__stoicPasted = window.__stoicPasted || {}; const _pn = 'Pasted text ' + (Object.keys(window.__stoicPasted).length + 1) + '.txt'; window.__stoicPasted[_pn] = _pt; uploadFile(new File([_pt], _pn, { type: 'text/plain' })); } catch (_pe) {} } return; }
    e.preventDefault();
    files.forEach((file) => uploadFile(file));
  };

  const playTone = (freq, duration = 120) => { if (window.__stoicMicSound && window.__stoicMicSound("dict", freq)) return;
    try {
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.frequency.value = freq * dailyPitch.current;
      osc.type = "sine";
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration / 1000);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration / 1000);
    } catch (e) {}
  };

  const startLevelMeter = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: (window.__stoicMicId ? { deviceId: { exact: window.__stoicMicId } } : true), video: false });
      micStreamRef.current = stream; window.__stoicMicLive = true;
      const ctx = new (window.AudioContext || window.webkitAudioContext)();
      audioCtxRef.current = ctx;
      if (ctx.state === "suspended") await ctx.resume();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.5;
      source.connect(analyser);
      analyserRef.current = analyser;
      const data = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const bars = Array.from({ length: 40 }, (_, i) => {
          const v = data[i % data.length] || 0;
          const scaled = Math.pow(v / 255, 0.6) * 24;
          return Math.max(2, Math.min(24, scaled));
        });
        setLevels(bars); try { let _m = 0; for (let _i = 0; _i < 32 && _i < data.length; _i++) _m = Math.max(_m, data[_i]); window.__stoicMicLevel = Math.min(1, _m / 170); } catch (_l) {}
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (e) {
      console.error("Mic level meter failed:", e);
      alert("Couldn't access your microphone. Check the browser's mic permission for this site.");
    }
  };

  const stopLevelMeter = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    micStreamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close();
    audioCtxRef.current = null;
    window.__stoicMicLive = false; window.__stoicMicLevel = 0; setLevels(Array(40).fill(2));
  };

  const toggleDictation = async () => {
    setPulseKey((k) => k + 1);
    if (isRecording) { confirmDictation(); return; }
    if (!navigator.mediaDevices || typeof MediaRecorder === "undefined") {
      alert("Voice input isn't supported in this browser.");
      return;
    }
    window.__dictCancelled = false; setDictPhase("connecting"); setDictSlow(false); clearTimeout(window.__dictSlowT); window.__dictSlowT = setTimeout(() => setDictSlow(true), 6000); const D = (window.__dict = window.__dict || {});
    preRecordQueryRef.current = query;
    manualStopRef.current = false;
    await startLevelMeter();
    const stream = micStreamRef.current;
    if (!stream || window.__dictCancelled) { if (stream) stopLevelMeter(); setDictPhase("idle"); clearTimeout(window.__dictSlowT); return; }
    let rec;
    try { rec = new MediaRecorder(stream); } catch (e) { stopLevelMeter(); alert("Recording isn't supported in this browser."); return; }
    const chunks = [];
    const base = query;
    D.rec = rec; D.peak = 0; clearInterval(D.peakT); D.peakT = setInterval(() => { D.peak = Math.max(D.peak || 0, window.__stoicMicLevel || 0); }, 80);
    rec.ondataavailable = (ev) => { if (ev.data && ev.data.size > 0) chunks.push(ev.data); };
    rec.onstop = async () => { clearInterval(D.liveT); D.liveSeq = (D.liveSeq || 0) + 1;
      stopLevelMeter();
      if (rec.cancelled) { setDictPhase("idle"); return; }
      clearInterval(D.peakT); const blob = new Blob(chunks, { type: rec.mimeType || "audio/webm" }); if ((D.peak || 0) < 0.06) { setQuery(base); setDictPhase("idle"); alert("Your microphone sounds silent (no audio picked up). Click the small arrow next to the mic and choose your real microphone, then check Windows sound input is not muted."); return; }
      if (blob.size < 600) { setQuery(base); setDictPhase("idle"); return; }
      const sep = base && !/\s$/.test(base) ? " " : "";
      setQuery(base + sep + "Transcribing..."); setDictPhase("transcribing");
      try {
        const fd = new FormData();
        fd.append("language", window.__stoicMicLang || "");
        fd.append("audio", blob, "dictation.webm");
        const API = (import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:3001";
        const r = await fetch(API + "/api/transcribe", { method: "POST", body: fd, signal: AbortSignal.timeout(20000) });
        const j = await r.json();
        if (!r.ok) throw new Error(j.error || "failed");
        let text = String(j.text || "").trim(); if (/^(you|thank you|thanks for watching|bye|okay)[.! ]*$/i.test(text) && (D.peak || 0) < 0.3) text = "";
        setQuery(text ? base + sep + text : base); setDictPhase("idle");
      } catch (e) {
        console.error("Dictation failed:", e);
        setQuery(base);
        setDictPhase("idle"); alert("Dictation failed: " + ((e && e.message) || e));
      }
    };
    rec.start(1000); setDictPhase("listening"); setDictSlow(false); clearTimeout(window.__dictSlowT);
        const _seq = (D.liveSeq = (D.liveSeq || 0) + 1); D.liveBusy = false; clearInterval(D.liveT);
        D.liveT = setInterval(async () => {
          if (D.liveBusy || rec.state !== "recording" || chunks.length < 2 || D.liveSeq !== _seq) return;
          D.liveBusy = true;
          try {
            const lb = new Blob(chunks, { type: rec.mimeType || "audio/webm" });
            const lf = new FormData(); lf.append("language", window.__stoicMicLang || ""); lf.append("audio", lb, "live.webm");
            const LAPI = (import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:3001";
            const lr = await fetch(LAPI + "/api/transcribe", { method: "POST", body: lf });
            const lj = await lr.json();
            const ltx = String(lj.text || "").trim();
            if (lr.ok && ltx && rec.state === "recording" && D.liveSeq === _seq && !window.__dictCancelled) { const lsp = base && !/\s$/.test(base) ? " " : ""; setQuery(base + lsp + ltx); }
          } catch (le) {} finally { D.liveBusy = false; }
        }, 2000);
    setIsRecording(true);
    playTone(880);
  };

  const confirmDictation = () => {
    manualStopRef.current = true;
    const rec = window.__dict && window.__dict.rec;
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch (e) {} } else { stopLevelMeter(); }
    setIsRecording(false);
    playTone(440);
  };

  const cancelDictation = () => {
    manualStopRef.current = true;
    const rec = window.__dict && window.__dict.rec;
    if (rec) rec.cancelled = true;
    if (rec && rec.state !== "inactive") { try { rec.stop(); } catch (e) {} }
    stopLevelMeter();
    setQuery(preRecordQueryRef.current);
    setIsRecording(false);
    playTone(300); window.__dictCancelled = true; clearTimeout(window.__dictSlowT); setDictPhase("idle");
  };

  useEffect(() => {
    if (!isRecording) return;
    const handleKey = (e) => {
      if (e.key === "Escape") cancelDictation();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isRecording]);

  const handleCircleClick = () => {
    if (loading) {
      onStop?.();
      return;
    }
    if (query.trim()) {
      handleSubmit();
      return;
    }
    playTone(660, 90);
    setVoicePop(true);
    clearTimeout(voicePopTimeoutRef.current);
    voicePopTimeoutRef.current = setTimeout(() => setVoicePop(false), 420);
    onOpenVoice?.();
  };

  const handleCircleHoverEnter = () => {
    if (loading || query.trim()) return;
    setCircleHover(true);
    clearTimeout(circleHoverTimeoutRef.current);
    circleHoverTimeoutRef.current = setTimeout(() => setCircleHover(false), 500);
    playTone(760, 70);
  };

  const isVoiceIconState = !loading && !query.trim();
  const activePlaceholder = incognito ? INCOGNITO_PLACEHOLDER : (window.__stoicInChat ? "Ask a follow-up" : PLACEHOLDER_PHRASES[placeholderIdx]);

  const attachMenuItems = [
    { id: "upload", icon: Paperclip, label: "Upload or add files", shortcut: "Ctrl+U", onClick: () => { setShowAttachMenu(false); if (fileInputRef.current) fileInputRef.current.click(); } },
    { id: "shot", icon: __CamIcon, label: "Take a screenshot", onClick: () => { setShowAttachMenu(false); takeShot(); } },
    { id: "d1", divider: true },
    { id: "websearch", icon: Globe, label: "Web search", checked: searchOn, onClick: () => setSearchOn((v) => !v) },
    { id: "deepresearch", icon: Brain, label: "Deep research", checked: deepResearchEnabled, onClick: () => onToggleDeepResearch?.() },
    { id: "codeanalysis", icon: Zap, label: "Code / Data analysis", checked: codeAnalysisEnabled, onClick: () => onToggleCodeAnalysis?.() },
    { id: "createimage", icon: __ImgIcon, label: "Create image", onClick: () => { setQuery("Create an image of "); setShowAttachMenu(false); requestAnimationFrame(() => inputRef.current?.focus()); } },
    { id: "location", icon: MapPin, label: "Add location", onClick: () => { onAddLocation?.(); setShowAttachMenu(false); } },
    { id: "more", icon: FileText, label: "More tools", chevron: true, onClick: () => { setMenuView("more"); setMenuPhase("measuring"); } },
    { id: "connect", icon: Plug, label: "Connectors", chevron: true, onClick: () => { setMenuView("connectors"); setMenuPhase("measuring"); } },
  ];

  return (
    <div className="relative w-full mx-auto">
      <div ref={boxRef} className="relative w-full">
        <input ref={fileInputRef} type="file" multiple accept={ACCEPT_ANY_FILE} onChange={handleFilePicked} style={{ display: "none" }} />
        {fileOpen && (() => { const _f = attachedFiles.find((x) => x.localId === fileOpen); if (!_f) return null; if (_f.type === 'image' && (_f.blobUrl || _f.previewUrl)) { const _iu = _f.blobUrl || _f.previewUrl; return __stoicPortal(<div ref={(n) => { if (n) n.focus(); }} tabIndex={-1} onKeyDown={(ev) => { if (ev.key === 'Escape') setFileOpen(null); }} onClick={() => setFileOpen(null)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10000, backgroundColor: 'rgba(0,0,0,0.55)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, outline: 'none' }}><button type="button" onClick={(ev) => { ev.stopPropagation(); setFileOpen(null); }} aria-label="Close" style={{ position: 'absolute', top: 16, right: 16, width: 36, height: 36, borderRadius: 999, border: 'none', backgroundColor: 'rgba(255,255,255,0.14)', color: '#ffffff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><X size={18} /></button><img onClick={(ev) => ev.stopPropagation()} src={_iu} alt={_f.name} style={{ maxWidth: 'min(92vw, 1100px)', maxHeight: '80vh', borderRadius: 14, boxShadow: '0 24px 70px rgba(0,0,0,0.5)', objectFit: 'contain', background: '#ffffff' }} /><div onClick={(ev) => ev.stopPropagation()} style={{ marginTop: 12, color: '#ffffff', fontSize: 13, maxWidth: '80vw', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{_f.name}</div></div>, document.body); } const _narrow = window.innerWidth < 900; const _dk = _narrow ? null : document.getElementById('paste-dock'); const _w = _narrow ? window.innerWidth : Math.round(window.innerWidth * (fileWide ? 0.62 : 0.5)); const _base = { backgroundColor: '#111110', borderLeft: '1px solid rgba(255,255,255,0.12)', display: 'flex', flexDirection: 'column', transition: 'width .32s cubic-bezier(0.22,1,0.36,1)', animation: 'stoicCanvasIn .32s cubic-bezier(0.22,1,0.36,1)', width: _w }; const _st = _dk ? Object.assign({}, _base, { height: '100%', maxWidth: '64vw', flexShrink: 0 }) : Object.assign({}, _base, { position: 'fixed', top: 0, right: 0, height: '100%', maxWidth: (_narrow ? '100vw' : '64vw'), zIndex: 9999, boxShadow: '-12px 0 40px rgba(0,0,0,0.55)' }); const _u = _f.blobUrl || _f.previewUrl; const _t = _f.type; const _ib = { width: 32, height: 32, borderRadius: 8, border: 'none', backgroundColor: 'transparent', color: '#d6d6d2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none', fontSize: 17 }; const _note = (<div style={{ margin: 'auto', textAlign: 'center', padding: 24, color: LIGHT_TEXT_FAINT, fontSize: 14 }}>Preview is not available for {_f.name}.{_u ? <div style={{ marginTop: 14 }}><a href={_u} download={_f.name} style={{ color: '#7C83DB', fontWeight: 600 }}>Download</a></div> : null}</div>); const _body = newKind ? <NewPane kind={newKind} onBack={() => setNewKind(null)} /> : !_u ? _note : _t === 'image' ? <img src={_u} alt={_f.name} style={{ maxWidth: '100%', maxHeight: '100%', margin: 'auto', objectFit: 'contain' }} /> : _t === 'video' ? <video src={_u} controls style={{ width: '100%', maxHeight: '100%', margin: 'auto', background: '#000' }} /> : _t === 'audio' ? <audio src={_u} controls style={{ width: '90%', margin: 'auto' }} /> : _t === 'pdf' ? <iframe src={_u} title={_f.name} style={{ flex: 1, width: '100%', border: 'none', background: '#fff' }} /> : (_t === 'docx' || /\.(txt|md|csv|json|log|js|jsx|ts|py|html|css|xml|yml|yaml)$/i.test(_f.name)) ? <__StoicDocView url={_u} name={_f.name} /> : _note; return __stoicPortal(<div onClick={(ev) => ev.stopPropagation()} style={_st}>{!_dk ? <style data-id="file-shrink">{'@media (min-width:900px){#root{width:calc(100vw - min(' + _w + 'px, 60vw))!important;max-width:calc(100vw - min(' + _w + 'px, 60vw))!important;overflow:hidden!important;transform:translateZ(0)!important;transition:width .25s ease}}'}</style> : null}<div style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '12px 14px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}><div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}><span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}><__FtIcon size={15} color="#d6d6d2" strokeWidth={1.8} style={{ flexShrink: 0 }} /><span style={{ color: '#ffffff', fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{_f.name}</span></span><span style={{ fontSize: 11.5, color: LIGHT_TEXT_FAINT, letterSpacing: '0.04em' }}>{extLabel(_f.name)}{_f.size ? ' \u00b7 ' + (_f.size < 1048576 ? Math.max(1, Math.round(_f.size / 1024)) + ' KB' : (_f.size / 1048576).toFixed(1) + ' MB') : ''}</span></div>{(_u && /\.(txt|md|csv|json|log|js|jsx|ts|py|html|css|xml|yml|yaml)$/i.test(_f.name)) ? <button onClick={() => { try { fetch(_u).then((r) => r.text()).then((tx) => navigator.clipboard.writeText(tx)).catch(() => {}); } catch (_c) {} }} title="Copy" aria-label="Copy" style={_ib}><__CopyIcon size={16} /></button> : null}{_u ? <a href={_u} download={_f.name} title="Download" aria-label="Download" style={_ib}><__DlIcon size={17} /></a> : null}<span style={{ position: 'relative', display: 'flex' }}><button onClick={() => setPlusOpen((v) => !v)} title="New tab" aria-label="New tab" style={_ib}><Plus size={17} /></button>{plusOpen ? (<div style={{ position: 'absolute', top: 36, right: 0, zIndex: 10, minWidth: 160, padding: 6, borderRadius: 14, backgroundColor: '#000000', border: '1px solid rgba(255,255,255,0.14)', boxShadow: '0 8px 28px rgba(0,0,0,0.35)' }}><div style={{ padding: '4px 10px', fontSize: 11.5, color: LIGHT_TEXT_FAINT }}>New</div>{[['Docs', __FtIcon], ['Slides', Monitor], ['Design', ImageIcon], ['Sheet', __FtIcon], ['Notes', __FtIcon], ['Code', Monitor], ['Mind map', ImageIcon], ['Whiteboard', ImageIcon], ['Chart', ImageIcon], ['Kanban', Monitor], ['Animation', ImageIcon], ['Mobile app', Monitor]].map(([_n, _I]) => (<button key={_n} onClick={() => { setPlusOpen(false); try { window.dispatchEvent(new CustomEvent('stoic:canvas-new', { detail: _n.toLowerCase() })); } catch (_e) {} }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '7px 10px', border: 'none', borderRadius: 8, background: 'transparent', color: '#e8e8e4', fontSize: 13.5, cursor: 'pointer', textAlign: 'left' }}><_I size={15} />{_n}</button>))}</div>) : null}</span><button onClick={() => setFileWide((w) => !w)} title={fileWide ? 'Shrink' : 'Expand'} aria-label="Expand" style={_ib}>{fileWide ? <__MinIcon size={16} /> : <__MaxIcon size={16} />}</button><button onClick={() => setFileOpen(null)} title="Close" aria-label="Close" style={_ib}><X size={17} /></button></div>{attachedFiles.filter((x) => !/^Pasted text/.test(x.name || '')).length > 1 ? <div style={{ display: 'flex', gap: 4, padding: '8px 10px 0', overflowX: 'auto', borderBottom: '1px solid rgba(255,255,255,0.08)', flexShrink: 0 }}>{attachedFiles.filter((x) => !/^Pasted text/.test(x.name || '')).map((x) => <button key={x.localId} onClick={() => setFileOpen(x.localId)} title={x.name} style={{ maxWidth: 150, flexShrink: 0, padding: '6px 11px', fontSize: 12.5, border: 'none', cursor: 'pointer', borderRadius: '8px 8px 0 0', background: x.localId === fileOpen ? 'rgba(255,255,255,0.10)' : 'transparent', color: x.localId === fileOpen ? '#ffffff' : '#a8a8a2', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{x.name}</button>)}</div> : null}<div style={{ flex: 1, minHeight: 0, display: 'flex', overflow: 'auto', padding: _t === 'pdf' ? 0 : 12 }}>{_body}</div></div>, _dk || document.body); })()}

        {mentionOpen && filteredMentionOptions.length > 0 && (
          <div className="absolute bottom-full mb-2 w-full rounded-xl border p-1.5 z-20" style={{ backgroundColor: DARK_BG, borderColor: DARK_BORDER }}>
            {filteredMentionOptions.map((opt) => {
              const Icon = opt.icon;
              return (
                <button
                  key={opt.id}
                  onClick={() => selectMention(opt)}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left transition"
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = DARK_HOVER)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  <span className="flex items-center justify-center rounded-full shrink-0" style={{ width: 26, height: 26, backgroundColor: opt.bg }}>
                    <Icon size={14} style={{ color: opt.fg }} />
                  </span>
                  <span className="flex flex-col">
                    <span className="text-[14px]" style={{ color: LIGHT_TEXT }}>{opt.label}</span>
                    <span className="text-[12px]" style={{ color: LIGHT_TEXT_FAINT }}>{opt.hint}</span>
                  </span>
                </button>
              );
            })}
          </div>
        )}

        {activeMentionCard && (
          <div className="mb-2 rounded-xl border p-3" style={{ backgroundColor: DARK_BG, borderColor: DARK_BORDER }}>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex items-center justify-center rounded-full shrink-0" style={{ width: 26, height: 26, backgroundColor: activeMentionCard.bg }}>
                  <activeMentionCard.icon size={14} style={{ color: activeMentionCard.fg }} />
                </span>
                <div>
                  <p className="text-[14px]" style={{ color: LIGHT_TEXT, margin: 0 }}>{activeMentionCard.label}</p>
                  <p className="text-[12px]" style={{ color: LIGHT_TEXT_FAINT, margin: 0 }}>{activeMentionCard.hint}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveMentionCard(null)}
                aria-label="Dismiss"
                className="shrink-0 rounded-full p-1 transition"
                style={{ color: LIGHT_TEXT_FAINT }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = DARK_HOVER)}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
              >
                <X size={14} />
              </button>
            </div>
            <div className="mt-2 flex flex-col gap-1">
              {activeMentionCard.examples.map((ex) => (
                <button
                  key={ex}
                  onClick={() => {
                    setQuery((q) => `${q}${ex}`);
                    setActiveMentionCard(null);
                    requestAnimationFrame(() => inputRef.current?.focus());
                  }}
                  className="text-left text-[13px] rounded-lg px-2 py-1.5 transition"
                  style={{ color: LIGHT_TEXT_SOFT }}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = DARK_HOVER)}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        {fmtBar && (() => { const fb = { height: 28, minWidth: 28, padding: '0 8px', borderRadius: 8, border: 'none', backgroundColor: 'transparent', color: LIGHT_TEXT, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, whiteSpace: 'nowrap' }; const hv = (e) => (e.currentTarget.style.backgroundColor = DARK_HOVER); const lv = (e) => (e.currentTarget.style.backgroundColor = 'transparent'); const sw = (c, kind) => <button key={c} type="button" title={c} onClick={() => fmtApply(kind, c)} style={{ width: 22, height: 22, borderRadius: 999, border: '1px solid rgba(128,128,128,0.45)', backgroundColor: c, cursor: 'pointer', padding: 0 }} />; const _up = fmtBar.top > window.innerHeight * 0.4; const panel = { position: 'absolute', [_up ? 'bottom' : 'top']: 'calc(100% + 6px)', left: fmtX, minWidth: 170, maxHeight: 260, overflowY: 'auto', padding: 8, backgroundColor: '#000000', border: `1px solid ${DARK_BORDER}`, borderRadius: 12, boxShadow: '0 12px 32px rgba(0,0,0,0.55)' }; const txs = [['text', 'Text'], ['h1', 'Heading 1'], ['h2', 'Heading 2'], ['h3', 'Heading 3'], ['ol', 'Numbered list'], ['ul', 'Bulleted list'], ['quote', 'Quote'], ['codeblock', 'Code block'], ['clear', 'Clear formatting']]; const fonts = [['Sans', 'Segoe UI'], ['Serif', 'Georgia'], ['Mono', 'Consolas'], ['Handwriting', 'Segoe Script'], ['Rounded', 'Trebuchet MS']]; const cols = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#06b6d4', '#3b82f6', '#8b5cf6', '#ec4899', '#6b7280', '#111111']; const his = ['#fde047', '#86efac', '#93c5fd', '#f9a8d4', '#fdba74', '#d8b4fe']; const row = { display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }; return createPortal(<div onMouseDown={(e) => e.preventDefault()} style={{ position: 'fixed', top: fmtBar.top, left: Math.min(fmtBar.left, Math.max(8, window.innerWidth - 400)), zIndex: 1000, display: 'flex', alignItems: 'center', gap: 2, padding: 4, backgroundColor: '#000000', border: `1px solid ${DARK_BORDER}`, borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.5)' }}><button type="button" title="Link" onClick={() => fmtApply('link')} style={fb} onMouseEnter={hv} onMouseLeave={lv}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" /></svg></button><button type="button" title="Bold" onClick={() => fmtApply('bold')} style={Object.assign({}, fb, { fontWeight: 800 })} onMouseEnter={hv} onMouseLeave={lv}>B</button><button type="button" title="Italic" onClick={() => fmtApply('italic')} style={Object.assign({}, fb, { fontStyle: 'italic', fontFamily: 'serif' })} onMouseEnter={hv} onMouseLeave={lv}>I</button><button type="button" title="Strikethrough" onClick={() => fmtApply('strike')} style={Object.assign({}, fb, { textDecoration: 'line-through' })} onMouseEnter={hv} onMouseLeave={lv}>S</button><button type="button" title="Code" onClick={() => fmtApply('code')} style={Object.assign({}, fb, { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', fontSize: 12 })} onMouseEnter={hv} onMouseLeave={lv}>{'</>'}</button><button type="button" title="Colors" onClick={(e) => { setFmtX(e.currentTarget.offsetLeft); setFmtMenu((o) => (o === 'color' ? null : 'color')); }} style={Object.assign({}, fb, { fontWeight: 800, borderBottom: '3px solid #ef4444', borderRadius: 4 })} onMouseEnter={hv} onMouseLeave={lv}>A</button><button type="button" title="Font" onClick={(e) => { setFmtX(e.currentTarget.offsetLeft); setFmtMenu((o) => (o === 'font' ? null : 'font')); }} style={fb} onMouseEnter={hv} onMouseLeave={lv}>Font &#9662;</button><button type="button" title="Text style" onClick={(e) => { setFmtX(e.currentTarget.offsetLeft); setFmtMenu((o) => (o === 'text' ? null : 'text')); }} style={fb} onMouseEnter={hv} onMouseLeave={lv}>Text &#9662;</button>{fmtMenu === 'color' ? <div style={Object.assign({}, panel, { width: 176 })}><div style={{ fontSize: 11, color: LIGHT_TEXT_FAINT, marginBottom: 6 }}>Text color</div><div style={row}>{cols.map((c) => sw(c, 'color'))}</div><div style={{ fontSize: 11, color: LIGHT_TEXT_FAINT, marginBottom: 6 }}>Highlight</div><div style={row}>{his.map((c) => sw(c, 'hilite'))}</div></div> : null}{fmtMenu === 'font' ? <div style={panel}>{fonts.map((f) => <button key={f[0]} type="button" onClick={() => fmtApply('font', f[1])} style={Object.assign({}, fb, { width: '100%', justifyContent: 'flex-start', height: 32, fontFamily: f[1] + ', sans-serif' })} onMouseEnter={hv} onMouseLeave={lv}>{f[0]}</button>)}</div> : null}{fmtMenu === 'text' ? <div style={panel}>{txs.map((o) => <button key={o[0]} type="button" onClick={() => fmtApply(o[0])} style={Object.assign({}, fb, { width: '100%', justifyContent: 'flex-start', height: 32 })} onMouseEnter={hv} onMouseLeave={lv}>{o[1]}</button>)}</div> : null}</div>, document.body); })()}
        {pickerOpen && (() => {
  let raw = []; try { raw = JSON.parse(localStorage.getItem('awry_library') || '[]'); } catch (_e) {}
  const ACC = '#7C83DB';
  const all = raw.filter((i) => i && i.url).map((i) => ({ i, k: String(i.id != null ? i.id : i.url), name: String(i.name || i.title || i.prompt || i.caption || 'Untitled').slice(0, 70), type: __libType(i), d: __libDate(i) }));
  const q = pickerQ.trim().toLowerCase();
  const items = all.filter((o) => (pickerType === 'all' || (pickerType === 'images' && o.type === 'image') || (pickerType === 'docs' && o.type === 'doc') || (pickerType === 'apps' && o.type === 'app')) && (!q || o.name.toLowerCase().indexOf(q) > -1));
  items.sort((a, b) => (b.d || 0) - (a.d || 0));
  items.forEach((o, n) => { o.n = n + 1; });
  const groups = []; items.forEach((o) => { const g = __libGroup(o.d); let last = groups[groups.length - 1]; if (!last || last.g !== g) { last = { g, rows: [] }; groups.push(last); } last.rows.push(o); });
  const flat = [{ action: true }].concat(items);
  const sel = Math.min(pickerSel, flat.length - 1);
  const isOn = (o) => pickerSet.indexOf(o.k) > -1;
  const toggle = (o) => setPickerSet((s) => (s.indexOf(o.k) > -1 ? s.filter((x) => x !== o.k) : s.concat(o.k)));
  const sendItem = (o) => { fetch(o.i.url).then((r) => r.blob()).then((b) => { const ext = b.type && b.type.indexOf('/') > 0 ? '.' + b.type.split('/')[1].split('+')[0].replace('jpeg', 'jpg') : ''; const nm = o.name.replace(/[\\/:*?"<>|]/g, '_'); uploadFile(new File([b], /\.[a-z0-9]{2,4}$/i.test(nm) ? nm : nm + ext, { type: b.type })); }).catch(() => {}); };
  const addSel = () => { setPickerOpen(false); all.filter(isOn).forEach(sendItem); };
  const activate = (o) => { if (o.action) { setPickerOpen(false); if (fileInputRef.current) fileInputRef.current.click(); } else toggle(o); };
  const move = (nx) => { setPickerSel(nx); requestAnimationFrame(() => { const r = document.querySelector('[data-pk-sel="1"]'); if (r && r.scrollIntoView) r.scrollIntoView({ block: 'nearest' }); }); };
  const tm = { image: ['Image', ACC], doc: ['Document', '#3B82F6'], app: ['App', '#F08A24'] };
  const tIcon = (t) => (t === 'image' ? <__ImgIcon size={14} /> : t === 'app' ? <Zap size={14} /> : <FileText size={14} />);
  const kc = { minWidth: 20, height: 20, padding: '0 5px', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', border: `1px solid ${DARK_BORDER}`, borderRadius: 6, fontSize: 11, marginLeft: 6 };
  const rowBox = (n) => ({ display: 'flex', alignItems: 'center', gap: 12, padding: '9px 12px', borderRadius: 12, cursor: 'pointer', backgroundColor: n === sel ? DARK_HOVER : 'transparent', borderLeft: n === sel ? `2px solid ${ACC}` : '2px solid transparent' });
  const label = { fontSize: 11.5, fontWeight: 600, letterSpacing: '0.04em', color: LIGHT_TEXT_FAINT, padding: '12px 12px 4px' };
  const pill = (act) => ({ padding: '6px 12px', fontSize: 13, borderRadius: 9, border: 'none', cursor: 'pointer', color: LIGHT_TEXT, backgroundColor: act ? 'rgba(124,131,219,0.16)' : 'transparent', display: 'flex', alignItems: 'center', gap: 6 });
  return createPortal(<div onMouseDown={(e) => { if (e.target === e.currentTarget) setPickerOpen(false); }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 10000, backgroundColor: ([document.documentElement, document.body, document.getElementById('root')].some((n) => n && /invert/.test(getComputedStyle(n).filter || '')) ? 'rgba(255,255,255,0.42)' : 'rgba(0,0,0,0.42)'), display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 0 }}><div onKeyDown={(e) => { if (e.key === 'ArrowDown') { e.preventDefault(); move(Math.min(flat.length - 1, sel + 1)); } else if (e.key === 'ArrowUp') { e.preventDefault(); move(Math.max(0, sel - 1)); } else if (e.key === 'Enter') { e.preventDefault(); if ((e.ctrlKey || e.metaKey) && pickerSet.length) addSel(); else activate(flat[sel]); } else if (e.key === 'Escape') { setPickerOpen(false); } }} style={{ width: 'min(720px, 94vw)', height: 'min(500px, 78vh)', display: 'flex', flexDirection: 'column', backgroundColor: '#000000', border: `1px solid ${DARK_BORDER}`, borderRadius: 22, boxShadow: '0 28px 80px rgba(0,0,0,0.55)', color: LIGHT_TEXT, overflow: 'hidden' }}>
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px 10px' }}><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" style={{ opacity: 0.6, flexShrink: 0 }}><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.5" y2="16.5" /></svg><input autoFocus value={pickerQ} onChange={(e) => { setPickerQ(e.target.value); setPickerSel(0); }} placeholder="Search your library" style={{ flex: 1, background: 'transparent', border: 'none', outline: 'none', color: LIGHT_TEXT, fontSize: 15 }} /><button type="button" onClick={() => setPickerOpen(false)} aria-label="Close" style={{ background: 'none', border: 'none', color: LIGHT_TEXT_FAINT, cursor: 'pointer', display: 'flex' }}><X size={18} /></button></div>
    <div style={{ display: 'flex', gap: 6, padding: '0 16px 12px' }}><button type="button" style={pill(true)}><__ImgIcon size={14} />Artifacts</button><button type="button" onClick={() => activate(flat[0])} style={pill(false)}><Paperclip size={14} />Upload</button></div>
    <div style={{ height: 1, backgroundColor: DARK_BORDER }} />
    <div style={{ padding: '12px 16px 4px' }}><div style={{ display: 'inline-flex', gap: 2, padding: 3, border: `1px solid ${DARK_BORDER}`, borderRadius: 11 }}>{[['all', 'All'], ['images', 'Images'], ['docs', 'Docs'], ['apps', 'Apps']].map((tb) => <button key={tb[0]} type="button" onClick={() => { setPickerType(tb[0]); setPickerSel(0); }} style={Object.assign({}, pill(pickerType === tb[0]), { padding: '5px 13px', fontSize: 12.5 })}>{tb[1]}</button>)}</div></div>
    <div style={{ flex: 1, minHeight: 120, overflowY: 'auto', padding: '0 10px 10px' }}>
      <div style={label}>ACTIONS</div>
      <div data-pk-sel={sel === 0 ? '1' : undefined} onMouseEnter={() => setPickerSel(0)} onClick={() => activate(flat[0])} style={rowBox(0)}><span style={{ width: 34, height: 34, borderRadius: 10, backgroundColor: 'rgba(124,131,219,0.16)', color: ACC, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><Paperclip size={16} /></span><span style={{ flex: 1, fontSize: 14, fontWeight: 600 }}>Upload from computer</span><span style={kc}>{'\u21B5'}</span></div>
      {groups.map((g) => (<div key={g.g}><div style={label}>{g.g.toUpperCase()}</div>{g.rows.map((o) => (<div key={o.k + o.n} data-pk-sel={sel === o.n ? '1' : undefined} onMouseEnter={() => setPickerSel(o.n)} onClick={() => activate(o)} style={rowBox(o.n)}><span style={{ width: 18, height: 18, borderRadius: 5, flexShrink: 0, border: isOn(o) ? `1.5px solid ${ACC}` : '1.5px solid rgba(128,128,128,0.55)', backgroundColor: isOn(o) ? ACC : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ffffff' }}>{isOn(o) ? <Check size={12} strokeWidth={3} /> : null}</span>{o.type === 'image' ? <img src={o.i.url} alt="" style={{ width: 34, height: 34, borderRadius: 8, objectFit: 'cover', flexShrink: 0 }} /> : <span style={{ width: 34, height: 34, borderRadius: 8, border: `1px solid ${DARK_BORDER}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, color: tm[o.type][1] }}>{tIcon(o.type)}</span>}<span style={{ flex: 1, minWidth: 0, fontSize: 14, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{o.name}<span style={{ marginLeft: 8, fontSize: 12, color: LIGHT_TEXT_FAINT }}>{__libWhen(o.d)}</span></span><span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: LIGHT_TEXT_FAINT, flexShrink: 0 }}>{tm[o.type][0]}<span style={{ color: tm[o.type][1], display: 'flex' }}>{tIcon(o.type)}</span></span></div>))}</div>))}
      {items.length === 0 ? <div style={{ padding: '18px 12px', fontSize: 13, color: LIGHT_TEXT_FAINT }}>Nothing saved in your library yet.</div> : null}
    </div>
    <div style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '10px 18px', borderTop: `1px solid ${DARK_BORDER}`, fontSize: 12, color: LIGHT_TEXT_FAINT }}><span>Navigate<span style={kc}>{'\u2191'}</span><span style={Object.assign({}, kc, { marginLeft: 3 })}>{'\u2193'}</span></span><span>Select<span style={kc}>{'\u21B5'}</span></span><span>Close<span style={kc}>Esc</span></span><span style={{ flex: 1 }} />{pickerSet.length > 0 ? <button type="button" onClick={addSel} style={{ padding: '7px 16px', borderRadius: 10, border: 'none', backgroundColor: ACC, color: '#ffffff', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>{'Add ' + pickerSet.length + (pickerSet.length === 1 ? ' file' : ' files')}</button> : null}</div>
  </div></div>, document.body);
})()}
        {showAttachMenu &&
          createPortal(
            <div
              ref={attachMenuRef}
              style={{
                position: "fixed",
                left: 0,
                top: 0,
                width: MENU_WIDTH,
                visibility: menuPhase === "ready" ? "visible" : "hidden", animation: menuPhase === "ready" ? "stoicMenuIn 160ms ease-out" : "none",
                backgroundColor: "#000000",
                border: `1px solid ${DARK_BORDER}`,
                borderRadius: 14,
                padding: 6,
                boxShadow: "0 12px 32px rgba(0,0,0,0.55)",
                zIndex: 999,
                overflowY: "auto",
              }}
            >
              {menuView === "connectors" ? (<ConnectorsPanel onBack={() => { setMenuView("main"); setMenuPhase("measuring"); }} />) : menuView === "more" ? (<MoreToolsPanel onBack={() => { setMenuView("main"); setMenuPhase("measuring"); }} onPick={(t) => { setQuery(t); setShowAttachMenu(false); requestAnimationFrame(() => inputRef.current?.focus()); }} />) : attachMenuItems.map((item) => { if (item.divider) return (<div key={item.id} style={{ height: 1, backgroundColor: DARK_BORDER, margin: '3px 4px' }} />); if (item.header) return (<div key={item.id} style={{ padding: '4px 12px 0', fontSize: 11.5, color: LIGHT_TEXT_FAINT }}>{item.header}</div>);
                const Icon = item.icon;
                return (
                  <button
                    key={item.id}
                    onClick={item.onClick}
                    className="flex w-full items-center gap-2.5 rounded-lg px-3 py-[5px] text-left text-[13.5px] transition"
                    style={{ color: LIGHT_TEXT }}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = DARK_HOVER)}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "transparent")}
                  >
                    <span style={{ color: LIGHT_TEXT_SOFT }}>
                      <Icon size={15} />
                    </span>
                    <span className="flex-1" style={{ minWidth: 0 }}><span style={{ display: "block" }}>{item.label}</span>{item.sub ? <span style={{ display: "block", fontSize: 11.5, color: LIGHT_TEXT_FAINT, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{item.sub}</span> : null}</span>
                    {item.shortcut && <span className="text-[12px]" style={{ color: LIGHT_TEXT_FAINT }}>{item.shortcut}</span>}
                    {item.chevron && <ChevronRight size={14} style={{ color: LIGHT_TEXT_FAINT }} />}
                    {item.checked !== undefined && item.checked && <Check size={15} style={{ color: '#3b82f6' }} />}{item.switch !== undefined && (<span style={{ width: 30, height: 18, borderRadius: 9, position: 'relative', flexShrink: 0, backgroundColor: item.switch ? '#7C83DB' : '#2c2c2f', transition: 'background 160ms ease' }}><span style={{ position: 'absolute', top: 2, left: item.switch ? 14 : 2, width: 14, height: 14, borderRadius: '50%', backgroundColor: '#ffffff', transition: 'left 160ms ease' }} /></span>)}
                  </button>
                );
              })}
            </div>,
            document.body
          )}

        {false && createPortal((() => {
  const _e = document.getElementById("search-box");
  const _r = _e ? _e.getBoundingClientRect() : { left: 24, top: window.innerHeight - 120 };
  const _lbl = dictPhase === "connecting" ? "Connecting\u2026" : dictPhase === "listening" ? "Listening\u2026" : "Transcribing\u2026";
  const _pillS = { display: "flex", alignItems: "center", gap: 10, padding: "7px 8px 7px 14px", borderRadius: 999, background: "#2a2a28", color: "#f2f2f0", fontSize: 14, boxShadow: "0 4px 18px rgba(0,0,0,0.35)", border: "1px solid rgba(255,255,255,0.12)" };
  const _btnS = { border: "none", cursor: "pointer", background: "#f2f2f0", color: "#141413", borderRadius: 999, padding: "4px 12px", fontSize: 13, fontWeight: 600 };
  return (
    <div style={{ position: "fixed", left: Math.max(12, _r.left + 12), bottom: window.innerHeight - _r.top + 8, zIndex: 9500, display: "flex", flexDirection: "column", gap: 8, alignItems: "flex-start" }}>
      <style>{"@keyframes stoicDictPulse{0%,100%{opacity:.3}50%{opacity:1}}"}</style>
      {dictPhase === "connecting" && dictSlow ? (
        <div style={{ ...{ padding: "8px 14px", borderRadius: 12, background: "#2a2a28", color: "#f2f2f0", fontSize: 13, border: "1px solid rgba(255,255,255,0.12)" } }}>Still connecting. This is taking longer than expected.</div>
      ) : null}
      <div style={_pillS}>
        <span style={{ width: 8, height: 8, borderRadius: "50%", background: dictPhase === "listening" ? "#e5534b" : "#9a9a96", animation: "stoicDictPulse 1.2s ease-in-out infinite" }} />
        <span>{_lbl}</span>
        {dictPhase === "connecting" ? <button style={_btnS} onClick={cancelDictation}>Cancel</button> : null}
        {dictPhase === "listening" ? <button style={_btnS} onClick={confirmDictation}>Stop</button> : null}
      </div>
    </div>
  );
})(), document.body)}{false ? (
          <div className="flex items-center gap-3 rounded-2xl border pl-4 pr-2 py-3 outline-none relative" style={{ backgroundColor: DARK_BG, borderColor: DARK_BORDER }}>
            <div className="flex items-center gap-[3px] flex-1 h-6 overflow-hidden">
              {levels.map((h, i) => (
                <div key={i} style={{ width: 3, height: h, borderRadius: 2, backgroundColor: LIGHT_TEXT_FAINT, transition: "height 60ms linear", flexShrink: 0 }} />
              ))}
            </div>
            <button
              onClick={cancelDictation}
              onMouseEnter={() => setShowCancelTip(true)}
              onMouseLeave={() => setShowCancelTip(false)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition"
              style={{ backgroundColor: DARK_HOVER, color: LIGHT_TEXT }}
              aria-label="Cancel dictation"
            >
              <X size={16} />
            </button>
            <button onClick={confirmDictation} className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition" style={{ backgroundColor: WHITE }} aria-label="Confirm dictation">
              <Check size={16} className="text-[#0F0F0E]" />
            </button>
            {showCancelTip && (
              <div className="absolute right-2 -bottom-9 whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs shadow-lg z-20" style={{ backgroundColor: DARK_BG, color: LIGHT_TEXT }}>
                <b>Cancel Dictation</b> <span style={{ color: LIGHT_TEXT_FAINT }}>ESC</span>
              </div>
            )}
          </div>
        ) : (
          <div
            id="search-box" data-dict={dictPhase !== "idle" ? "1" : undefined}
            className="flex flex-col gap-2 px-3 pt-3 pb-2 outline-none transition-all duration-300 rounded-2xl"
            style={{
              backgroundColor: DARK_BG,
            }}
          >
            {queued.length > 0 && (<div ref={_qRef} style={{ margin: "2px 4px 8px" }}><QueueBar items={queued.map((x, i) => ({ id: i, text: x.text + (x.count ? "  \u00B7  " + x.count + (x.count === 1 ? " file" : " files") : "") }))} onEdit={(i) => { const _q = queued[i]; if (!_q) return; setQueued((q) => q.filter((_, k) => k !== i)); setQuery(_q.text || ""); requestAnimationFrame(() => inputRef.current?.focus()); }} onSendNow={_qNow} onRemove={(i) => setQueued((q) => q.filter((_, k) => k !== i))} onClear={() => setQueued([])} onReorder={_qMove} /></div>)}{replyQuote && (<div style={{ display: "flex", alignItems: "center", gap: 10, margin: "2px 4px 8px", padding: "9px 12px", borderRadius: 12, backgroundColor: DARK_HOVER, color: LIGHT_TEXT, fontSize: 13.5 }}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, opacity: 0.8 }}><polyline points="9 14 4 9 9 4" /><path d="M20 20v-7a4 4 0 0 0-4-4H4" /></svg><span style={{ flex: 1, minWidth: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{"\u201C" + replyQuote + "\u201D"}</span><button type="button" title="Remove quote" onClick={() => setReplyQuote("")} style={{ display: "flex", background: "none", border: "none", color: "inherit", cursor: "pointer", padding: 2 }}><X size={15} /></button></div>)}
{attachedFiles.length > 0 && (
              <div className="flex flex-wrap gap-3 px-1 pt-1">
                {attachedFiles.map((f) => {
                  const meta = getFileTypeMeta(f.type, f.name);
                  /* PASTE-TILE2 */ if (/^Pasted text/.test(f.name || '')) {
                    const _pv = String((window.__stoicPasted || {})[f.name] || ''); const _st = pasteStage[f.localId]; const _busy = f.status === 'uploading' || _st !== 3;
                    const _pl = _pv.split('\n'); /* PASTE-FOLDER */ const _isFolder = _pl.length >= 150; const _parts = []; for (let _i = 0; _i < _pl.length; _i += 400) _parts.push(_pl.slice(_i, _i + 400).join('\n'));
                    const _bars = _pl.slice(0, 6).map((l) => Math.max(14, Math.min(100, l.trim().length * 1.3)));
                    return (
                      <div key={f.localId} data-chip="PASTE-CHIP" ref={(el) => lightChip(el)} className="group relative shrink-0 cursor-pointer" onClick={() => { if (pasteStage[f.localId] === 3 && f.status !== 'uploading') { setPasteFile(0); setPasteOpen(f.name) } }} style={{ width: 264, maxWidth: '100%', alignSelf: 'flex-start', padding: '12px 14px', borderRadius: 14, backgroundColor: '#0f0f0f' }}>
  <style>{'.pc-btns{opacity:0;transition:opacity .15s}.group:hover .pc-btns,.group:focus-within .pc-btns{opacity:1}@media (hover:none){.pc-btns{opacity:1}}'}</style>
  <div data-c="t" style={{ fontSize: 14, fontWeight: 400, color: LIGHT_TEXT, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{_pv.replace(/\s+/g, ' ').trim().slice(0, 80) || f.name}</div>
  <div data-c="s" style={{ marginTop: 3, fontSize: 13, color: LIGHT_TEXT_SOFT }}>{_busy ? 'Processing\u2026' : 'Pasted \u00b7 ' + _pl.length + ' lines'}</div>
  {/* PASTE-CANVAS2 */ pasteOpen === f.name && (() => { const _ib = { width: 32, height: 32, borderRadius: 999, border: 'none', backgroundColor: 'transparent', color: '#d6d6d2', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }; const _tx = _isFolder ? (_parts[pasteFile] || '') : _pv; const _isCode = /[{};]|=>|\$\w|\bconst\b|\bfunction\b|^PS /m.test(_tx); return __stoicPortal(<div onClick={(ev) => { ev.stopPropagation(); setPasteOpen(null); }} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}><div onClick={(ev) => ev.stopPropagation()} style={{ width: 'min(580px, 100%)', maxHeight: '84vh', display: 'flex', flexDirection: 'column', backgroundColor: '#111110', border: '1px solid rgba(255,255,255,0.12)', borderRadius: 20, boxShadow: '0 24px 70px rgba(0,0,0,0.5)', padding: '16px 16px 14px' }}><div style={{ display: 'flex', alignItems: 'flex-start', gap: 4, padding: '0 4px 12px' }}><div style={{ flex: 1, minWidth: 0 }}><div style={{ color: '#ffffff', fontSize: 15, fontWeight: 600 }}>{_isFolder ? 'Pasted folder' : 'Pasted content'}</div><div style={{ marginTop: 3, fontSize: 12, color: LIGHT_TEXT_FAINT }}>{(new Blob([_pv]).size / 1024).toFixed(1) + ' kB \u00b7 ' + _pl.length.toLocaleString() + ' lines' + (_isFolder ? ' \u00b7 ' + _parts.length + (_parts.length === 1 ? ' part' : ' parts') : '') + ' \u00b7 Formatting may be inconsistent from source'}</div></div><button onClick={() => { try { navigator.clipboard.writeText(_pv); } catch (_c) {} }} title="Copy" aria-label="Copy" style={_ib}><__CopyIcon size={16} /></button><button onClick={() => { try { const _a = document.createElement('a'); _a.href = URL.createObjectURL(new Blob([_pv], { type: 'text/plain' })); _a.download = 'pasted-text.txt'; document.body.appendChild(_a); _a.click(); _a.remove(); } catch (_d) {} }} title="Download" aria-label="Download" style={_ib}><__DlIcon size={17} /></button><button onClick={() => setPasteOpen(null)} title="Close" aria-label="Close" style={_ib}><X size={17} /></button></div>{_isFolder && (<div style={{ margin: '0 0 10px', maxHeight: 120, overflow: 'auto', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12, backgroundColor: '#161615' }}>{_parts.map((pt, pi) => (<div key={pi} onClick={() => setPasteFile(pi)} style={{ display: 'flex', justifyContent: 'space-between', padding: '9px 12px', cursor: 'pointer', fontSize: 12.5, color: pi === pasteFile ? '#ffffff' : LIGHT_TEXT_FAINT, backgroundColor: pi === pasteFile ? 'rgba(124,131,219,0.16)' : 'transparent', borderLeft: pi === pasteFile ? '2px solid #7C83DB' : '2px solid transparent' }}><span style={{ fontWeight: 700 }}>part-{pi + 1}.txt</span><span>lines {pi * 400 + 1}-{Math.min(_pl.length, (pi + 1) * 400)}</span></div>))}</div>)}<div style={{ flex: 1, minHeight: 0, overflow: 'auto', backgroundColor: '#161615', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 14, padding: '12px 14px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: 12.5, lineHeight: '19px' }}>{_tx.split('\n').map((ln, li) => (<div key={li} style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: '#d6d6d2', minHeight: 19 }}>{_isCode ? __stoicHL(ln) : ln}</div>))}</div></div></div>, document.body); })()}
                        <div className="pc-btns absolute flex" style={{ top: -10, right: -10, gap: 4 }}>
  {[['Edit pasted text', <__PencilIcon size={14} />, () => {
    if (!_pv) return;
    const all = (query ? query + '\n' : '') + _pv;
    const text = all.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
    removeAttachment(f);
    const el = inputRef.current;
    if (el) el.textContent = text;
    setQuery(text);
    requestAnimationFrame(() => {
      if (!el) return;
      el.focus();
      const s = window.getSelection(); s.selectAllChildren(el); s.collapseToEnd();
      el.scrollTop = el.scrollHeight;
    });
  }], ['Remove pasted text', <X size={14} />, () => removeAttachment(f)]].map(([label, icon, run]) => (
    <button key={label} type="button" title={label.split(' ')[0]} aria-label={label} onClick={(ev) => { ev.stopPropagation(); run(); }} className="flex items-center justify-center rounded-full" style={{ width: 28, height: 28, backgroundColor: DARK_BG, border: '1px solid ' + DARK_BORDER, color: LIGHT_TEXT, cursor: 'pointer' }}>{icon}</button>
  ))}
</div>
                      </div>
                    );
                  }
                  return (
                    <div key={f.localId} className="group relative shrink-0 fa-tile" style={{ width: 124, alignSelf: "flex-start", marginBottom: 0, cursor: ((f.status === "uploading" || (f.doneAt && Date.now() - f.doneAt < 2500)) ? "progress" : "pointer") }} onClick={() => { if (f.status === "uploading" || f.status === "error" || (f.doneAt && Date.now() - f.doneAt < 2500)) return; setFileOpen(f.localId); }}>
                      <style>{'.fa-x{opacity:1}/*stoic-tile-v3*/.fa-tile video{display:none!important}/*v4*/.fa-tile [data-ft="video"]>*{display:none!important}.fa-tile [data-ft="video"]{background:#000000!important}.fa-tile > div > div:first-child{background:#0f0f0f!important}.fa-tile > div[style*="z-index: 3"]{display:none!important;left:50%!important;top:36px!important;bottom:auto!important;transform:translate(-50%,-50%)!important}.fa-tile:hover > div[style*="z-index: 3"]{display:block!important}@keyframes fashim{0%{background-position:200% 0}100%{background-position:-200% 0}}'}</style>
                      <div style={{ borderRadius: 16, overflow: "hidden", border: `1px solid ${f.status === "error" ? "#7a3a3a" : "rgba(255,255,255,0.14)"}`, background: "#1a1a19" }}>
                        <div data-ft={f.type} style={{ position: "relative", height: 72, background: "#2a2a28" }}>
                          {f.type === "image" && f.previewUrl ? (<img src={f.previewUrl} alt={f.name} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />) : false && f.type === "video" && f.blobUrl ? (<video src={f.blobUrl} muted preload="metadata" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />) : f.type === "pdf" && f.blobUrl ? (<div style={{ position: "absolute", inset: 0, overflow: "hidden", background: "#ffffff" }}><iframe title={f.name} src={f.blobUrl + "#page=1&toolbar=0&navpanes=0&scrollbar=0&view=FitH"} tabIndex={-1} style={{ position: "absolute", top: 0, left: 0, width: 680, height: 880, border: "none", transform: "scale(0.15)", transformOrigin: "0 0", pointerEvents: "none", background: "#ffffff" }} /></div>) : (/\.(txt|md|csv|json|log|js|jsx|ts|py|html|css|xml|ya?ml)$/i.test(f.name) && f.blobUrl) ? (<__TilePrev url={f.blobUrl} />) : (<div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center" }}><__FtIcon size={26} color="#9CA3AF" strokeWidth={1.6} /></div>)}
{(f.status === "uploading" || (f.doneAt && Date.now() - f.doneAt < 2500)) ? (<><div style={{ position: "absolute", inset: 0, backgroundColor: "#2e2e2c", backgroundImage: "linear-gradient(90deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.09) 50%, rgba(255,255,255,0) 100%)", backgroundSize: "200% 100%", animation: "fashim 1.4s linear infinite" }} /></>) : null}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 10px" }}>
                          <span style={{ display: "flex", flexShrink: 0 }}><__FtIcon size={14} color={(/\.pdf$/i.test(f.name) ? "#E5484D" : /\.(docx?|rtf)$/i.test(f.name) ? "#3B82F6" : /\.(xlsx?|csv)$/i.test(f.name) ? "#22A06B" : /\.pptx?$/i.test(f.name) ? "#F08A24" : /\.(zip|rar|7z|tar|gz)$/i.test(f.name) ? "#EAB308" : f.type === "video" ? "#8B5CF6" : f.type === "audio" ? "#EC4899" : "#9CA3AF")} strokeWidth={2.2} /></span>
                          <span style={{ minWidth: 0, display: "flex", flexDirection: "column", gap: 1 }}><span style={{ fontSize: 12, fontWeight: 600, color: "#f0f0ec", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{f.name}</span><span style={{ fontSize: 10.5, color: "rgba(255,255,255,0.5)", whiteSpace: "nowrap" }}>{(() => { const _e = ((/\.([a-z0-9]+)$/i.exec(f.name || "") || [0, ""])[1]).toLowerCase(); const _L = /^(mp4|mov|mkv|webm|avi)$/.test(_e) ? "Video" : /^(zip|rar|7z|tar|gz)$/.test(_e) ? "Zip Archive" : /^(docx?|rtf)$/.test(_e) ? "Document" : /^(xlsx?|csv)$/.test(_e) ? "Spreadsheet" : /^pptx?$/.test(_e) ? "Presentation" : _e === "pdf" ? "PDF" : /^(mp3|wav|m4a|ogg)$/.test(_e) ? "Audio" : /^(png|jpe?g|gif|webp|svg)$/.test(_e) ? "Image" : /^(txt|md|log)$/.test(_e) ? "Text" : /^(js|jsx|ts|py|html|css|json|xml|ya?ml)$/.test(_e) ? "Code" : (_e ? _e.toUpperCase() : "File"); const _s = Number(f.size ?? (f.file && f.file.size)); const _z = _s > 0 ? (_s > 1073741824 ? (_s / 1073741824).toFixed(1) + " GB" : _s > 1048576 ? (_s / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(_s / 1024)) + " KB") : ""; return _z ? _L + " \u00b7 " + _z : _L; })()}</span></span>
                        </div>
                      </div>
                      {(f.status === "uploading" || (f.doneAt && Date.now() - f.doneAt < 2500)) ? (<div style={{ position: "absolute", left: 8, top: 8, zIndex: 3, padding: "3px 9px", borderRadius: 999, background: "#ffffff", color: "#111111", overflow: "hidden", fontSize: 11.5, fontWeight: 600, whiteSpace: "nowrap", border: "1px solid rgba(0,0,0,0.22)" }}>{(() => { const _p = Number(f.progress ?? f.pct ?? f.percent); const _proc = f.status !== "uploading" || f.processing || (Number.isFinite(_p) && _p >= 99); if (_proc) return "Processing\u2026"; const _n = Number.isFinite(_p) && _p > 0 ? _p : 0; return (<><span className="group-hover:hidden">{"Uploading\u2026"}</span><span className="hidden group-hover:inline">{"Uploading " + _n + "%"}</span><span style={{ position: "absolute", left: 0, bottom: 0, height: 2, width: _n + "%", background: "#111111", transition: "width .2s" }} /></>); })()}</div>) : null}
                      {f.status === "error" ? (<div style={{ position: "absolute", top: "100%", left: 0, marginTop: 4, padding: "3px 8px", borderRadius: 999, background: "#4a2323", color: "#f0a0a0", fontSize: 10.5, whiteSpace: "nowrap" }}>{"Failed \u00b7 remove"}</div>) : null}
                      <button onClick={(ev) => { ev.stopPropagation(); removeAttachment(f); }} aria-label="Remove attachment" className="fa-x absolute flex items-center justify-center rounded-full transition-transform hover:scale-110" style={{ top: 6, right: 6, zIndex: 2, width: 20, height: 20, backgroundColor: "rgba(120,120,116,0.92)", color: "#ffffff", border: "none", cursor: "pointer" }}><X size={11} strokeWidth={3} /></button>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex items-start gap-2">
              
              <div className="relative flex-1">
                <EcgClickPulse triggerKey={pulseKey} color={WHITE} />
                {false && (
                  <div className="pointer-events-none absolute inset-0 flex items-center overflow-hidden" style={{ height: TEXTAREA_MIN_HEIGHT }}>
                    <span key={incognito ? "incognito" : (window.__stoicInChat ? "chat" : placeholderIdx)} className={(window.__stoicInChat ? "" : "placeholder-rotate ") + "text-[15px] whitespace-nowrap"} style={{ color: LIGHT_TEXT_FAINT }}>
                      {activePlaceholder}
                    </span>
                  </div>
                )}
                <><style>{__richCss('stoic-rich', '#2563eb') + '#search-box[data-dict]{flex-direction:row !important;align-items:center !important;gap:10px !important;padding:8px 10px !important}#search-box[data-dict] > div.items-start.gap-2{order:1;flex:1;min-width:0}#search-box[data-dict] > div.justify-between{display:contents}#search-box[data-dict] > div.justify-between > div:first-child{order:0}#search-box[data-dict] > div.justify-between > div:last-child{order:2}#search-box[data-dict] .stoic-rich{min-height:24px !important;max-height:96px !important;font-style:italic}.stoic-rich[data-dict][data-empty]::before{font-style:italic}.stoic-rich[data-empty]::before{content:attr(data-ph);position:absolute;left:0;top:0;color:var(--ph);pointer-events:none;white-space:nowrap;text-align:left;max-width:100%;overflow:hidden;text-overflow:ellipsis;animation:stoicPh .35s ease}@keyframes stoicPh{from{opacity:0}to{opacity:1}}'}</style><div
                  ref={inputRef}
                  data-rich-input="1" data-ph={dictPhase === "connecting" ? "Connecting\u2026" : dictPhase === "listening" ? "Listening\u2026" : dictPhase === "transcribing" ? "Transcribing\u2026" : activePlaceholder} data-empty={!query ? "1" : undefined} data-dict={dictPhase !== "idle" ? "1" : undefined}
                  contentEditable
                  suppressContentEditableWarning
                  role="textbox"
                  aria-multiline="true"
                  onInput={handleRichInput}
                  onKeyDown={(e) => { if (e.key === 'Enter' && e.shiftKey) { const _s = window.getSelection(); const _n = _s && _s.anchorNode; const _el = _n && (_n.nodeType === 1 ? _n : _n.parentElement); if (!(_el && _el.closest && _el.closest('li'))) { e.preventDefault(); try { document.execCommand('insertLineBreak'); } catch (_x) {} } } handleKeyDown(e); }}
                  onPaste={(e) => { handlePaste(e); if (!e.isDefaultPrevented()) { e.preventDefault(); try { document.execCommand('insertText', false, (e.clipboardData && e.clipboardData.getData('text/plain')) || ''); } catch (_x) {} } }}
                  onFocus={() => setIsFocused(true)}
                  onBlur={() => setIsFocused(false)}
                  spellCheck={false}
                  data-gramm="false" data-gramm_editor="false" data-enable-grammarly="false" data-lpignore="true" data-1p-ignore="true" data-form-type="other" autoComplete="off" autoCorrect="off" autoCapitalize="off"
                  id="stoic-search-no-autofill"
                  className="stoic-rich text-left w-full bg-transparent text-[15px] outline-none border-none focus:outline-none leading-6 relative"
                  style={{ color: LIGHT_TEXT, caretColor: LIGHT_TEXT, '--ph': LIGHT_TEXT_FAINT, minHeight: TEXTAREA_MIN_HEIGHT, maxHeight: TEXTAREA_MAX_HEIGHT, overflowY: 'auto', whiteSpace: 'pre-wrap', wordBreak: 'break-word', outline: 'none', textAlign: 'left', direction: 'ltr' }}
                /></>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <button
                  ref={plusButtonRef}
                  onClick={() => setShowAttachMenu((v) => !v)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition"
                  style={{
                    color: LIGHT_TEXT_FAINT,
                    backgroundColor: showAttachMenu ? DARK_HOVER : "rgba(128,128,128,0.14)",
                    position: "relative", transform: showAttachMenu ? "rotate(45deg)" : "rotate(0deg)",
                    transition: "background 160ms ease, transform 200ms cubic-bezier(.2,.8,.2,1)",
                  }}
                  onMouseEnter={(e) => { if (!showAttachMenu) e.currentTarget.style.backgroundColor = DARK_HOVER; }}
                  onMouseLeave={(e) => { if (!showAttachMenu) e.currentTarget.style.backgroundColor = "rgba(128,128,128,0.14)"; }}
                >
                  <><style>{"@keyframes stoicMenuIn{from{opacity:0}to{opacity:1}}"}</style><Plus size={18} strokeWidth={2.6} style={{ color: LIGHT_TEXT }} /></>
                </button>

              </div>

              <div className="flex items-center gap-1">
                {dictPhase !== "idle" ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 2, height: 24 }}>
                          {levels.slice(0, 30).map((h, i) => (<span key={i} style={{ width: 2, height: dictPhase === "listening" ? Math.max(2, h * 0.85) : 2, borderRadius: 2, backgroundColor: LIGHT_TEXT_FAINT, transition: "height 60ms linear", flexShrink: 0 }} />))}
                        </div>
                        <button type="button" onClick={cancelDictation} title="Cancel (Esc)" aria-label="Cancel dictation" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition" style={{ backgroundColor: "rgba(128,128,128,0.14)", color: LIGHT_TEXT }}><X size={15} /></button>
                        <button type="button" onClick={confirmDictation} disabled={dictPhase !== "listening"} title="Done" aria-label="Finish dictation" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition" style={{ backgroundColor: "rgba(128,128,128,0.14)", color: LIGHT_TEXT, opacity: dictPhase === "listening" ? 1 : 0.4 }}><Check size={15} /></button>
                      </div>
                    ) : <MicMenu onToggle={toggleDictation} color={MIC_WHITE} hoverBg={DARK_HOVER} active={isRecording} />}

                <button
                  onClick={handleCircleClick}
                  onMouseEnter={handleCircleHoverEnter}
                  title={isVoiceIconState ? "Voice Mode" : loading ? "Stop" : "Send"}
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition ${voicePop ? "voice-btn-pop" : ""}`}
                  ref={stoicBlue} style={{ display: dictPhase !== "idle" ? "none" : undefined }}
                >
                  {loading ? (
                    <Square size={13} color="#FFFFFF" fill="#FFFFFF" />
                  ) : query.trim() ? (
                    <ArrowUp size={16} color="#FFFFFF" />
                  ) : (
                    <span className={circleHover ? "circle-wave-jiggle" : ""} style={{ display: "inline-flex" }}>
                      <VoiceWaveIcon size={20} color="#FFFFFF" />
                    </span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        <style>{`
          .mic-jiggle-hover:hover svg {
            animation: micJiggle 0.4s ease-in-out;
            transform-origin: center;
          }
          @keyframes micJiggle {
            0%   { transform: rotate(0deg); }
            20%  { transform: rotate(-14deg); }
            40%  { transform: rotate(12deg); }
            60%  { transform: rotate(-8deg); }
            80%  { transform: rotate(6deg); }
            100% { transform: rotate(0deg); }
          }
          @keyframes heartbeatDash {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          .circle-wave-jiggle svg {
            animation: micJiggle 0.5s ease-in-out;
            transform-origin: center;
          }
          @keyframes voiceBtnPop {
            0%   { transform: scale(1) rotate(0deg); }
            30%  { transform: scale(1.28) rotate(-10deg); }
            55%  { transform: scale(0.9) rotate(8deg); }
            75%  { transform: scale(1.1) rotate(-4deg); }
            100% { transform: scale(1) rotate(0deg); }
          }
          .voice-btn-pop {
            animation: voiceBtnPop 0.42s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          @keyframes placeholderCycle {
            0%   { opacity: 0; transform: translateY(6px); }
            15%  { opacity: 1; transform: translateY(0); }
            85%  { opacity: 1; transform: translateY(0); }
            100% { opacity: 0; transform: translateY(-6px); }
          }
          .placeholder-rotate {
            display: inline-block;
            animation: placeholderCycle 3s ease forwards;
          }
          textarea#stoic-search-no-autofill::-webkit-scrollbar {
            width: 6px;
          }
          textarea#stoic-search-no-autofill::-webkit-scrollbar-thumb {
            background: rgba(242,242,240,0.15);
            border-radius: 3px;
          }
          textarea#stoic-search-no-autofill {
            border: none !important;
            outline: none !important;
            box-shadow: none !important;
            -webkit-appearance: none !important;
            appearance: none !important;
          }
          .shimmer-overlay {
            background: linear-gradient(
              110deg,
              rgba(255,255,255,0) 30%,
              rgba(255,255,255,0.12) 50%,
              rgba(255,255,255,0) 70%
            );
            background-size: 200% 100%;
            animation: shimmerSweep 1.3s ease-in-out infinite;
          }
          .send-spin { display: inline-block; box-sizing: border-box; width: 17px; height: 17px; border-radius: 50%; border: 2.5px solid rgba(20,20,19,0.22); border-top-color: #141413; animation: sendSpin 0.75s linear infinite; }
          @keyframes sendSpin { to { transform: rotate(360deg); } }
          @keyframes shimmerSweep {
            0%   { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}</style>
      </div>
    </div>
  );
}

function __stoicHL(line) {
  const re = /(#.*$|\/\/.*$)|('(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"|`(?:[^`\\]|\\.)*`)|(\$\w+)|\b(const|let|var|function|return|if|else|elseif|import|export|from|default|for|foreach|while|try|catch|finally|new|await|async|true|false|null|class|switch|case|break|continue|throw)\b|\b(\d+(?:\.\d+)?)\b/g;
  const out = [];
  let last = 0;
  let m;
  let i = 0;
  while ((m = re.exec(line)) !== null) {
    if (m.index > last) out.push(line.slice(last, m.index));
    const col = m[1] ? '#6b6b66' : m[2] ? '#5fbb7a' : m[3] ? '#e8a765' : m[4] ? '#7C83DB' : '#7fd1d9';
    out.push(<span key={i++} style={{ color: col }}>{m[0]}</span>);
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < line.length) out.push(line.slice(last));
  return out;
}
function __StoicDocView({ url, name }) {
  const [st, setSt] = useState({ kind: 'loading' });
  useEffect(() => {
    let dead = false;
    setSt({ kind: 'loading' });
    (async () => {
      try {
        const buf = await (await fetch(url)).arrayBuffer();
        if (/\.docx$/i.test(name)) {
          const mod = await import('mammoth/mammoth.browser');
          const m = mod.default || mod;
          const r = await m.convertToHtml({ arrayBuffer: buf });
          if (!dead) setSt({ kind: 'html', html: r.value });
        } else if (/\.doc$/i.test(name)) {
          if (!dead) setSt({ kind: 'none' });
        } else {
          const txt = new TextDecoder().decode(buf);
          if (!dead) setSt({ kind: 'text', text: txt.slice(0, 400000) });
        }
      } catch (e) { if (!dead) setSt({ kind: 'none' }); }
    })();
    return () => { dead = true; };
  }, [url, name]);
  if (st.kind === 'loading') return <div style={{ margin: 'auto', color: 'rgba(242,242,240,0.5)', fontSize: 14 }}>Opening {name}...</div>;
  if (st.kind === 'none') return <div style={{ margin: 'auto', textAlign: 'center', color: 'rgba(242,242,240,0.5)', fontSize: 14 }}>Preview is not available for {name}.<div style={{ marginTop: 14 }}><a href={url} download={name} style={{ color: '#7C83DB', fontWeight: 600 }}>Download</a></div></div>;
  if (st.kind === 'text') return <pre style={{ margin: 0, width: '100%', whiteSpace: 'pre-wrap', wordBreak: 'break-word', color: '#d6d6d2', fontSize: 13, lineHeight: 1.6, fontFamily: 'ui-monospace, Menlo, Consolas, monospace' }}>{st.text}</pre>;
  return (
    <div style={{ width: '100%' }}>
      <style>{'.stoic-doc h1{font-size:24px;font-weight:700;margin:0 0 12px}.stoic-doc h2{font-size:19px;font-weight:700;margin:18px 0 8px}.stoic-doc h3{font-size:16px;font-weight:700;margin:14px 0 6px}.stoic-doc p{margin:0 0 10px}.stoic-doc ul,.stoic-doc ol{margin:0 0 10px;padding-left:22px}.stoic-doc ul{list-style:disc}.stoic-doc ol{list-style:decimal}.stoic-doc table{border-collapse:collapse;width:100%;margin:8px 0}.stoic-doc td,.stoic-doc th{border:1px solid #ccc;padding:4px 8px}.stoic-doc img{max-width:100%}'}</style>
      <div className="stoic-doc" style={{ background: '#ffffff', color: '#1a1a1a', borderRadius: 6, padding: '28px 30px', fontSize: 14, lineHeight: 1.6, minHeight: '100%' }} dangerouslySetInnerHTML={{ __html: st.html }} />
    </div>
  );
}

/* INCOG-PILL */
function IncogPill({ color, faint }) {
  const [mode, setMode] = useState('search');
  const seg = (on) => ({ display: 'inline-flex', alignItems: 'center', gap: 6, border: on ? '1px solid rgba(128,128,128,0.4)' : '1px solid transparent', borderRadius: 999, background: on ? 'rgba(128,128,128,0.12)' : 'transparent', padding: '4px 11px', fontSize: 13.5, color: on ? color : faint, cursor: 'pointer' });
  const ic = { width: 14, height: 14, fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', viewBox: '0 0 24 24' };
  return (
    <>
      <span style={{ display: 'inline-flex', padding: 3, borderRadius: 999, background: 'rgba(128,128,128,0.14)', marginLeft: 6 }}>
        <button type="button" style={seg(mode === 'search')} onClick={() => setMode('search')}>
          <svg {...ic}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>Search
        </button>
        <button type="button" style={seg(mode === 'computer')} onClick={() => setMode('computer')}>
          <svg {...ic}><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></svg>Computer
        </button>
      </span>
      <span style={{ marginLeft: 10, fontSize: 13.5, color: faint, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
        Model<svg {...ic} width="13" height="13"><path d="M6 9l6 6 6-6" /></svg>
      </span>
    </>
  );
}
function lightChip(el) {
  if (!el) return;
  let flip = '';
  for (let p = el.parentElement; p; p = p.parentElement) {
    const x = getComputedStyle(p).filter;
    if (x && x.includes('invert')) { flip = x; break; }
  }
  const paint = (node, styles) => node && Object.entries(styles).forEach(([k, v]) => node.style.setProperty(k, v, 'important'));
  paint(el, { filter: flip || 'none', 'background-color': '#efefef', 'box-shadow': 'inset 0 0 0 200px #efefef', border: '1px solid #e2e2e2', 'border-radius': '14px' });
  paint(el.querySelector('[data-c="t"]'), { color: '#333333', 'font-weight': '400', 'font-size': '14px' });
  paint(el.querySelector('[data-c="s"]'), { color: '#777777', 'font-weight': '400', 'font-size': '12px' });
  el.querySelectorAll('.pc-btns button').forEach((n) => paint(n, { 'background-color': '#ffffff', color: '#333333', border: '1px solid #e5e5e5', width: '24px', height: '24px' }));
}
function stoicBlue(el) {
  if (!el) return;
  let flip = '';
  for (let p = el.parentElement; p; p = p.parentElement) {
    const x = getComputedStyle(p).filter;
    if (x && x.includes('invert')) { flip = x; break; }
  }
  el.style.setProperty('filter', flip || 'none', 'important');
  el.style.setProperty('background', '#2F66C8', 'important');
  el.style.setProperty('color', '#FFFFFF', 'important');
}