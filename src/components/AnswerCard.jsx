import SiteCards from './SiteCards';
import StockCard from './StockCard.jsx';
import './answerStyle.css';
import { openMenu } from './GeminiMenu'
import { tableItems } from './exportTools'
import ImageGridSwitch from './ImageGridSwitch'
import { useState as __useState, useEffect as __useEffect, useRef as __useRef } from 'react';
import './answer-polish.css'
const __seenAnswers = new Set();
function useSmoothText(text, live) {
  const full = typeof text === 'string' ? text : '';
  const seen = __useRef(null);
  if (live) seen.current = full;
  const [n, setN] = __useState(0);
  const done = seen.current === null || !full.startsWith(seen.current) || n >= full.length;
  __useEffect(() => {
    if (done) { if (full) __seenAnswers.add(full); return; }
    let raf;
    const step = () => {
      setN((cur) => {
        if (cur >= full.length) return cur;
        let next = cur + Math.max(2, Math.ceil((full.length - cur) / 45));
        const m = full.slice(next).search(/\s/);
        next = m === -1 ? full.length : next + m;
        return Math.min(next, full.length);
      });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [full, done]);
  if (done) return full;
  let s = full.slice(0, n);
  const lb = s.lastIndexOf('[');
  if (lb !== -1 && lb > s.lastIndexOf(')')) s = s.slice(0, lb);
  if ((s.match(/\*\*/g) || []).length % 2) s += '**';
  return s;
}
import StoicThinking from './StoicThinking';
import FileAnalysisPanel from './FileAnalysisPanel';
import NewsCard from "./NewsCard"; import VideoLinks from "./VideoLinks.jsx";
import PaperWork from "./PaperWork"; import PhotoSections from './PhotoSections';
import PlanCard from './PlanCard';
import LessonCard from './LessonCard';
import RiddleCard from './RiddleCard';
import MoviesCard from './MoviesCard';
import MusicCard from './MusicCard';
import MusicCardGem from './MusicCardGem';
import FilmList from './FilmList';
import CalcCard from './CalcCard';
import GuideCard from './GuideCard';
import ReportCard from './ReportCard';
import ClockCards from './ClockCards';
import VideoCards from './VideoCards';
import { useState, useEffect, createElement } from 'react';
import ImageLightbox from './ImageLightbox';
import ChartCard from './ChartCard.jsx';
import ImageGrid from './ImageGrid';
import BookCards from './BookCards';
import TopicGallery from './TopicGallery';
import SourceGallery from './SourceGallery';
import InlineCitation from './InlineCitation';
import AnswerActions from './AnswerActions';
import GeminiCodeBlock from './GeminiCodeBlock';
import InteractiveWidget from './InteractiveWidget';
import WebPreview from './WebPreview';
import ArtifactCard from './Artifactcard';

import { CornerDownRight } from 'lucide-react';
import JobLinksCard from './JobLinksCard';
import PerplexityThinking from './PerplexityThinking';
import ThinkingPanel from './ThinkingPanel';
import { saveArtifact } from '../utils/artifactsStore';

const CITE_OR_BOLD =
  /(\*\*(.+?)\*\*)|\[\[cite:([^\]]+)\]\]|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\[([a-z0-9-]+(?:\.[a-z0-9-]+)+)\]|(https?:\/\/[^\s\]\)]+)|`([^`\n]+)`/gi;

const FENCE_RE = /^```(\S*)\n([\s\S]*?)```\s*$/;

function isLikelyEntityName(text) {
  const trimmed = text.trim();
  if (!trimmed || /\d/.test(trimmed)) return false;
  const words = trimmed.split(/\s+/);
  if (words.length < 1 || words.length > 4) return false;
  return words.every((w) => /^[A-Za-z][A-Za-z'.-]*$/.test(w) && /[A-Z]/.test(w));
}

function normalizeDomain(d = '') {
  if (!d) return '';
  let input = d.trim();
  if (!/^https?:\/\//i.test(input)) input = `https://${input}`;
  try {
    return new URL(input).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    return d.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '').trim();
  }
}

function buildSourceMap(sources) {
  const map = {};
  sources.forEach((s, i) => {
    const domain = normalizeDomain(s.domain || s.url || '');
    const idKey = s.id ? String(s.id) : null;
    if (idKey && !(idKey in map)) map[idKey] = s;
    if (domain && !(domain in map)) map[domain] = s;
    map[`${domain}::${i}`] = s;
  });
  return map;
}

