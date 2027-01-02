import ReadAloud from './ReadAloud';
import WikiFallback from './WikiFallback';
import { useEffect, useRef, useState } from 'react';
import { getFaviconUrl } from '../utils/favicon';
import {
  X,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  MessageCircleQuestion,
  Globe,
  Copy,
  Check,
  ThumbsUp,
  ThumbsDown,
  Volume2,
  Share2,
  RefreshCw,
  Maximize2,
  Minimize2,
  ExternalLink,
} from 'lucide-react';

function SafeImg({ src, alt, className }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return <div className={`${className} bg-white/[0.04]`} />;
  }
  return (
    <img
      src={src}
      alt={alt || ''}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

function getDomain(source) {
  try {
    return new URL(source.url).hostname.replace('www.', '');
  } catch (_) {
    return source.domain || '';
  }
}

function cleanText(raw, max = 700) {
  if (!raw) return '';
  let t = String(raw)
    .replace(/^\s*(Title|URL Source|Published Time):.*$/gim, '')
    .replace(/Markdown Content:\s*/gi, '')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/^#{1,6}\s*/gm, '')
    .replace(/[*`>]+/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const paras = t.split(/\n\s*\n/).filter((x) => x.trim().length > 40);
  if (paras.length) t = paras.join('\n\n');
  if (t.length > max) t = t.slice(0, max).replace(/\s+\S*$/, '') + '...';
  return t;
}
function SiteLogo({ source, domain }) {
  const list = [source.favicon, getFaviconUrl(source), domain ? `https://icons.duckduckgo.com/ip3/${domain}.ico` : ''].filter((v, i, a) => v && a.indexOf(v) === i);
  const [i, setI] = useState(0);
  useEffect(() => { setI(0); }, [domain]);
  if (i >= list.length) {
    return (
      <span className="w-3.5 h-3.5 rounded-sm flex-shrink-0 bg-[#7C83DB] text-white text-[9px] font-bold flex items-center justify-center leading-none">
        {(domain || '?').charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      key={list[i]}
      src={list[i]}
      alt=""
      referrerPolicy="no-referrer"
      onLoad={(e) => { if (e.currentTarget.naturalWidth < 2) setI((v) => v + 1); }}
      onError={() => setI((v) => v + 1)}
      className="w-3.5 h-3.5 rounded-sm flex-shrink-0"
    />
  );
}
function SourcePill({ source }) {
  const domain = getDomain(source);
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded-full bg-white/[0.06] border border-white/[0.08] text-[11.5px] text-gray-300 max-w-full">
      <SiteLogo source={source} domain={domain} />
      <span className="truncate">{domain}</span>
    </span>
  );
}

function SourceCard({ source, onClick }) {
  return (
    <button
      onClick={() => onClick(source)}
      className="w-full text-left p-3 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] transition-colors"
    >
      <div className="mb-1.5">
        <SourcePill source={source} />
      </div>
      <div className="text-[14px] font-medium text-white leading-snug line-clamp-2 mb-1">
        {source.title}
      </div>
      {source.snippet && (
        <div className="text-[12.5px] text-gray-400 leading-relaxed line-clamp-2">
          {source.snippet}
        </div>
      )}
    </button>
  );
}

function SourceDetail({ source, images, onBack, onClose, wide, onToggleWide }) {
  const domain = getDomain(source);
  const [full, setFull] = useState('');
  const [html, setHtml] = useState('');
  const [busy, setBusy] = useState(false);
  const [view, setView] = useState('page');
  useEffect(() => {
    let dead = false;
    setFull('');
    setHtml('');
    setView('page');
    if (!source.url) return undefined;
    setBusy(true);
    const q = '?url=' + encodeURIComponent(source.url);
    let left = 2;
    const done = () => { left -= 1; if (!dead && left <= 0) setBusy(false); };
    fetch(ENTITY_API_BASE + '/api/page-html' + q).then((r) => r.json()).then((d) => { if (!dead) setHtml(d.html || ''); }).catch(() => {}).then(done);
    fetch(ENTITY_API_BASE + '/api/read-source' + q).then((r) => r.json()).then((d) => { if (!dead) setFull(d.text || ''); }).catch(() => {}).then(done);
    return () => { dead = true; };
  }, [source.url]);
  const pageTitle = ((html.match(/<title[^>]*>([^<]*)<\/title>/i) || [])[1] || '').replace(/&amp;/g, '&').replace(/&#0?39;/g, "'").trim();
  const title = pageTitle || source.title || domain;
  const text = full ? cleanText(String(full).split('\n').filter((l) => !/^\s*\|/.test(l)).join('\n'), 20000) : cleanText(source.content || source.snippet, 6000);
  const showPage = view === 'page' && !!html;
  const wrapRef = useRef(null);
  const [boxW, setBoxW] = useState(600);
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setBoxW(el.clientWidth || 600));
    ro.observe(el);
    setBoxW(el.clientWidth || 600);
    return () => ro.disconnect();
  }, [showPage]);
  const PAGE_W = 1100;
  const sc = Math.min(1, boxW / PAGE_W);
  const boxH = (typeof window !== 'undefined' ? window.innerHeight : 800) - 205;
  const [stepNo, setStepNo] = useState(0);
  useEffect(() => {
    if (!busy) { setStepNo(3); return undefined; }
    setStepNo(0);
    const id = setInterval(() => setStepNo((n) => Math.min(n + 1, 2)), 900);
    return () => clearInterval(id);
  }, [busy]);
  const steps = ['Opening ' + domain, 'Reading the page', text ? 'Extracted ' + text.length.toLocaleString() + ' characters' : 'Extracting the text'];
  const iconBtn = 'p-1.5 rounded-md hover:bg-white/[0.08] text-gray-400 hover:text-white transition-colors flex-shrink-0';
  const tab = (on) => 'px-2.5 py-1 rounded-md text-[12px] transition-colors ' + (on ? 'bg-white/[0.12] text-white' : 'text-gray-400 hover:text-white');
  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <button onClick={onBack} title="Back to sources" className={iconBtn}><ArrowLeft size={16} /></button>
        <SiteLogo source={source} domain={domain} />
        <div className="flex-1 min-w-0 text-[14px] font-medium text-white truncate">{title}</div>
        <ReadAloud />
        <button onClick={onClose} title="Close" className={iconBtn}><X size={16} /></button>
      </div>
      <div className="flex items-center gap-2 mb-2 px-2.5 py-1.5 rounded-lg bg-white/[0.05] border border-white/[0.08]">
        <Globe size={13} className="text-gray-500 flex-shrink-0" />
        <span className="flex-1 min-w-0 text-[12px] text-gray-400 truncate">{source.url || domain}</span>
        {html ? (
          <>
            <button onClick={() => setView('page')} className={tab(view === 'page')}>Page</button>
            <button onClick={() => setView('text')} className={tab(view === 'text')}>Reader</button>
          </>
        ) : null}
        <a href={source.url} target="_blank" rel="noopener noreferrer" title="Open original page" className={iconBtn}><ExternalLink size={14} /></a>
      </div>
      <div className="flex items-center gap-3 mb-2 text-[11.5px] flex-wrap">
        {steps.map((s, i) => (
          <span key={i} className={'inline-flex items-center gap-1 ' + ((i < stepNo || !busy) ? 'text-emerald-300' : (i === stepNo ? 'text-white' : 'text-gray-600'))}>
            {(i < stepNo || !busy) ? <Check size={11} /> : <span className="inline-block w-2 h-2 rounded-full bg-[#7C83DB] animate-pulse" />}
            {s}
          </span>
        ))}
      </div>
      {showPage ? (
        <div ref={wrapRef} className="w-full rounded-lg overflow-hidden bg-white border border-white/[0.1]" style={{ height: boxH }}>
          <iframe title={title} srcDoc={html} sandbox="allow-popups allow-popups-to-escape-sandbox" style={{ width: sc < 1 ? PAGE_W : boxW, height: boxH / sc, transform: 'scale(' + sc + ')', transformOrigin: '0 0', border: 0, background: '#fff' }} />
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.08] bg-black/30 p-4 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 190px)' }}>
          <h3 className="text-[16px] font-semibold text-white leading-snug mb-3">{title}</h3>
          <p className="text-[13.5px] text-gray-300 leading-relaxed whitespace-pre-line">{text || (busy ? 'Opening the page...' : 'No text could be read from this page. Use the open button above.')}</p>
        </div>
      )}
    </div>
  );
}

