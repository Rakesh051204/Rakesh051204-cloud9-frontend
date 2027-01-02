import FilmPlayer from './FilmPlayer.jsx'
import FilmList from './FilmList'
import AttachmentList from './AttachmentList';
import { useState } from 'react';
import ImageGrid from './ImageGrid';
import { Copy, RotateCcw, Pencil, Check, FileText, X } from 'lucide-react';
import AnswerCard from './AnswerCard';
import ThinkingPanel from './ThinkingPanel';
import EmailComposeCard from './EmailComposeCard';
import GameCard from './GameCard';
import FileCard from './FileCard';
import BuildMessage from './BuildMessage';
import DnaCard from './DnaCard';
import AnswerFace from './AnswerFace.jsx';

function normalizeImages(images = []) {
  return images.map((img) => ({
    src: img.src || img.url || '',
    url: img.url || img.src || '',
    creating: !!img.creating, thumb: img.thumb || img.thumbnail || "", title: img.title || "", source: img.source || img.sourceTitle || img.domain || "", domain: img.domain || "", group: img.group || "",
    alt: img.alt || img.description || '',
    sourceUrl: img.sourceUrl || img.source_url || img.pageUrl || '',
    sourceTitle: img.sourceTitle || img.source || img.domain || '',
    favicon: img.favicon || '',
  }));
}

