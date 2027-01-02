import { cleanForSpeech, speechChunks } from './speechClean'
import { openMenu } from './GeminiMenu'
import { answerItems } from './exportTools'
import SourcePill from './SourcePill';
import { createPortal as _fbPortal } from 'react-dom';
import { createPortal } from 'react-dom';
import { getFaviconUrl } from '../utils/favicon';
import { useState, useRef, useCallback, useEffect } from 'react';
import { Copy, ThumbsUp, ThumbsDown, Share2, RotateCcw, Volume2, Square, BookOpen, Check, X, GitBranch, FileDown, FileText, Flag, MoreHorizontal } from 'lucide-react';
const __stToast = (msg) => { try { const d = document.createElement('div'); d.textContent = msg; d.style.cssText = 'position:fixed;left:50%;bottom:90px;transform:translateX(-50%);background:#202124;color:#fff;padding:9px 18px;border-radius:999px;font-size:13px;z-index:99999;opacity:0;transition:opacity .2s'; document.body.appendChild(d); requestAnimationFrame(() => { d.style.opacity = '1'; }); setTimeout(() => { d.style.opacity = '0'; setTimeout(() => d.remove(), 250); }, 1600); } catch (e) {} };
const __stShare = async (text) => {
  const body = String(text || '').trim();
  try {
    if (navigator.share) { await navigator.share({ title: 'Stoic', text: body.slice(0, 2000) }); return; }
  } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(body); __stToast('Answer copied'); }
  catch (e) { try { const ta = document.createElement('textarea'); ta.value = body; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); __stToast('Answer copied'); } catch (e2) { __stToast('Could not share'); } }
};

function pickFemaleVoice() {
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;

  const preferredNames = [
    'Google UK English Female',
    'Microsoft Zira',
    'Samantha',
    'Microsoft Aria',
    'Google US English Female',
  ];

  for (const name of preferredNames) {
    const match = voices.find((v) => v.name.includes(name));
    if (match) return match;
  }

  const femaleGuess = voices.find(
    (v) => /female/i.test(v.name) && v.lang.startsWith('en')
  );
  if (femaleGuess) return femaleGuess;

  return voices.find((v) => v.lang.startsWith('en')) || voices[0];
}

function useReadAloud(text) {
  const [speaking, setSpeaking] = useState(false);
  const [paused, setPaused] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rate, setRateState] = useState(1);
  const [voiceName, setVoiceName] = useState('');
  const [voices, setVoices] = useState([]);
  const runRef = useRef(0);
  const rateRef = useRef(1);
  const voiceRef = useRef('');

  useEffect(() => {
    const load = () => {
      try {
        const v = window.speechSynthesis.getVoices().slice().sort((a, b) => (/^en/i.test(b.lang) ? 1 : 0) - (/^en/i.test(a.lang) ? 1 : 0));
        setVoices(v);
        if (!voiceRef.current) { const p = pickFemaleVoice(); if (p) { voiceRef.current = p.name; setVoiceName(p.name); } }
      } catch (e) {}
    };
    load();
    try { window.speechSynthesis.addEventListener('voiceschanged', load); } catch (e) {}
    return () => { try { window.speechSynthesis.removeEventListener('voiceschanged', load); } catch (e) {} };
  }, []);

  const begin = useCallback(() => {
    const synth = window.speechSynthesis;
    const id = ++runRef.current;
    synth.cancel();
    const clean = cleanForSpeech(text);
    const parts = speechChunks(clean, 180);
    if (!parts.length) { setSpeaking(false); setLoading(false); return; }
    const v = synth.getVoices().find((x) => x.name === voiceRef.current) || pickFemaleVoice();
    const fin = () => { if (runRef.current === id) { setLoading(false); setSpeaking(false); setPaused(false); } };
    const say = (i) => {
      if (runRef.current !== id) return;
      if (i >= parts.length) { fin(); return; }
      const utter = new SpeechSynthesisUtterance(parts[i]);
      utter.__stoic = true;
      if (v) utter.voice = v;
      utter.rate = rateRef.current;
      utter.pitch = 1;
      utter.volume = 1;
      utter.onstart = () => { if (runRef.current === id) setLoading(false); };
      utter.onend = () => say(i + 1);
      utter.onerror = (e) => { if (e && (e.error === 'canceled' || e.error === 'interrupted')) return; fin(); };
      synth.speak(utter);
    };
    setTimeout(() => say(0), 60);
    setSpeaking(true); setLoading(true); setPaused(false);
  }, [text]);

  const stop = useCallback(() => {
    runRef.current++;
    try { window.speechSynthesis.cancel(); } catch (e) {}
    setSpeaking(false);
    setPaused(false);
  }, []);

  const toggle = useCallback(() => { if (speaking) stop(); else begin(); }, [speaking, begin, stop]);
  const setRate = useCallback((r) => { rateRef.current = r; setRateState(r); if (speaking) begin(); }, [speaking, begin]);
  const setVoice = useCallback((n) => { voiceRef.current = n; setVoiceName(n); if (speaking) begin(); }, [speaking, begin]);
  const pauseResume = useCallback(() => {
    const s = window.speechSynthesis;
    if (paused) { s.resume(); setPaused(false); } else { s.pause(); setPaused(true); }
  }, [paused]);

  useEffect(() => () => { runRef.current++; try { window.speechSynthesis.cancel(); } catch (e) {} }, []);

  return { speaking, loading, paused, rate, voiceName, voices, toggle, stop, setRate, setVoice, pauseResume };
}