function resolveSource(sourceMap, sources, rawKey) {
  const key = normalizeDomain(rawKey);
  if (sourceMap[key]) return sourceMap[key];
  if (sourceMap[rawKey]) return sourceMap[rawKey];
  return sources.find((s) => {
    const d = normalizeDomain(s.domain || s.url || '');
    return d && (d.includes(key) || key.includes(d));
  });
}

function normalizeMathLayout(text) {
  if (typeof text !== 'string' || (text.indexOf('\\[') === -1 && text.indexOf('**Step') === -1)) return text;
  return text.split(/(```[\s\S]*?```)/).map((part, i) => {
    if (i % 2 === 1) return part;
    return part
      .replace(/[ \t]*\\\[([\s\S]*?)\\\][ \t]*/g, (m, inner) => '\n\n\\[' + inner.trim() + '\\]\n\n')
      .replace(/(^|\n)[ \t]*(\*\*Step\s+\d+[^\n]*?\*\*)[ \t]*(?=\n|$)/g, '$1\n$2\n');
  }).join('');
}

function tidyAnswer(text) {
  /* stoic-autofence */
  if (typeof text === 'string' && !text.includes('```')) {
    const tags = (text.match(/<\/?(html|head|body|style|div|span|nav|section|svg|a|ul|li|p|button|h[1-6])\b[^>]*>/gi) || []).length;
    const rules = (text.match(/\{[^{}]*:[^{}]*;[^{}]*\}/g) || []).length;
    if (tags >= 8 || rules >= 6) {
      const at = Math.max(0, text.search(/<!doctype|<[a-z][^<>\n]*>|[^\n]*\{[^{}\n]*:[^{}\n]*;/i));
      text = text.slice(0, at) + '\n\n```' + (tags >= 8 ? 'html' : 'css') + '\n' + text.slice(at).trim() + '\n```';
    }
  }
  if (typeof text !== 'string') return text;
  text = text.replace(/\s*from general knowledge, may be outdated\.?\s*$/i, '');
  return text.split(/(```[\s\S]*?(?:```|$))/).map((part, i) => {
    if (i % 2 === 1) return part;
    return part.split(/\n{2,}/).map((blk) => {
      const t = blk.trim();
      if (t.length < 420 || t.indexOf('\n') !== -1 || /^([-*#>|]|\d+[.)]\s|\\\[|\$\$)/.test(t) || t.indexOf('|') !== -1) return blk;
      const sents = t.split(/(?<=[.!?])\s+(?=[A-Z(*"\u201C])/);
      const out = [];
      let cur = '';
      sents.forEach((s) => {
        cur = cur ? cur + ' ' + s : s;
        if (cur.length >= 230) { out.push(cur); cur = ''; }
      });
      if (cur) { if (out.length && cur.length < 80) out[out.length - 1] += ' ' + cur; else out.push(cur); }
      return out.join('\n\n');
    }).join('\n\n');
  }).join('');
}

function splitIntoBlocks(content) {
  content = normalizeMathLayout(content);
  content = content.replace(/([.:\]])[ \t]+-[ \t]+(?=[A-Z*\[])/g, '$1\n- ').replace(/(^|\n)([^-\n][^\n]*)\n- /g, '$1$2\n\n- ');
  const lines = content.split('\n');
  const blocks = [];
  let current = [];
  let inFence = false;

  const flush = () => {
    const joined = current.join('\n').trim();
    if (joined.length > 0) blocks.push(joined);
    current = [];
  };

  for (const line of lines) {
    const isFenceMarker = /^```/.test(line.trim());

    if (isFenceMarker && !inFence) {
      flush();
      inFence = true;
      current.push(line);
      continue;
    }

    if (isFenceMarker && inFence) {
      current.push(line);
      inFence = false;
      flush();
      continue;
    }

    if (inFence) {
      current.push(line);
      continue;
    }

    if (/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flush();
      blocks.push('---');
    } else if (line.trim() === '') {
      flush();
    } else {
      current.push(line);
    }
  }
  flush();
  return blocks;
}

let _citeFmt;
function citeFormat() {
  if (_citeFmt !== undefined) return _citeFmt;
  _citeFmt = null;
  const tries = [['[[cite:', ']]'], ['\u27E6cite:', '\u27E7']];
  for (const f of tries) {
    try {
      CITE_OR_BOLD.lastIndex = 0;
      const m = CITE_OR_BOLD.exec(f[0] + 'example.com' + f[1]);
      CITE_OR_BOLD.lastIndex = 0;
      if (m && (m[3] || m[6])) { _citeFmt = f; break; }
    } catch (e) {}
  }
  return _citeFmt;
}

function fixSourceTags(text, sources) {
  if (typeof text !== 'string' || text.indexOf('\u3010') === -1) return text;
  const fmt = citeFormat();
  return text.replace(/\u3010\s*(\d+)\s*\u2020[^\u3011]*\u3011/g, function (m, n) {
    const s = sources && sources[parseInt(n, 10) - 1];
    const d = s ? normalizeDomain(s.domain || s.url || '') : '';
    return d && fmt ? fmt[0] + d + fmt[1] : '';
  }).replace(/\u3010[^\u3011]*\u3011/g, '');
}
function renderInline(text, sources, onOpenSource, onOpenEntity) {
  text = String(text || '')
    .replace(/\[{1,2}\s*cite\s*:\s*([^\[\]]+?)\s*\]{1,2}/gi, (m, l) => l.split(/[,;]/).map((d) => d.trim().replace(/^(https?:\/\/)?(www\.)?/i, '').replace(/[\/?#].*$/, '')).filter((d) => d.includes('.') && d.toLowerCase() !== 'domain.com').map((d) => '[[cite:' + d + ']]').join(''))
    .replace(/\*\*((?:(?!\*\*)[^\n])+?)\s*((?:\[\[cite:[^\]]+\]\])+)\s*([.,;:]?)\*\*/g, '**$1$3**$2');
  text = String(text || '').replace(/\[\[[^\]]*$/, '');
text = String(text || '').replace(/\[\[?\s*\d+\s*\]\(\s*(?:https?:\/\/)?((?:[a-z0-9-]+\.)+[a-z]{2,}[^)\s]*)\s*\)\]?/gi, function (m, d) { return '[[cite:' + String(d).replace(/^www\./, '').replace(/[\/?#].*$/, '') + ']]'; });
  text = fixSourceTags(text, sources); text = String(text || "").replace(/\[\[\s*sources?\s*:\s*([^\]]+)\]\]/gi, function (m, l) { return l.split(/[,;]/).map(function (d) { return "[[cite:" + d.trim() + "]]"; }).join(""); });
  text = String(text || '').replace(/\[\[\s*sources?\s*:\s*([^\]]+?)\s*\]\]/gi, function (m, k) { return k.split(/\s*[,;]\s*/).filter(Boolean).map(function (d) { return '[[cite:' + d + ']]'; }).join(''); });
  text = String(text || '').replace(/(?<![*\w])\*([^*\s][^*\n]*?)\*(?![*\w])/g, '$1');
  text = String(text || '').replace(/\[\s*(\[\[cite:[^\]]+\]\])\s*\]/g, '$1').replace(/\(\s*(\[\[cite:[^\]]+\]\])\s*\)/g, '$1');
  text = String(text || '').replace(/[\u00A0\u1680\u2000-\u200A\u202F\u205F\u3000]/g, ' ').replace(/[\u200B\u200C\u200D\uFEFF]/g, '').replace(/\b((?:19|20)\d{2})(?=[A-Za-z]{2,}\b)/g, '$1 ').replace(/\b((?:January|February|March|April|May|June|July|August|September|October|November|December) \d{1,2}) ((?:19|20)\d{2})\b/g, '$1, $2');
  const sourceMap = buildSourceMap(sources);
  const rawNodes = [];
  let lastIndex = 0;
  let match;
  CITE_OR_BOLD.lastIndex = 0;

  while ((match = CITE_OR_BOLD.exec(text)) !== null) {
    if (match.index > lastIndex) {
      rawNodes.push({ type: 'text', value: text.slice(lastIndex, match.index) });
    }

    if (match[1]) {
      rawNodes.push({ type: 'bold', value: match[2] });
    } else if (match[3] || match[6]) {
      const rawKey = match[3] || match[6];
      const src = resolveSource(sourceMap, sources, rawKey);
      if (src) {
        rawNodes.push({ type: 'citation', source: src });
      } else {
        const domain = normalizeDomain(rawKey);
        rawNodes.push({
          type: 'citation',
          source: { domain, url: `https://${domain}`, title: domain },
        });
      }
    } else if (match[5]) {
      rawNodes.push({ type: 'link', href: match[5], label: match[4] });
    } else if (match[7]) {
      rawNodes.push({ type: 'rawlink', href: match[7] });
    } else if (match[8]) {
      rawNodes.push({ type: 'code', value: match[8] });
    }

    lastIndex = CITE_OR_BOLD.lastIndex;
  }
  if (lastIndex < text.length) {
    rawNodes.push({ type: 'text', value: text.slice(lastIndex) });
  }

  const merged = [];
  for (const node of rawNodes) {
    const prev = merged[merged.length - 1];
    const isWhitespaceOnly = node.type === 'text' && /^\s*$/.test(node.value);

    if (node.type === 'citation' && prev?.type === 'citation') {
      prev.extra.push(node.source);
      continue;
    }
    if (isWhitespaceOnly && prev?.type === 'citation') {
      continue;
    }

    if (node.type === 'citation') {
      merged.push({ ...node, extra: [] });
    } else {
      merged.push(node);
    }
  }

  for (let i = 1; i < merged.length; i++) {
    const cur = merged[i], pv = merged[i - 1];
    if (cur.type === 'text' && pv.type === 'citation') {
      const pm = cur.value.match(/^\s*([.,;:!?)\u201D"']+)/);
      if (pm) {
        cur.value = cur.value.slice(pm[0].length);
        const before = merged[i - 2];
        if (before && before.type === 'text') before.value = before.value.replace(/\s+$/, '');
        merged.splice(i - 1, 0, { type: 'text', value: pm[1] });
        i++;
      }
    }
  }
  return merged.map((node, key) => {
    if (node.type === 'text') return <span key={key}>{node.value}</span>;
    

    if (node.type === 'bold' && String(node.value).indexOf('`') !== -1) {
      return (
        <strong key={key} className="font-semibold text-white">
          {String(node.value).split(/`([^`\n]+)`/g).map((part, pi) => (pi % 2 === 1 ? <code key={pi} style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 6, padding: '1px 6px', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace', fontSize: '0.88em', color: '#f2f2f0' }}>{part}</code> : <span key={pi}>{part}</span>))}
        </strong>
      );
    }
    if (node.type === 'bold') {
      if (onOpenEntity && /\s/.test(String(node.value).trim()) && isLikelyEntityName(node.value)) {
        return (
          <button
            key={key}
            type="button"
            onClick={() => onOpenEntity(node.value)}
            className="inline font-semibold text-white no-underline hover:underline hover:decoration-[#7C83DB] underline-offset-2 hover:text-[#c9cbf5] transition-colors cursor-pointer bg-transparent p-0 align-baseline"
          >
            {node.value}
          </button>
        );
      }
      return (
        <strong key={key} className="font-semibold text-white">
          {node.value}
        </strong>
      );
    }

    if (node.type === 'citation') {
      return (
        <InlineCitation
          key={key}
          source={node.source}
          extraCount={node.extra.length}
          extra={node.extra}
          onOpen={onOpenSource}
        />
      );
    }

    if (node.type === 'link') {
      const domain = normalizeDomain(node.href);
      const favicon = domain
        ? createElement('img', {
            src: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
            alt: '',
            className: 'w-3.5 h-3.5 rounded-sm shrink-0',
            onError: (e) => { e.currentTarget.style.display = 'none'; },
          })
        : null;
      return createElement(
        'a',
        {
          key,
          href: node.href,
          target: '_blank',
          rel: 'noopener noreferrer',
          className:
            'inline-flex items-center gap-1.5 align-middle text-[#6EA8FE] hover:text-[#9CC2FF] underline decoration-[#6EA8FE]/40 hover:decoration-[#9CC2FF] underline-offset-2 transition-colors',
        },
        favicon,
        node.label
      );
    }

    if (node.type === 'rawlink') {
      let displayText = String(node.href || '').replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, ''); if (displayText.length > 60) displayText = displayText.slice(0, 57) + '...';
      const domain = normalizeDomain(node.href);
      const favicon = domain
        ? createElement('img', {
            src: `https://www.google.com/s2/favicons?domain=${domain}&sz=32`,
            alt: '',
            className: 'w-3.5 h-3.5 rounded-sm shrink-0',
            onError: (e) => { e.currentTarget.style.display = 'none'; },
          })
        : null;
      return createElement(
        'a',
        {
          key,
          href: node.href,
          target: '_blank',
          rel: 'noopener noreferrer',
          className:
            'inline-flex items-center gap-1.5 align-middle text-[#6EA8FE] hover:text-[#9CC2FF] underline decoration-[#6EA8FE]/40 hover:decoration-[#9CC2FF] underline-offset-2 transition-colors', title: node.href, 'aria-label': domain || 'link',
        },
        favicon,
        displayText
      );
    }

    return null;
  });
}

function TableMore() {
  return (
    <button
      type="button"
      aria-label="More options"
      title="More options"
      onClick={(e) => { const b = e.currentTarget; const tbl = b.parentElement && b.parentElement.querySelector('table'); if (tbl) openMenu(b, tableItems(tbl, 'Stoic table'), { side: 'right', width: 260 }); }}
      style={{ marginTop: 8, width: 36, height: 36, borderRadius: 999, border: 0, background: 'rgba(128,128,128,0.16)', cursor: 'pointer', color: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
    </button>
  );
}
function renderTable(lines, sources, key, onOpenSource, onOpenEntity) {
  const splitRow = (line) =>
    line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());

  const headerCells = splitRow(lines[0]);
  const dataRows = lines.slice(2).map(splitRow);

  return (
    <div key={key} className="my-3"><div className="overflow-x-auto rounded-xl border border-white/[0.08]">
      <table className="w-full text-[13.5px] border-collapse">
        <thead>
          <tr className="bg-white/[0.04]">
            {headerCells.map((cell, i) => (
              <th
                key={i}
                className="text-left font-semibold text-white px-3.5 py-2.5 border-b border-white/[0.08]"
              >
                {renderInline(cell, sources, onOpenSource, onOpenEntity)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {dataRows.map((row, ri) => (
            <tr key={ri} className={ri % 2 === 1 ? 'bg-white/[0.02]' : ''}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className="px-3.5 py-2.5 text-gray-200 border-b border-white/[0.05] last:border-b-0"
                >
                  {renderInline(cell, sources, onOpenSource, onOpenEntity)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <TableMore />
    </div>
  );
}

function ArtifactBlock({ id, language, code, onOpen }) {
  const title = `${(language || 'text').toUpperCase()} snippet`;

  useEffect(() => {
    saveArtifact({ id, language: language || 'text', code, title });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, code]);

  return (
    <ArtifactCard
      language={language}
      code={code}
      title={title}
      onOpen={() => onOpen?.({ id, language: language || 'text', code, title })}
    />
  );
}

function PoemOrnament() {
  const line = { flex: '0 0 44px', height: 1, background: 'rgba(184,169,138,0.35)' };
  const ico = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.6, strokeLinecap: 'round', strokeLinejoin: 'round' };
  return (
    <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, margin: '14px 0 6px', whiteSpace: 'normal', color: '#B8A98A' }}>
      <span style={line} />
      <svg width="16" height="16" viewBox="0 0 24 24" {...ico} style={{ transform: 'scaleX(-1)' }}><path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z" /><path d="M5 19L14 10" /></svg>
      <svg width="18" height="18" viewBox="0 0 24 24" {...ico}><path d="M2 5.5C5 4.2 8.5 4.5 12 6.5c3.5-2 7-2.3 10-1V19c-3-1.3-6.5-1-10 1-3.5-2-7-2.3-10-1z" /><path d="M12 6.5V20" /></svg>
      <svg width="16" height="16" viewBox="0 0 24 24" {...ico}><path d="M5 19C5 10 11 4 20 4c0 9-6 15-15 15z" /><path d="M5 19L14 10" /></svg>
      <span style={line} />
    </span>
  );
}

function renderBlock(
  block,
  sources,
  key,
  onOpenSource,
  onOpenEntity,
  isStreamingLast = false,
  messageId,
  onOpenArtifact
) {
  const trimmed = block.trim();

  const fenceMatch = trimmed.match(FENCE_RE);
  if (fenceMatch) {
    const lang = (fenceMatch[1] || 'text').toLowerCase();
    const code = fenceMatch[2].replace(/\n$/, '');
    const artifactId = `${messageId || 'msg'}-${key}`;
    return (
      (lang === 'chart' ? <ChartCard key={key} code={code} /> : lang === 'photos' ? <PhotoSections key={key} code={code} /> : lang === 'music' ? <MusicCardGem key={key} data={(() => { try { return JSON.parse(code) } catch (e) { return null } })()} /> : lang === 'guide' ? <GuideCard key={key} code={code} /> : lang === 'plan' ? <PlanCard key={key} code={code} /> : lang === 'lesson' ? <LessonCard key={key} code={code} /> : lang === 'riddles' ? <RiddleCard key={key} code={code} /> : lang === 'films' ? <FilmList key={key} code={code} /> : lang === 'movies' ? <MoviesCard key={key} code={code} /> : lang === 'books' ? <BookCards key={key} code={code} /> : lang === 'calc' ? <CalcCard key={key} code={code} /> : lang === 'mathwork' ? <PaperWork key={key} code={code} /> : lang === 'widget' ? <InteractiveWidget key={key} code={code} /> : lang === 'website' ? <WebPreview key={key} code={code} /> : <GeminiCodeBlock key={key} language={lang} code={code} />)
    );
  }

  const openFence = trimmed.match(/^```(\S*)/);
  /* raw-guard */ if (/^```(photos|chart|music|guide|plan|mathwork|movies|books|films|family|tree|news|molecule|weather|trailer|timeline|compare|recipe|quiz|itinerary|products|jobs|report|diagram|mindmap)/i.test(trimmed)) { return <div key={key} className="animate-pulse" style={{ height: 200, borderRadius: 18, background: 'rgba(128,128,128,0.14)', margin: '14px 0' }} />; }
  if (openFence && isStreamingLast) {
    const codeLines = trimmed.split('\n').slice(1);
    const partialCode = codeLines.join('\n');
    if (openFence[1] === 'chart') { return <div key={key} className="text-[13px] text-gray-500">Drawing your chart...</div>; } if (openFence[1] === 'photos') { return <div key={key} className="text-[13px] text-gray-500">Collecting photos...</div>; } if (openFence[1] === 'mathwork') { return <PaperWork key={key} code={partialCode} live={true} />; } if (openFence[1] === 'plan') { return <div key={key} className="text-[13px] text-gray-500">Building your plan...</div>; } if (openFence[1] === 'lesson') { return <div key={key} className="text-[13px] text-gray-500">Building your lesson...</div>; } if (openFence[1] === 'riddles') { return <div key={key} className="text-[13px] text-gray-500">Thinking up riddles...</div>; } if (openFence[1] === 'films') { return <div key={key} className="text-[13px] text-gray-500">Building the film list...</div>; }  if (openFence[1] === 'movies') { return <div key={key} className="text-[13px] text-gray-500">Picking movies...</div>; } if (openFence[1] === 'calc') { return <div key={key} className="text-[13px] text-gray-500">Building your calculator...</div>; } if (openFence[1] === 'guide') { return <div key={key} className="text-[13px] text-gray-500">Building your guide...</div>; }
    return (
      <GeminiCodeBlock
        key={key}
        language={openFence[1] || 'text'}
        code={partialCode}
        isStreaming={true}
      />
    );
  }
  if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) { return <hr key={key} style={{ border: 0, borderTop: '1px solid rgba(255,255,255,0.16)', margin: '4px 0' }} />; }
  const h3 = trimmed.match(/^###\s+(.*)/);
  if (h3) {
    return (
      <h3 key={key} className="text-[16px] font-semibold text-white mt-5 mb-1.5">
        {renderInline(h3[1], sources, onOpenSource, onOpenEntity)}
      </h3>
    );
  }

  const h2 = trimmed.match(/^##\s+(.*)/);
  if (h2) {
    return (
      <h2 key={key} className="text-[18px] font-semibold text-white mt-6 mb-2">
        {renderInline(h2[1], sources, onOpenSource, onOpenEntity)}
      </h2>
    );
  }

  const lines = block.split('\n').filter((l) => l.trim().length > 0);

  const isTable =
    lines.length >= 3 &&
    lines[0].trim().startsWith('|') &&
    /^\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)+\|?$/.test(lines[1].trim()) &&
    lines.slice(2).every((l) => l.trim().startsWith('|'));
  if (isTable) {
    return renderTable(lines, sources, key, onOpenSource, onOpenEntity);
  }

  /* ol-v1 */ const _isOl = lines.length > 0 && /^\s*\d+[.)]\s+/.test(lines[0]) && lines.every((l) => /^\s*\d+[.)]\s+/.test(l) || /^\s+[-*]\s+/.test(l));
  if (_isOl) {
    const _items = [];
    lines.forEach((l) => { if (/^\s*\d+[.)]\s+/.test(l)) _items.push({ t: l.replace(/^\s*\d+[.)]\s+/, ''), subs: [] }); else if (_items.length) _items[_items.length - 1].subs.push(l.replace(/^\s+[-*]\s+/, '')); });
    const _st = parseInt((lines[0].match(/^\s*(\d+)/) || [1, 1])[1], 10) || 1;
    return (
      <ol key={key} start={_st} className="space-y-2.5" style={{ listStyleType: 'decimal', paddingLeft: 32, margin: '10px 0', lineHeight: 1.7 }}>
        {_items.map((it, i) => (
          <li key={i} style={{ paddingLeft: 4 }}>{renderInline(it.t, sources, onOpenSource, onOpenEntity)}{it.subs.length ? (<ul style={{ listStyleType: 'circle', paddingLeft: 28, margin: '8px 0 0', lineHeight: 1.7 }}>{it.subs.map((s, j) => (<li key={j} style={{ marginTop: 6 }}>{renderInline(s, sources, onOpenSource, onOpenEntity)}</li>))}</ul>) : null}</li>
        ))}
      </ol>
    );
  }
  const isList = lines.length > 0 && lines.every((l) => /^\s*[-*]\s+/.test(l));
  if (isList) {
    return (
      <ul key={key} className="space-y-2.5" style={{ listStyleType: 'circle', paddingLeft: 32, margin: '10px 0', lineHeight: 1.7 }}>
        {lines.map((line, i) => (
          <li key={i}>{renderInline(line.replace(/^\s*[-*]\s+/, ''), sources, onOpenSource, onOpenEntity)}</li>
        ))}
      </ul>
    );
  }

  if (/^from general knowledge, may be outdated\.?$/i.test(trimmed)) return <p key={key} style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 0 }}>{trimmed}</p>;
  const _pl = block.split('\n');
    const _isPoem = _pl.length >= 3 && _pl.every((l) => l.trim().length <= 70 && !/^\s*(\d+[.)]|[-*#>\u2022])\s|\*\*|\\\[|\\\(|\$\$|\[\[|\]\(|https?:|\|/.test(l));
    return <p key={key} style={_isPoem ? { whiteSpace: 'pre-line', textAlign: 'center', fontFamily: "Georgia, 'Times New Roman', serif", fontStyle: 'italic', fontSize: '1.06em', lineHeight: 2, color: '#E8E1CF', marginBottom: '0.4em' } : undefined}>{renderInline(block, sources, onOpenSource, onOpenEntity)}{_isPoem ? <PoemOrnament /> : null}</p>;
}

function gemTopic2(text) {
  try {
    const s = String(text || '').slice(0, 900);
    const out = [];
    const re = /\*\*([^*\n]{2,40})\*\*/g;
    let m;
    while ((m = re.exec(s)) && out.length < 2) {
      if (/:\s*$/.test(m[1])) continue;
      const w = m[1].trim().replace(/[.,]+$/, '');
      if (!w || w.split(/\s+/).length > 5 || /^\d/.test(w) || !/^[A-Z\u201c"]/.test(w)) continue;
      if (!out.some((x) => x.toLowerCase() === w.toLowerCase())) out.push(w);
    }
    return out.join(' and ');
  } catch (e) { return ''; }
}

const FU_FONT = '"Google Sans","Google Sans Text","DM Sans",Inter,system-ui,sans-serif';
const FU_TITLE = { 'font-family': FU_FONT, 'font-size': '20px', 'font-weight': '400', 'line-height': '1.35', 'margin': '0 0 16px', 'letter-spacing': 'normal' };
const FU_CARD = { 'font-family': FU_FONT, 'background': 'rgba(128,128,128,0.30)', 'border': '0', 'border-radius': '24px', 'padding': '20px 22px 16px', 'min-height': '108px', 'font-size': '15.5px', 'font-weight': '400', 'line-height': '1.45', 'letter-spacing': 'normal' };
const fuImp = (el, o) => { if (el) for (const k in o) el.style.setProperty(k, o[k], 'important'); }; // FU_IMP
function FollowUps({ items = [], onClick, topic = '' }) {
  const list = (items || []).map((q) => (typeof q === 'string' ? q : (q && (q.text || q.q || q.question)) || '')).filter(Boolean).slice(0, 4);
  if (!list.length) return null;
  const hi = (e, on) => { e.currentTarget.style.background = on ? 'rgba(128,128,128,0.10)' : 'transparent'; };
  return (
    <div style={{ marginTop: 20, maxWidth: 720 }}>
      <div style={{ height: 1, background: 'rgba(128,128,128,0.22)' }} />
      <div style={{ fontSize: 12.5, letterSpacing: '0.02em', opacity: 0.55, margin: '14px 0 4px 6px' }}>Suggested follow-ups</div>
      {list.map((q, i) => (
        <button key={i} type="button" onClick={() => { if (onClick) onClick(q); }} onMouseEnter={(e) => hi(e, true)} onMouseLeave={(e) => hi(e, false)} style={{ display: 'flex', alignItems: 'flex-start', gap: 14, width: '100%', textAlign: 'left', border: 'none', borderBottom: i < list.length - 1 ? '1px solid rgba(128,128,128,0.18)' : 'none', background: 'transparent', color: 'inherit', fontFamily: 'inherit', fontSize: 16, lineHeight: 1.5, padding: '14px 8px', cursor: 'pointer', borderRadius: 8, transition: 'background .15s ease' }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 3, opacity: 0.75 }}><path d="M5 4v7a3 3 0 0 0 3 3h10M14 10l4 4-4 4" /></svg>
          <span>{q}</span>
        </button>
      ))}
    </div>
  );
}
function AnswerCardBase({
  content = '',
  sources = [],
  jobs = [],
  images = [],
  videos = [],
  clocks = [],
  report = null,
  followUps = [],
  streaming = false,
  steps = [],
  messageId,
  onFollowUpClick,
  onRegenerate,
  onShare,
  onFeedback,
  onOpenSources,
  onOpenImages,
  onOpenSourceDetail,
  onOpenEntity,
  onOpenArtifact,
  stock,
}) {
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const holdCaption = streaming && (!images || images.length === 0) && /^\s*Here (is|are) (the )?images?\b/i.test(content);
  const smoothContent = useSmoothText(content, streaming);
  const blocks = holdCaption ? [] : splitIntoBlocks(tidyAnswer(smoothContent));

  const openSourcesList = () => onOpenSources?.(sources, images);
  const openImagesList = () => onOpenImages?.(sources, images);
  const openSourceDetail = (source) => onOpenSourceDetail?.(source, sources, images);
  const openEntity = (name) => onOpenEntity?.(name, sources, images);

  const openImageFullscreen = (img) => {
    const key = img.url || img.src;
    const idx = images.findIndex((i) => (i.url || i.src) === key);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const hasImages = images && images.length > 0;

  return (
    <div className="max-w-3xl">
      <StoicThinking steps={steps} sources={sources} images={images} streaming={streaming} />

      <i data-sx="1" hidden />
      {stock && <StockCard data={stock} />}
      <ClockCards clocks={clocks} />
      {report && <ReportCard report={report} />}
      <NewsCard items={(videos || []).filter((v) => !(v && v.ytLink))} /><VideoLinks items={(videos || []).filter((v) => v && v.ytLink)} />

      {jobs.length > 0 && <JobLinksCard jobs={jobs} />}

      {/* wide sources bar hidden: the book pill under the answer opens the list */}

      {hasImages && <div style={{ animation: 'saIn .6s ease both', marginBottom: 16 }}><style>{'@keyframes saIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'}</style><ImageGridSwitch images={images} onImageClick={(img) => { const u = (x) => x.url || x.src; window.dispatchEvent(new CustomEvent('stoic-video', { detail: null })); window.dispatchEvent(new CustomEvent('stoic-image', { detail: { images: images.map((x) => ({ src: u(x), thumb: x.thumb || x.thumbnail || '', title: x.title || x.alt || x.description || '', link: x.page || x.sourceUrl || x.link || '' })), index: Math.max(0, images.findIndex((x) => u(x) === u(img))) } })); }} /></div>} {/* moved-below */}
      <div className="answer-smooth space-y-4" style={{ fontFamily: 'Inter, -apple-system, "Segoe UI", system-ui, sans-serif', fontSize: 16, lineHeight: 1.7, color: "#e8e6e1", maxWidth: 720, letterSpacing: "0.003em", textWrap: "pretty", overflowWrap: "break-word", WebkitFontSmoothing: "antialiased" }}>
        {blocks.map((block, i) => {
          const isLast = i === blocks.length - 1;
          const isSettled = !streaming || !isLast;
          return (
            <div
              key={i}
              className={`transition-all duration-300 ease-out ${
                isSettled ? 'opacity-100 translate-y-0' : 'opacity-90'
              }`}
            >
              {renderBlock(
                block,
                sources,
                i,
                openSourceDetail,
                openEntity,
                streaming && isLast,
                messageId,
                onOpenArtifact
              )}
              {streaming && isLast && !/^```/.test(block.trim()) && (
                null
              )}
            </div>
          );
        })}
      </div>

      {!hasImages && !streaming && !/\x60\x60\x60photos/.test(content) && <TopicGallery content={content} />}

      {!streaming && (
        <>
          <div style={{ animation: 'saIn .6s ease .35s both' }}><style>{'@keyframes saIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}'}</style><FollowUps items={followUps} onClick={onFollowUpClick} topic={gemTopic2(content)} /></div>
              <AnswerActions
            answerText={content}
            sourceCount={sources.length} sources={sources}
            onRegenerate={onRegenerate}
            onShare={onShare}
            onFeedback={onFeedback}
            onOpenSources={openSourcesList} msgTime={(Number(messageId) > 1e12 && Number(messageId) < 4e12) ? Number(messageId) : 0}
          />
              {/* ORDER-GEM */}
        </>
      )}

      <ImageLightbox
        images={images}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </div>
  );
}

export default function AnswerCard(props) {
  return (<><AnswerCardBase {...props} /><SiteCards data={props} /></>);
}