export default function MessageBubble({
  message,
  isUser,
  isStreaming,
  query,
  onSendQuery,
  onRegenerate,
  onFeedback,
  onOpenPanel,
  onOpenSources,
  onOpenImages,
  onOpenSourceDetail,
  onOpenEntity,
  onOpenArtifact,
}) {
  const [copied, setCopied] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(message.content || '');

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content || '')
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => alert('Failed to copy.'));
  };

  const handleEditOpen = () => {
    setEditValue(message.content || '');
    setIsEditing(true);
  };

  const handleEditCancel = () => setIsEditing(false);

  const handleEditSave = () => {
    const trimmed = editValue.trim();
    if (!trimmed) return;
    setIsEditing(false);
    onSendQuery?.(trimmed, {
      edit: true,
      messageId: message.id || message._id,
    });
  };

  const handleEditKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleEditSave();
    } else if (e.key === 'Escape') {
      handleEditCancel();
    }
  };

  const userBubbleClass = 'max-w-[85%] px-5 py-4 bg-[#1a1a1a] border border-[#2a2a2a] rounded-2xl rounded-tr-sm';

  if (!isUser) {
    const hasContent = !!message.content;
    const hasBuild = !!(message.build && message.build.steps && message.build.steps.length);
    if (!hasContent && hasBuild) {
      return (
        <div className="w-full" style={{ overflow: 'visible' }}>
          <div style={{ maxHeight: 'none', overflow: 'visible', width: '100%' }}>
            <BuildMessage key="build-panel" build={message.build} done={!isStreaming} />
          </div>
        </div>
      );
    }
    if (isStreaming && !hasContent) {
      return null;
    }
    if (!hasContent) return null;

    const normalizedImages = normalizeImages(message.images ?? []);
    const takeBlock = (txt, lang) => {
      const mt = txt.match(new RegExp('```' + lang + '\\s*([\\s\\S]*?)```'));
      if (!mt) return [txt, null];
      let d = null;
      try { d = JSON.parse(mt[1]); } catch (e) {}
      return [txt.replace(mt[0], '').trim(), d];
    };
    let shownContent = message.content || '';
    let emailData = message.email || null;
    let dnaData = null;
    let filmsData = null;
    const r1 = takeBlock(shownContent, 'email');
    shownContent = r1[0];
    if (r1[1]) emailData = r1[1];
    const r2 = takeBlock(shownContent, 'dna');
    shownContent = r2[0];
    if (r2[1]) dnaData = r2[1];
    const r3 = [shownContent, null];
    shownContent = r3[0];
    if (r3[1]) filmsData = r3[1];

    return (
      <div className="w-full" style={{ overflow: 'visible' }}>
        <div style={{ maxHeight: 'none', overflow: 'visible', width: '100%' }}>
                  {message.build && <BuildMessage key="build-panel" build={message.build} done={!isStreaming} />}
          <></>
          <AnswerCard
            content={message.build ? (shownContent || '').replace(/```website\s*\n[\s\S]*?(\n```|$)/g, '') : shownContent}
            sources={message.sources ?? []}
            jobs={message.jobs ?? []}
            followUps={message.followUps ?? []}
            images={normalizedImages}
            videos={message.videos ?? []}
            clocks={message.clocks ?? []}
            stock={message.stock ?? null}
            report={message.report ?? null}
            timestamp={message.timestamp}
            steps={Object.assign([...(message.steps ?? [])], { fileSteps: message.fileSteps, fileSeconds: message.fileSeconds })}
            streaming={isStreaming}
            messageId={message.id}
            onFollowUpClick={(text) => onSendQuery?.(text)}
            onRegenerate={() => onRegenerate?.(message.id)}
            onFeedback={onFeedback}
            onOpenSources={onOpenSources}
            onOpenImages={onOpenImages}
            onOpenSourceDetail={onOpenSourceDetail}
            onOpenEntity={onOpenEntity}
            onOpenArtifact={onOpenArtifact}
          />
          {emailData && <EmailComposeCard key="email-card" to={emailData.to} subject={emailData.subject} body={emailData.body} />}
          
          {message.game && (message.game.file ? <FileCard key="file-card" game={message.game} /> : <GameCard key="game-card" game={message.game} />)}
          <FilmPlayer film={message.film} storyboard={message.storyboard} streaming={!!isStreaming} />
          {filmsData && <FilmList data={filmsData} />}
          {dnaData && <DnaCard items={dnaData} />}
        </div>
      </div>
    );
  }

  const formattedTime = message.timestamp
    ? new Date(message.timestamp).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';

  return (
    <div className="group flex justify-end w-full">
      <div className="flex flex-col items-end gap-1 max-w-[85%]">
        <AttachmentList attachments={message.attachments} />

        {isEditing ? (
          <div className="w-full min-w-[280px] px-4 py-3 bg-[#1a1a1a] border border-[#7C83DB] rounded-2xl rounded-tr-sm">
            <textarea
              autoFocus
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              onKeyDown={handleEditKeyDown}
              rows={Math.min(8, Math.max(2, editValue.split('\n').length))}
              className="w-full bg-transparent text-sm text-white resize-none outline-none placeholder:text-gray-500"
            />
            <div className="flex items-center justify-end gap-2 mt-2">
              <button
                onClick={handleEditCancel}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs text-gray-400 hover:text-white hover:bg-white/[0.06] transition-colors"
              >
                <X size={13} />
                Cancel
              </button>
              <button
                onClick={handleEditSave}
                disabled={!editValue.trim()}
                className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs bg-white text-black font-medium hover:bg-gray-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Check size={13} />
                Save
              </button>
            </div>
          </div>
        ) : (
          message.content && (
            <div className={userBubbleClass} data-gem-pill="1" style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 26, padding: '16px 24px', border: 'none', boxShadow: 'none' }}>
              <div className="text-[16px] text-white whitespace-pre-wrap break-words" style={{ fontFamily: 'var(--stoic-answer-font)', lineHeight: 1.5 }}>
                {__stoicUserMd(message.content)}
              </div>
            </div>
          )
        )}

        <div className="flex items-center gap-3 px-2">
          {formattedTime && !isEditing && (
            <span className="text-[11px] text-gray-500">{formattedTime}</span>
          )}
          {!isEditing && (
            <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <button
                onClick={() => onRegenerate?.(message.id)}
                title="Retry"
                className="text-gray-500 hover:text-gray-300 p-1"
              >
                <RotateCcw size={14} />
              </button>
              <button
                onClick={handleEditOpen}
                title="Edit"
                className="text-gray-500 hover:text-gray-300 p-1"
              >
                <Pencil size={14} />
              </button>
              <button
                onClick={handleCopy}
                title={copied ? 'Copied!' : 'Copy'}
                className="text-gray-500 hover:text-gray-300 p-1"
              >
                {copied ? <Check size={14} className="text-green-500" /> : <Copy size={14} />}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* RICH-BUBBLE */
function __stoicUserMd(text) {
  const c = 'stoic-umd';
  const css = ['h1{font-size:1.5em;font-weight:700;line-height:1.25;margin:.2em 0}', 'h2{font-size:1.28em;font-weight:700;margin:.2em 0}', 'h3{font-size:1.1em;font-weight:700;margin:.2em 0}', 'ul{list-style:disc;padding-left:1.5em;margin:.2em 0}', 'ol{list-style:decimal;padding-left:1.5em;margin:.2em 0}', 'code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:rgba(255,255,255,.14);padding:1px 5px;border-radius:5px}', 'pre{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:.9em;background:rgba(255,255,255,.1);padding:8px 10px;border-radius:10px;margin:.3em 0;white-space:pre-wrap}', 'blockquote{border-left:3px solid #7C83DB;padding-left:10px;margin:.2em 0;opacity:.9}', 'a{color:#8ab4ff;text-decoration:underline}', 'b,strong{font-weight:700}'].map((r) => '.' + c + ' ' + r).join('');
  try {
    const rich = typeof window !== 'undefined' && window.__stoicRich && window.__stoicRich[text];
    if (rich) return (<><style>{css}</style><div className={c} dangerouslySetInnerHTML={{ __html: rich }} /></>);
  } catch (e) {}
  const inl = (s) => String(s).split(/(\*\*[^*]+\*\*|~~[^~]+~~|`[^`]+`|\*[^*\s][^*]*\*|\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g).map((p, i) => {
    if (/^\*\*[^*]+\*\*$/.test(p)) return <b key={i}>{p.slice(2, -2)}</b>;
    if (/^~~[^~]+~~$/.test(p)) return <s key={i}>{p.slice(2, -2)}</s>;
    if (/^`[^`]+`$/.test(p)) return <code key={i}>{p.slice(1, -1)}</code>;
    if (/^\*[^*\s][^*]*\*$/.test(p)) return <i key={i}>{p.slice(1, -1)}</i>;
    const lk = p.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (lk) return <a key={i} href={lk[2]} target="_blank" rel="noreferrer">{lk[1]}</a>;
    return p;
  });
  const lines = String(text == null ? '' : text).split('\n');
  const out = []; let i = 0; let k = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (/^```/.test(ln)) { const buf = []; i++; while (i < lines.length && !/^```/.test(lines[i])) { buf.push(lines[i]); i++; } i++; out.push(<pre key={k++}>{buf.join('\n')}</pre>); continue; }
    const h = ln.match(/^(#{1,3}) (.*)$/);
    if (h) { out.push(h[1].length === 1 ? <h1 key={k++}>{inl(h[2])}</h1> : h[1].length === 2 ? <h2 key={k++}>{inl(h[2])}</h2> : <h3 key={k++}>{inl(h[2])}</h3>); i++; continue; }
    if (/^- /.test(ln)) { const it = []; while (i < lines.length && /^- /.test(lines[i])) { it.push(lines[i].slice(2)); i++; } out.push(<ul key={k++}>{it.map((x, j) => <li key={j}>{inl(x)}</li>)}</ul>); continue; }
    if (/^\d+\. /.test(ln)) { const it = []; while (i < lines.length && /^\d+\. /.test(lines[i])) { it.push(lines[i].replace(/^\d+\. /, '')); i++; } out.push(<ol key={k++}>{it.map((x, j) => <li key={j}>{inl(x)}</li>)}</ol>); continue; }
    if (/^> /.test(ln)) { const it = []; while (i < lines.length && /^> /.test(lines[i])) { it.push(lines[i].slice(2)); i++; } out.push(<blockquote key={k++}>{it.map((x, j) => <div key={j}>{inl(x)}</div>)}</blockquote>); continue; }
    out.push(<div key={k++} style={ln ? undefined : { minHeight: '1.4em' }}>{inl(ln)}</div>); i++;
  }
  return (<><style>{css}</style><div className={c}>{out}</div></>);
}
/* GEM-PILL */