function ReadAloudBar({ loading, voices, voiceName, rate, paused, onVoice, onRate, onPause, onStop }) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ left: 24, bottom: 110 });
  const ref = useRef(null);
  const speeds = [1, 1.25, 1.5, 1.75, 2];
  useEffect(() => {
    const calc = () => {
      const el = document.getElementById('search-box');
      if (!el) return;
      const r = el.getBoundingClientRect();
      const left = Math.round(r.left);
      const bottom = Math.round(window.innerHeight - r.top + 10);
      setPos((p) => (p.left === left && p.bottom === bottom ? p : { left, bottom }));
    };
    calc();
    const id = setInterval(calc, 300);
    window.addEventListener('resize', calc);
    return () => { clearInterval(id); window.removeEventListener('resize', calc); };
  }, []);
  useEffect(() => {
    if (!open) return undefined;
    const h = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [open]);
  const short = (n) => String(n || '').replace(/^(Microsoft|Google)\s+/, '').split(' - ')[0].replace(/\s*\(.*\)\s*$/, '');
  const sub = (v) => {
    const g = /female|zira|aria|samantha|hazel|susan|jenny|libby|sonia|eva|karen|moira|heera|priya|neerja|swara|kalpana/i.test(v.name) ? 'Female' : (/male|george|david|mark|guy|ryan|james|daniel|richard|alex|fred|prabhat|ravi|hemant/i.test(v.name) ? 'Male' : '');
    let l = v.lang || '';
    try { l = new Intl.DisplayNames(['en'], { type: 'language' }).of(l.replace('_', '-')) || l; } catch (e) {}
    return (g ? g + ' \u00B7 ' : '') + l;
  };
  const nextRate = () => onRate(speeds[(Math.max(0, speeds.indexOf(rate)) + 1) % speeds.length]);
  const pill = { height: 30, padding: '0 10px', borderRadius: 999, border: 'none', background: 'transparent', color: '#e8e8e6', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 };
  return createPortal(
    <div ref={ref} style={{ position: 'fixed', left: pos.left, bottom: pos.bottom, zIndex: 9998 }}>
      <style>{'@keyframes stoicspin{to{transform:rotate(360deg)}}.stoic-vrow:hover{background:#2a2a28}.stoic-vlist::-webkit-scrollbar{width:8px}.stoic-vlist::-webkit-scrollbar-track{background:transparent}.stoic-vlist::-webkit-scrollbar-thumb{background:rgba(255,255,255,0.28);border-radius:4px}.stoic-pill-b:hover{background:#2a2a28}'}</style>
      {open && (
        <div className="stoic-vlist" style={{ position: 'absolute', left: 30, bottom: 'calc(100% + 8px)', width: 270, maxHeight: 340, overflowY: 'auto', background: '#1a1a19', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 14, padding: 6, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
          {voices.map((v) => (
            <div key={v.name} className="stoic-vrow" onClick={() => { onVoice(v.name); setOpen(false); }} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', borderRadius: 10, cursor: 'pointer' }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13.5, color: '#f2f2f0', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{short(v.name)}</div>
                <div style={{ fontSize: 11.5, color: '#8a8a86', marginTop: 1 }}>{sub(v)}</div>
              </div>
              {v.name === voiceName ? <span style={{ color: '#f2f2f0', fontSize: 14 }}>{'\u2713'}</span> : null}
            </div>
          ))}
        </div>
      )}
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '3px 6px', borderRadius: 999, background: '#1a1a19', border: '1px solid rgba(255,255,255,0.14)', boxShadow: '0 4px 16px rgba(0,0,0,0.35)' }}>
        <button className="stoic-pill-b" onClick={loading ? undefined : onPause} title={paused ? 'Resume' : 'Pause'} style={{ ...pill, padding: 0, width: 30, justifyContent: 'center' }}>
          {loading ? <span style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.25)', borderTopColor: '#e8e8e6', display: 'inline-block', animation: 'stoicspin .8s linear infinite' }} /> : (paused ? '\u25B6' : '\u275A\u275A')}
        </button>
        <button className="stoic-pill-b" onClick={() => setOpen((o) => !o)} title="Voice" style={pill}>{short(voiceName) || 'Voice'}<span style={{ fontSize: 9, opacity: 0.7 }}>{'\u25BE'}</span></button>
        <button className="stoic-pill-b" onClick={nextRate} title="Speed" style={pill}>{rate}x</button>
        <button className="stoic-pill-b" onClick={onStop} title="Stop" style={{ ...pill, padding: 0, width: 30, justifyContent: 'center' }}>{'\u2715'}</button>
      </div>
    </div>,
    document.body
  );
}
function MoreMenu({ pos, onClose, items }) {
  useEffect(() => {
    const h = (e) => { if (!(e.target && e.target.closest && e.target.closest('[data-stoic-more]'))) onClose(); };
    const k = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('mousedown', h);
    window.addEventListener('keydown', k);
    return () => { document.removeEventListener('mousedown', h); window.removeEventListener('keydown', k); };
  }, [onClose]);
  return createPortal(
    <div data-stoic-more="1" style={{ position: 'fixed', left: pos.left, top: pos.top, bottom: pos.bottom, maxHeight: Math.max(160, window.innerHeight - (pos.top != null ? pos.top : pos.bottom) - 12), overflowY: 'auto', zIndex: 9999, width: 236, background: '#1a1a19', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 14, padding: 6, boxShadow: '0 10px 30px rgba(0,0,0,0.5)' }}>
      <style>{'.stoic-mrow:hover{background:#2a2a28}'}</style>
      {items.map((it) => {
        const I = it.icon;
        return (
          <button key={it.label} className="stoic-mrow" onClick={() => { onClose(); it.run(); }} style={{ display: 'flex', alignItems: 'center', gap: 10, width: '100%', padding: '8px 10px', borderRadius: 10, border: 'none', background: 'transparent', color: '#f2f2f0', fontSize: 13.5, cursor: 'pointer', textAlign: 'left' }}>
            <I size={15} /><span>{it.label}</span>
          </button>
        );
      })}
    </div>,
    document.body
  );
}
const NEGATIVE_ISSUE_TYPES = [
  { value: '', label: 'Select...' },
  { value: 'incorrect', label: 'Incorrect information' },
  { value: 'memory', label: 'Issue with memory' },
  { value: 'not_helpful', label: 'Not helpful' },
  { value: 'harmful', label: 'Harmful or unsafe' },
  { value: 'formatting', label: 'Formatting issue' },
  { value: 'other', label: 'Other' },
];