// Entity view: try to match the clicked name against sources/images
// already loaded for this answer. If nothing matches, offer a fallback
// that re-asks the model directly — same spirit as ChatGPT's canvas.
const ENTITY_API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:3001');

function EntityHero({ images, onBack, onClose }) {
  const [i, setI] = useState(0);
  const list = (images || []).filter((x) => x && x.src);
  useEffect(() => { setI(0); }, [list.length]);
  const cur = list[i];
  const prev = () => setI((v) => (v === 0 ? list.length - 1 : v - 1));
  const next = () => setI((v) => (v === list.length - 1 ? 0 : v + 1));
  return (
    <div className="stHero relative -mx-4 -mt-4 mb-4 h-72 bg-white/[0.04] overflow-hidden">
      {cur && <SafeImg key={cur.src} src={cur.src} alt={cur.alt || ''} className="w-full h-full object-cover" />}
      <button onClick={onBack} className="absolute top-3 left-3 p-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white transition-colors">
        <ArrowLeft size={16} />
      </button>
      <button onClick={onClose} className="absolute top-3 right-3 p-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white transition-colors">
        <X size={16} />
      </button>
      {list.length > 1 && (
        <>
          <button onClick={prev} className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors">
            <ChevronLeft size={16} />
          </button>
          <button onClick={next} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors">
            <ChevronRight size={16} />
          </button>
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2 py-1 rounded-full bg-black/45">
            {list.map((_, k) => (
              <button key={k} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-3.5 bg-white' : 'w-1.5 bg-white/45'}`} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function tidy(t) {
  return String(t || '')
    .replace(/={2,}[^=\n]*={2,}/g, ' ')
    .replace(/={2,}/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function brandOf(s) {
  const d = getDomain(s);
  const parts = d.split('.');
  return parts.length > 1 ? parts[parts.length - 2] : d;
}

function InlinePills({ sources, onJump }) {
  const all = sources || [];
  const list = all.slice(0, 3);
  if (!list.length) return null;
  const extra = all.length - list.length;
  return (
    <button
      onClick={onJump}
      className="inline-flex items-center gap-1.5 ml-1.5 px-2 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-[11px] text-gray-300 align-middle transition-colors"
    >
      <span className="flex -space-x-1">
        {list.map((s, i) => (
          <span key={i} className="inline-flex rounded-sm overflow-hidden bg-[#141414]">
            <SiteLogo source={s} domain={getDomain(s)} />
          </span>
        ))}
      </span>
      <span>{brandOf(list[0])}{extra > 0 ? ' +' + extra : ''}</span>
    </button>
  );
}

function ActionBtn({ title, onClick, active, children }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={`p-2 rounded-lg hover:bg-white/[0.08] transition-colors ${active ? 'text-white' : 'text-gray-400 hover:text-white'}`}
    >
      {children}
    </button>
  );
}

function RichText({ text }) {
  const parts = String(text || '').split(/\*\*(.+?)\*\*/g);
  return (
    <>
      {parts.map((p, i) => (i % 2 === 1 ? <strong key={i} className="text-white font-semibold">{p}</strong> : <span key={i}>{p}</span>))}
    </>
  );
}

function CitePills({ nums, sources, onJump }) {
  const uniq = Array.from(new Set(nums || [])).filter((k) => sources[k - 1]);
  if (!uniq.length) return null;
  return (
    <span className="inline-flex items-center gap-1 ml-1.5 align-middle">
      {uniq.map((k) => (
        <button
          key={k}
          title={getDomain(sources[k - 1])}
          onClick={() => onJump(k)}
          className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.08] text-[10.5px] text-gray-300 transition-colors"
        >
          <SiteLogo source={sources[k - 1]} domain={getDomain(sources[k - 1])} />
          <span>{k}</span>
        </button>
      ))}
    </span>
  );
}

function LivePages({ name, sources }) {
  const key = String(name || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 6);
  const list = [];
  const off = sources.find((s) => key && getDomain(s).replace(/[^a-z0-9]/g, '').includes(key) && !/wikipedia/.test(getDomain(s)));
  if (off) list.push({ ...off, tag: 'Official site' });
  const wiki = sources.find((s) => /wikipedia/.test(getDomain(s)));
  if (wiki) list.push({ ...wiki, tag: 'Wikipedia' });
  sources.forEach((s) => { if (list.length < 4 && !list.some((z) => z.url === s.url)) list.push({ ...s, tag: 'Web' }); });
  list.push({ url: 'https://news.google.com/search?q=' + encodeURIComponent(name), title: 'Latest news about ' + name, domain: 'news.google.com', tag: 'News' });
  return (
    <div className="mt-6">
      <div className="flex items-center gap-2 mb-2">
        <span className="relative flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-60" />
          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
        </span>
        <h4 className="text-[12px] uppercase tracking-wide text-gray-500">Live pages</h4>
      </div>
      <div className="space-y-2">
        {list.map((s, i) => (
          <a key={(s.url || '') + i} href={s.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] transition-colors">
            {s.tag === 'News' ? <Globe size={14} className="text-gray-400 flex-shrink-0" /> : <SiteLogo source={s} domain={getDomain(s)} />}
            <span className="min-w-0 flex-1">
              <span className="block text-[13px] text-white leading-snug truncate">{s.title || getDomain(s)}</span>
              <span className="block text-[11.5px] text-gray-500 truncate">{getDomain(s)}</span>
            </span>
            <span className="text-[10.5px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 flex-shrink-0">{s.tag}</span>
            <ExternalLink size={13} className="text-gray-500 flex-shrink-0" />
          </a>
        ))}
      </div>
    </div>
  );
}
function EntityDetail({ name, sources, images, onBack, onClose, onAskMore, wide, onToggleWide }) {
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [nonce, setNonce] = useState(0);
  const [copied, setCopied] = useState(false);
  const [vote, setVote] = useState(null);
  const [speaking, setSpeaking] = useState(false);
  const srcRef = useRef(null);
  const lower = name.toLowerCase();
  const matchedSource = sources.find(
    (s) =>
      s.title?.toLowerCase().includes(lower) ||
      s.snippet?.toLowerCase().includes(lower) ||
      s.content?.toLowerCase().includes(lower)
  );
  const matchedImages = images.filter((img) =>
    (img.alt || img.sourceTitle || '').toLowerCase().includes(lower)
  );
  const fallbackImages = (matchedImages.length ? matchedImages : images).slice(0, 5);

  useEffect(() => {
    let dead = false;
    setInfo(null);
    setLoading(true);
    fetch(`${ENTITY_API_BASE}/api/entity`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, fresh: nonce > 0 }),
    })
      .then((r) => r.json())
      .then((d) => { if (!dead) { setInfo(d); setLoading(false); } })
      .catch(() => { if (!dead) setLoading(false); });
    const _to = setTimeout(() => { if (!dead) setLoading(false); }, 15000);
    return () => { dead = true; clearTimeout(_to); };
  }, [name, nonce]);

  useEffect(() => {
    setVote(null);
    setSpeaking(false);
    try { window.speechSynthesis.cancel(); } catch (e) {}
    return () => { try { window.speechSynthesis.cancel(); } catch (e) {} };
  }, [name]);

  const hasInfo = info && info.summary && !/Target URL returned error|automated queries|403: Forbidden|unusual traffic|Access Denied|enable JavaScript/i.test(String(info.summary));
  const allSources = (info && info.sources) || [];
  const heroImages = info && info.images && info.images.length
    ? info.images.map((src) => ({ src }))
    : fallbackImages;

  const fullText = () => {
    if (!hasInfo) return name;
    const parts = [name, tidy(info.summary).replace(/\*\*/g, '')];
    (info.sections || []).forEach((s) => parts.push(s.title + '\n' + tidy(s.text).replace(/\*\*/g, '')));
    return parts.join('\n\n');
  };
  const flashCopied = () => { setCopied(true); setTimeout(() => setCopied(false), 1500); };
  const doCopy = () => {
    try { navigator.clipboard.writeText(fullText()).then(flashCopied); } catch (e) {}
  };
  const doShare = async () => {
    try {
      if (navigator.share) { await navigator.share({ title: name, text: fullText() }); return; }
    } catch (e) { return; }
    doCopy();
  };
  const doSpeak = () => {
    try {
      const synth = window.speechSynthesis;
      if (speaking) { synth.cancel(); setSpeaking(false); return; }
      const u = new SpeechSynthesisUtterance(fullText());
      u.onend = () => setSpeaking(false);
      u.onerror = () => setSpeaking(false);
      synth.cancel();
      synth.speak(u);
      setSpeaking(true);
    } catch (e) {}
  };
  const jump = () => { if (srcRef.current) srcRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

  return (
    <div>
      <EntityHero images={heroImages} onBack={onBack} onClose={onClose} />

      <h3 className="text-[19px] font-semibold text-white mb-1 leading-snug">{name}</h3>
      {!loading && hasInfo && info.type ? (<span className="inline-block mb-2 px-2 py-0.5 rounded-full bg-[#7C83DB]/15 text-[#7C83DB] text-[11px] font-medium">{info.type}</span>) : null}

      {!loading && hasInfo && (
        <div className="flex items-center gap-0.5 -ml-2 mb-2">
          <ActionBtn title={copied ? 'Copied' : 'Copy'} onClick={doCopy} active={copied}>
            {copied ? <Check size={16} /> : <Copy size={16} />}
          </ActionBtn>
          <ActionBtn title="Good" onClick={() => setVote(vote === 'up' ? null : 'up')} active={vote === 'up'}>
            <ThumbsUp size={16} fill={vote === 'up' ? 'currentColor' : 'none'} />
          </ActionBtn>
          <ActionBtn title="Not good" onClick={() => setVote(vote === 'down' ? null : 'down')} active={vote === 'down'}>
            <ThumbsDown size={16} fill={vote === 'down' ? 'currentColor' : 'none'} />
          </ActionBtn>
          <ActionBtn title={speaking ? 'Stop' : 'Read aloud'} onClick={doSpeak} active={speaking}>
            <Volume2 size={16} />
          </ActionBtn>
          <ActionBtn title="Share" onClick={doShare}>
            <Share2 size={16} />
          </ActionBtn>
          <ActionBtn title="Regenerate" onClick={() => setNonce((n) => n + 1)}>
            <RefreshCw size={16} />
          </ActionBtn>
          <span className="flex-1" />
          <ActionBtn title={wide ? 'Make narrower' : 'Make wider'} onClick={onToggleWide}>
            {wide ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </ActionBtn>
        </div>
      )}

      {!loading && hasInfo && info.facts && info.facts.length > 0 ? (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {info.facts.map((f, i) => (
            <span key={i} className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.05] border border-white/[0.07] text-[12px]">
              <span className="text-gray-500">{f.label}</span>
              <span className="text-white font-medium">{f.value}</span>
            </span>
          ))}
        </div>
      ) : null}
      {loading && (
        <div className="space-y-2 animate-pulse mt-3">
          <div className="h-3 rounded bg-white/[0.08] w-full" />
          <div className="h-3 rounded bg-white/[0.08] w-11/12" />
          <div className="h-3 rounded bg-white/[0.08] w-9/12" />
          <div className="h-3 rounded bg-white/[0.08] w-10/12" />
        </div>
      )}

      {!loading && hasInfo && (
        <>
          <p className="text-[14px] text-gray-300 leading-relaxed whitespace-pre-line">
            <RichText text={tidy(info.summary)} />{(info.summaryCite && info.summaryCite.length) ? <CitePills nums={info.summaryCite} sources={allSources} onJump={jump} /> : <InlinePills sources={allSources} onJump={jump} />}
          </p>
          {(info.sections || []).map((sec, i) => (
            <div key={i} className="mt-5">
              <h4 className="text-[15px] font-semibold text-white mb-1.5">{tidy(sec.title)}</h4>
              <p className="text-[14px] text-gray-300 leading-relaxed whitespace-pre-line">
                <RichText text={tidy(sec.text)} />{(sec.cite && sec.cite.length) ? <CitePills nums={sec.cite} sources={allSources} onJump={jump} /> : <InlinePills sources={allSources} onJump={jump} />}
              </p>
              {sec.items && sec.items.length > 0 && (
                <div className="flex gap-2.5 overflow-x-auto pb-1 mt-3">
                  {sec.items.map((it, k) => (
                    <div key={k} className="flex-shrink-0 w-24">
                      <SafeImg src={it.image} alt={it.name} className="w-24 h-24 rounded-xl object-cover" />
                      <div className="text-[12px] text-gray-300 mt-1.5 truncate text-center">{it.name}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
          {allSources.length > 0 && (
            <div ref={srcRef} className="mt-6" style={{ display: 'none' }}>
              <h4 className="text-[12px] uppercase tracking-wide text-gray-500 mb-2">Sources</h4>
              <div className="space-y-2">
                {allSources.map((s, i) => (
                  <a
                    key={s.url || i}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.07] border border-white/[0.06] transition-colors"
                  >
                    <span className="mt-0.5 flex items-center gap-1.5"><span className="text-[11px] text-gray-500 w-3 text-right">{i + 1}</span><SiteLogo source={s} domain={getDomain(s)} /></span>
                    <span className="min-w-0">
                      <span className="block text-[13px] text-white leading-snug line-clamp-2">{s.title || getDomain(s)}</span>
                      <span className="block text-[11.5px] text-gray-500 truncate">{getDomain(s)}</span>
                    </span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {!loading && !hasInfo && (
        matchedSource ? (
          <>
            <div className="mb-2"><SourcePill source={matchedSource} /></div>
            <p className="text-[14px] text-gray-300 leading-relaxed whitespace-pre-line mt-2">
              {String(matchedSource.snippet || '')}
            </p>
            <a href={matchedSource.url} target="_blank" rel="noopener noreferrer" className="inline-block mt-4 text-[13px] text-[#7C83DB] hover:underline">
              Read full source -&gt;
            </a>
          </>
        ) : (
          <WikiFallback name={name} />
        )
      )}

      
      <button onClick={() => onAskMore?.(name)}
        className="w-full flex items-center justify-center gap-2 mt-6 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.08] text-[13.5px] text-white transition-colors"
      >
        <MessageCircleQuestion size={15} />
        Tell me more about {name}
      </button>
    </div>
  );
}
function ImageCarousel({ images = [], onImageClick }) {
  const [index, setIndex] = useState(0);

  if (!images.length) {
    return (
      <div className="text-[13px] text-gray-500 text-center py-10">
        No images found for this answer.
      </div>
    );
  }

  const current = images[index];
  const goPrev = () => setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
  const goNext = () => setIndex((i) => (i === images.length - 1 ? 0 : i + 1));

  return (
    <div>
      <div className="relative rounded-xl overflow-hidden bg-white/[0.03] border border-white/[0.06] mb-3">
        <button onClick={() => onImageClick(current)} className="block w-full">
          <SafeImg src={current.src} alt={current.alt || ''} className="w-full h-64 object-cover" />
        </button>

        {images.length > 1 && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/50 hover:bg-black/70 text-white transition-colors"
            >
              <ChevronRight size={18} />
            </button>
            <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
              {images.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? 'w-4 bg-white' : 'w-1.5 bg-white/40 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {(current.sourceTitle || current.alt) && (
        <div className="text-[12.5px] text-gray-400 mb-4 truncate">
          {current.sourceTitle || current.alt}
        </div>
      )}

      <div className="grid grid-cols-4 gap-1.5">
        {images.map((img, i) => (
          <button
            key={img.src || i}
            onClick={() => setIndex(i)}
            className={`rounded-lg overflow-hidden border transition-colors ${
              i === index ? 'border-[#7C83DB]' : 'border-transparent opacity-60 hover:opacity-100'
            }`}
          >
            <SafeImg src={img.src} alt="" className="w-full h-14 object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

function TabButton({ active, onClick, children }) {
  return (
    <button
      onClick={onClick}
      className={`px-3.5 py-2 text-[13.5px] font-medium border-b-2 transition-colors whitespace-nowrap ${
        active
          ? 'border-[#7C83DB] text-white'
          : 'border-transparent text-gray-400 hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function InlineImageViewer({ d, setD, onClose }) {
  const [st, setSt] = useState(0);
  const n = d.images.length;
  const cur = d.images[d.i] || {};
  const prox = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(String(u).replace(/^https?:\/\//, '')) + '&default=404';
  const cand = [cur.src, cur.src ? prox(cur.src) : '', cur.thumb];
  const srcs = cand.filter((s, k) => s && cand.indexOf(s) === k);
  const bad = st >= srcs.length;
  useEffect(() => { setSt(0); }, [d.i]);
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'ArrowRight') setD({ images: d.images, i: (d.i + 1) % n });
      if (e.key === 'ArrowLeft') setD({ images: d.images, i: (d.i - 1 + n) % n });
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [d, n]);
  let host = '';
  try { host = new URL(cur.link || cur.src).hostname.replace('www.', ''); } catch (e) {}
  const go = (k) => setD({ images: d.images, i: (d.i + k + n) % n });
  const pill = 'inline-flex items-center px-3 py-1.5 rounded-full border border-white/[0.16] bg-white/[0.06] hover:bg-white/[0.12] text-[12.5px] text-white/85 transition-colors';
  return (
    <div>
      <div className="flex items-start gap-2.5 mb-3">
        <button onClick={() => setD(null)} title="Back" className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white transition-colors">
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0 text-[14px] font-medium text-white leading-snug line-clamp-2 pt-1">{cur.title || 'Image'}</div>
        <button onClick={onClose} title="Close" className="p-1.5 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-white transition-colors">
          <X size={16} />
        </button>
      </div>
      <div className="relative rounded-xl overflow-hidden bg-black border border-white/[0.1] h-64 flex items-center justify-center">
        {bad ? (
          <div className="text-[13px] text-gray-500 text-center px-5">This image could not load. Use Open source below.</div>
        ) : (
          <img key={srcs[st]} src={srcs[st]} alt="" referrerPolicy="no-referrer" onError={() => setSt((v) => v + 1)} className="max-w-full max-h-full object-contain" />
        )}
        {n > 1 && (
          <>
            <button onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white transition-colors"><ChevronLeft size={18} /></button>
            <button onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full bg-black/55 hover:bg-black/75 text-white transition-colors"><ChevronRight size={18} /></button>
          </>
        )}
      </div>
      <div className="text-[12px] text-gray-500 mt-2">{host}{n > 1 ? ' \u00b7 ' + (d.i + 1) + ' / ' + n : ''}</div>
      <div className="flex gap-2 mt-3">
        {cur.link ? <a href={cur.link} target="_blank" rel="noreferrer" className={pill}>{'Open source \u2197'}</a> : null}
        <a href={cur.src} target="_blank" rel="noreferrer" className={pill}>{'Open image \u2197'}</a>
      </div>
      {n > 1 && (
        <div className="flex gap-1.5 overflow-x-auto mt-3 pb-1">
          {d.images.map((im, k) => (
            <img key={k} src={im.thumb || im.src} alt="" referrerPolicy="no-referrer" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} onClick={() => setD({ images: d.images, i: k })} className={`w-16 h-12 object-cover rounded-lg flex-shrink-0 cursor-pointer ${k === d.i ? 'opacity-100 ring-1 ring-white' : 'opacity-55 hover:opacity-90'}`} />
          ))}
        </div>
      )}
    </div>
  );
}
export default function SourcesPanel({
  open,
  onClose,
  sources = [],
  images = [],
  focusedItem,
  onBack,
  onSelectSource,
  tab = 'sources',
  onTabChange,
  onImageClick,
  onAskMore,
}) {
  const [wide, setWide] = useState(false);
  const [viewer, setViewer] = useState(null);
  useEffect(() => { window.__stoicAboutOpen = !!open; return () => { window.__stoicAboutOpen = false; }; }, [open]);
  useEffect(() => { if (!open) setViewer(null); }, [open]);
  useEffect(() => { try { window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: !!open })); } catch (e) {} }, [open]);
  useEffect(() => () => { try { window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: false })); } catch (e) {} }, []);
  useEffect(() => {
    const on = (e) => {
      return;
      const x = e.detail;
      if (x && x.images && x.images.length) setViewer({ images: x.images, i: Math.max(0, x.index || 0) });
      else setViewer(null);
    };
    window.addEventListener('stoic-image', on);
    return () => window.removeEventListener('stoic-image', on);
  }, []);
  const isSourceDetail = focusedItem && focusedItem.type === 'source';
  const isEntityDetail = focusedItem && focusedItem.type === 'entity';
  const showDetail = isSourceDetail || isEntityDetail;
  useEffect(() => { if (isSourceDetail) setWide(true); }, [focusedItem]);

  // Steps tab was removed -- panel only ever shows Sources/Images now,
  // so if something upstream still passes tab="steps", fall back to sources.
  const effectiveTab = 'sources';

  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  const headerLabel = isEntityDetail ? 'About' : isSourceDetail ? 'Source' : 'Details';

  return (
    <div
      data-stoic-sources={open ? 'open' : 'closed'} className={`h-full flex-shrink-0 overflow-hidden transition-[width] duration-300 ease-out ${''}${
        open ? (wide ? 'stCanvasW stCW-wide w-[70vw] max-w-[90vw]' : 'stCanvasW w-[50vw] max-w-[90vw]') : 'w-0'
      }`}
    >
      <div style={{ width: '100%' }} className="h-full flex flex-col border-l border-white/[0.1] bg-[#141414] overflow-hidden">
        {!isEntityDetail && !isSourceDetail && (<div className="flex items-center justify-between px-4 py-3.5 border-b border-white/[0.06] flex-shrink-0">
          <h2 className="text-[15px] font-semibold text-white">{headerLabel}</h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-md hover:bg-white/[0.08] text-gray-400 hover:text-white transition-colors"
          >
            <X size={18} />
          </button>
        </div>)}

        {!showDetail && (
          <div className="flex items-center px-2 border-b border-white/[0.06] flex-shrink-0 overflow-x-auto">
            <TabButton active={effectiveTab === 'sources'} onClick={() => onTabChange('sources')}>
              Sources
            </TabButton>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-4">
          {viewer ? (<InlineImageViewer d={viewer} setD={setViewer} onClose={onClose} />) : isSourceDetail ? (
            <SourceDetail source={focusedItem.data} images={images} onBack={onBack} onClose={onClose} wide={wide} onToggleWide={() => setWide((v) => !v)} />
          ) : isEntityDetail ? (
            <EntityDetail
              onClose={onClose} wide={wide} onToggleWide={() => setWide((v) => !v)} name={focusedItem.data.name}
              sources={sources}
              images={images}
              onBack={onBack}
              onAskMore={onAskMore}
            />
          ) : effectiveTab === 'images' ? (
            <ImageCarousel images={images} onImageClick={onImageClick} />
          ) : (
            <div className="grid grid-cols-1 gap-2.5">{sources.length === 0 ? <p className="text-[13.5px] text-gray-400 py-6 text-center">No sources for this answer.</p> : null}
              {sources.map((s, i) => (
                <SourceCard key={s.url || i} source={s} onClick={onSelectSource} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}