const FB_CSS = '.fb-overlay{z-index:2147483000!important;background:rgba(20,20,19,.4)!important;backdrop-filter:none!important}.fb-panel{background:#fff!important;color:#1a1a19!important;border:1px solid #e6e6e3!important;text-align:left!important;box-shadow:0 16px 48px rgba(0,0,0,.16)!important}.fb-panel h3{color:#1a1a19!important;margin:0!important;line-height:1.3!important;text-align:left!important}.fb-panel label{display:block!important;color:#5f5f5c!important;text-align:left!important;margin-bottom:6px!important}.fb-panel select,.fb-panel textarea{width:100%!important;box-sizing:border-box!important;background:#fff!important;color:#1a1a19!important;border:1px solid #d8d8d4!important;border-radius:10px!important;padding:10px 12px!important;font-size:14px!important;line-height:1.45!important;text-align:left!important;outline:none!important}.fb-panel select:focus,.fb-panel textarea:focus{border-color:#1a1a19!important;box-shadow:0 0 0 3px rgba(26,26,25,.08)!important}.fb-panel textarea::placeholder{color:#9a9a96!important}.fb-panel option{background:#fff!important;color:#1a1a19!important}.fb-panel p,.fb-panel em{color:#6b6b67!important}';

function FeedbackModal(props) {
  useEffect(() => {
    const inv = (() => { try { return [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || '')); } catch (e) { return false; } })();
    const flip = (v) => {
      if (!inv) return v;
      v = v.replace(/^#([0-9a-f])([0-9a-f])([0-9a-f])$/i, '#$1$1$2$2$3$3'); const m = /^#([0-9a-f]{6})$/i.exec(v);
      if (m) return '#' + (0xffffff - parseInt(m[1], 16)).toString(16).padStart(6, '0');
      const b = /^1px solid (#[0-9a-f]{6})$/i.exec(v);
      if (b) return '1px solid ' + flip(b[1]);
      return v;
    };
    const S = (el, k, v) => el.style.setProperty(k, flip(v), 'important');
    const fix = () => {
      const p = document.querySelector('.fb-panel'); if (!p) return;
      S(p, 'background', '#fff'); S(p, 'color', '#13343b'); S(p, 'border', '1px solid #e6e6e3');
      p.querySelectorAll('h3').forEach((e) => S(e, 'color', '#13343b'));
      p.querySelectorAll('label,p,em').forEach((e) => S(e, 'color', '#4a6068'));
      p.querySelectorAll('textarea,select').forEach((e) => { S(e, 'background', '#fff'); S(e, 'color', '#13343b'); S(e, 'border', '1px solid #b9c5c9'); });
      p.querySelectorAll('button').forEach((b) => {
        if (b.textContent.trim() === 'Submit') { S(b, 'background', '#13343b'); S(b, 'color', '#fff'); S(b, 'border-radius', '10px'); }
        else { S(b, 'color', '#4a6068'); }
      });
    };
    fix(); const iv = setInterval(fix, 150); return () => clearInterval(iv);
  }, []);
  return _fbPortal(<><style>{FB_CSS}</style><FeedbackModalInner {...props} /></>, document.body);
}

function FeedbackModalInner({ type, onCancel, onSubmit }) {
  const [issueType, setIssueType] = useState('');
  const [details, setDetails] = useState('');
  const textareaRef = useRef(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onCancel]);

  const isPositive = type === 'up';

  return (
    <div
      className="fb-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
      onClick={onCancel}
    >
      <div
        className="fb-panel w-full max-w-md rounded-2xl border border-white/10 bg-[#1a1a1a] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-[17px] font-semibold text-white">
            {isPositive ? 'Give positive feedback' : 'Give negative feedback'}
          </h3>
          <button
            onClick={onCancel}
            className="p-1 rounded-md text-gray-500 hover:text-gray-200 hover:bg-white/[0.06] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {!isPositive && (
          <div className="mb-4">
            <label className="block text-[13px] text-gray-400 mb-1.5">
              What type of issue do you wish to report? (optional)
            </label>
            <select
              value={issueType}
              onChange={(e) => setIssueType(e.target.value)}
              className="w-full rounded-lg bg-white/[0.05] border border-white/10 text-gray-200 text-[14px] px-3 py-2.5
                         focus:outline-none focus:ring-1 focus:ring-[#7C83DB]/60 focus:border-[#7C83DB]/60 transition-colors"
            >
              {NEGATIVE_ISSUE_TYPES.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#1a1a1a]">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="mb-4">
          <label className="block text-[13px] text-gray-400 mb-1.5">
            Please provide details: (optional)
          </label>
          <textarea
            ref={textareaRef}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder={
              isPositive
                ? 'What was satisfying about this response?'
                : 'What was unsatisfying about this response?'
            }
            rows={4}
            className="w-full resize-none rounded-lg bg-white/[0.05] border border-white/10 text-gray-200 text-[14px] px-3 py-2.5
                       placeholder:text-gray-600 focus:outline-none focus:ring-1 focus:ring-[#7C83DB]/60 focus:border-[#7C83DB]/60 transition-colors"
          />
        </div>

        <p className="text-[12px] italic text-gray-500 mb-5 leading-snug">
          Submitting this report will send the current response to Stoic for future improvements.
        </p>

        <div className="flex items-center justify-end gap-2">
          <button
            onClick={onCancel}
            className="px-4 py-1.5 rounded-lg text-[14px] text-gray-300 bg-white/[0.05] hover:bg-white/[0.09] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => onSubmit({ issueType, details })}
            className="px-4 py-1.5 rounded-lg text-[14px] font-medium text-black bg-white hover:bg-gray-200 transition-colors"
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
}

function SrcChip({ source }) {
  const [bad, setBad] = useState(false);
  const url = getFaviconUrl(source);
  return (
    <span className="w-[18px] h-[18px] rounded-full bg-[#1f1f1f] border border-[#141414] flex items-center justify-center overflow-hidden">
      {url && !bad && <img src={url} alt="" className="w-3.5 h-3.5" onError={() => setBad(true)} />}
    </span>
  );
}
function BookIcon({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.4 3.6c-1.2 0-2 .7-2 1.9v9c0 .9.6 1.5 1.5 1.5h3" />
      <path d="M7.4 3.6c1 .1 1.7.7 1.7 1.7v10.7" />
      <path d="M9.1 5.1h5c.5 0 .9.4.9.9v8.6c0 .5-.4.9-.9.9H9.1" />
    </svg>
  );
}
import { useRef as _useRef, useEffect as _useEffect } from 'react';
function TimeAgo({ t }) {
  const [, tick] = useState(0);
  _useEffect(() => { const id = setInterval(() => tick((n) => n + 1), 30000); return () => clearInterval(id); }, []);
  if (!t) return null;
  const s = Math.max(0, Math.floor((Date.now() - t) / 1000));
  const label = s < 60 ? 'just now' : s < 3600 ? Math.floor(s / 60) + ' min ago' : s < 86400 ? Math.floor(s / 3600) + ' h ago' : Math.floor(s / 86400) + ' d ago';
  return (
    <span className="sa-time keep-color" data-full={new Date(t).toLocaleString('en-GB')}>
      <style>{'.sa-time{position:relative;margin-left:6px;font-size:12px;color:#8A8A86;white-space:nowrap;cursor:default}.sa-time:hover::after{content:attr(data-full);position:absolute;left:0;top:100%;margin-top:6px;background:#1a1a19;color:#fff;font-size:12px;padding:6px 10px;border-radius:6px;white-space:nowrap;z-index:60}'}</style>
      {label}
    </span>
  );
}

export default function AnswerActions({
  answerText = '', msgTime = 0,
  sourceCount = 0,
  sources = [],
  onRegenerate,
  onShare,
  onFeedback,
  onOpenSources,
}) {
  const [copied, setCopied] = useState(false);
  const [menuPos, setMenuPos] = useState(null);
  const rowRef = _useRef(null);
  _useEffect(() => {
    const row = rowRef.current; if (!row) return undefined;
    let host = row.parentElement;
    for (let i = 0; i < 4 && host && host.offsetHeight < 150; i++) host = host.parentElement;
    if (!host) return undefined;
    const on = () => row.classList.add('sa-show');
    const off = () => row.classList.remove('sa-show');
    host.addEventListener('mouseenter', on); host.addEventListener('mouseleave', off);
    return () => { host.removeEventListener('mouseenter', on); host.removeEventListener('mouseleave', off); };
  }, []);
  const [feedback, setFeedback] = useState(null);
  const [modalType, setModalType] = useState(null); // 'up' | 'down' | null
  const { speaking, loading, paused, rate, voiceName, voices, toggle: toggleSpeak, stop: stopSpeak, setRate, setVoice, pauseResume } = useReadAloud(answerText);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(
      answerText.replace(/⟦cite:[^⟧]+⟧/g, '').replace(/\*\*/g, '')
    );
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const openFeedbackModal = (type) => {
    // clicking the same active icon again just clears it, like a toggle-off
    if (feedback === type) {
      setFeedback(null);
      onFeedback?.(null);
      return;
    }
    setModalType(type);
  };

  const closeModal = () => setModalType(null);
  const doExport = () => {
    try {
      const clean = String(answerText || '').replace(/\u27E6[^\u27E7]*\u27E7/g, '').replace(/\*\*/g, '');
      const esc = clean.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      const toast = document.createElement('div');
      toast.textContent = 'Generating PDF...';
      toast.style.cssText = 'position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:99999;background:#1a1a19;color:#f2f2f0;border:1px solid rgba(255,255,255,0.14);border-radius:999px;padding:8px 16px;font-size:13px';
      document.body.appendChild(toast);
      setTimeout(() => toast.remove(), 1800);
      const w = window.open('', '_blank');
      if (!w) return;
      w.document.write('<html><head><title>Stoic answer</title><style>body{font:15px/1.7 Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;color:#111;white-space:pre-wrap}</style></head><body>' + esc + '</body></html>');
      w.document.close(); w.focus();
      setTimeout(() => w.print(), 400);
    } catch (e) {}
  };
  const doMd = () => {
    try {
      const clean = String(answerText || '').replace(/\u27E6[^\u27E7]*\u27E7/g, '');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([clean], { type: 'text/markdown' }));
      a.download = 'stoic-answer.md';
      document.body.appendChild(a); a.click(); a.remove();
    } catch (e) {}
  };
  const moreItems = [
    { label: 'Share', icon: Share2, run: () => onShare?.() },
    { label: speaking ? 'Stop reading' : 'Read aloud', icon: Volume2, run: () => toggleSpeak() },
    { label: 'Export to PDF', icon: FileDown, run: doExport },
    { label: 'Download as Markdown', icon: FileText, run: doMd },
    { label: 'Report message', icon: Flag, run: () => setModalType('down') },
  ];

  const submitFeedback = ({ issueType, details }) => {
    setFeedback(modalType);
    onFeedback?.({ type: modalType, issueType: issueType || null, details: details || null });
    setModalType(null);
  };

  const iconBtn =
    "p-1.5 rounded-md text-gray-500 hover:text-gray-200 hover:bg-white/[0.06] transition-colors";
  const activeBtn = "text-[#7C83DB] bg-white/[0.06]";

  return (
    <div ref={rowRef} className={'sa-row flex items-center gap-1 mt-3' + ((modalType || menuPos) ? ' sa-keep' : '')}><style>{'.sa-row{opacity:0;pointer-events:none;transition:opacity .18s ease}.sa-row.sa-show,.sa-row.sa-keep,.sa-row:focus-within{opacity:1;pointer-events:auto}@media (hover:none){.sa-row{opacity:1;pointer-events:auto}}'}</style>
      <button onClick={handleCopy} className={iconBtn} title="Copy">
        {copied ? <Check size={16} className="text-green-400" /> : <Copy size={16} />}
      </button>

      <button
        onClick={() => openFeedbackModal('up')}
        className={`${iconBtn} ${feedback === 'up' ? activeBtn : ''}`}
        title="Good response"
      >
        <ThumbsUp size={16} />
      </button>

      <button
        onClick={() => openFeedbackModal('down')}
        className={`${iconBtn} ${feedback === 'down' ? activeBtn : ''}`}
        title="Bad response"
      >
        <ThumbsDown size={16} />
      </button>

      <button onClick={() => __stShare(answerText)} className={iconBtn} title="Share">
        <Share2 size={16} />
      </button>

      {/* branch-icon-removed */}
      <button onClick={onRegenerate} className={iconBtn} title="Regenerate">
        <RotateCcw size={16} />
      </button>

      <button data-stoic-more="1" onClick={(e) => { const b = e.currentTarget; const its = answerItems(b, { onBranch: () => window.dispatchEvent(new CustomEvent('stoic:branch', { detail: { text: answerText } })), onListen: () => toggleSpeak(), onSources: onOpenSources ? () => onOpenSources() : undefined }); its.push({ icon: 'flag', label: 'Report message', onClick: () => setModalType('down') }); openMenu(b, its, { align: 'left' }); }} className={`${iconBtn} ${menuPos ? activeBtn : ''}`} title="More">
        <MoreHorizontal size={16} />
      </button>
      {menuPos && <MoreMenu pos={menuPos} onClose={() => setMenuPos(null)} items={moreItems} />}

      {sourceCount > 0 && (
        <SourcePill sources={sources} count={sourceCount} onClick={onOpenSources} />
      )}

      <TimeAgo t={msgTime} />{speaking && <ReadAloudBar loading={loading} voices={voices} voiceName={voiceName} rate={rate} paused={paused} onVoice={setVoice} onRate={setRate} onPause={pauseResume} onStop={stopSpeak} />}
      {modalType && (
        <FeedbackModal type={modalType} onCancel={closeModal} onSubmit={submitFeedback} />
      )}
    </div>
  );
}

/* PT-MENU */
if (typeof window !== 'undefined' && !window.__ptMenu) {
  window.__ptMenu = setInterval(() => {
    try {
      const inv = [document.documentElement, document.body].some((el) => /invert/.test(getComputedStyle(el).filter || ''));
      const fl = (hex) => (inv ? '#' + (0xffffff - parseInt(hex.slice(1), 16)).toString(16).padStart(6, '0') : hex);
      let st = document.getElementById('pt-menu-css');
      if (!st) { st = document.createElement('style'); st.id = 'pt-menu-css'; document.head.appendChild(st); }
      const T = fl('#13343b');
      const css = 'html body .pt-menu{background:' + fl('#ffffff') + '!important;border:1px solid ' + fl('#dedede') + '!important;border-radius:14px!important;box-shadow:0 12px 36px rgba(0,0,0,.14)!important;padding:6px!important}'
        + 'html body .pt-menu *{color:' + T + '!important}'
        + 'html body .pt-menu [class*="danger" i],html body .pt-menu [class*="delete" i],html body .pt-menu [class*="danger" i] *,html body .pt-menu [class*="delete" i] *{color:' + fl('#d9483b') + '!important}'
        + 'html body .pt-menu button,html body .pt-menu [role="menuitem"]{display:flex!important;align-items:center!important;gap:12px!important;width:100%!important;text-align:left!important;padding:9px 12px!important;border-radius:8px!important;background:transparent!important;border:0!important;font-size:14px!important}'
        + 'html body .pt-menu button:hover,html body .pt-menu [role="menuitem"]:hover{background:' + fl('#f1f1ef') + '!important}';
      if (st.textContent !== css) st.textContent = css;
      const sigs = [['Export to PDF', 'Report message'], ['Rename', 'Share chat'], ['Rename', 'Add to project']];
      const has = (x) => sigs.some((s) => x.includes(s[0]) && x.includes(s[1]));
      document.querySelectorAll('div').forEach((d) => {
        if (d.classList.contains('pt-menu')) return;
        const tx = d.textContent || '';
        if (tx.length > 220 || !has(tx)) return;
        if (Array.from(d.children).some((c) => has(c.textContent || ''))) return;
        d.classList.add('pt-menu');
      });
    } catch (e) {}
  }, 200);
}