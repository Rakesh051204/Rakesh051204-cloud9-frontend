import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

// official sites only, so links are never guessed
const SITES = [
  ['Claude', 'claude.ai', "Anthropic's AI assistant for writing, coding, analysis and everyday questions."],
  ['Anthropic', 'anthropic.com', 'AI safety and research company that builds the Claude family of AI models.'],
  ['ChatGPT', 'chatgpt.com', "OpenAI's AI assistant for chat, writing, coding, images and voice."],
  ['OpenAI', 'openai.com', 'AI research and product company behind ChatGPT and the GPT family of models.'],
  ['Gemini', 'gemini.google.com', "Google's AI assistant for questions, writing, planning and images."],
  ['DeepMind', 'deepmind.google', "Google's AI research lab."],
  ['Perplexity', 'perplexity.ai', 'AI search and answer engine.'],
  ['Midjourney', 'midjourney.com', 'AI image generator.'],
  ['NVIDIA', 'nvidia.com', 'Designs the GPUs and computing platforms widely used to train and run AI.'],
  ['Tesla', 'tesla.com', 'Makes electric cars, home and grid batteries, and solar products.'],
  ['SpaceX', 'spacex.com', 'Builds reusable rockets and spacecraft, and runs the Starlink satellite internet.'],
  ['Microsoft', 'microsoft.com', 'Software, cloud and devices.'],
  ['Google', 'google.com', 'Search, cloud and AI products.'],
  ['Apple', 'apple.com', 'Maker of iPhone and Mac.'],
  ['GitHub', 'github.com', 'Code hosting and collaboration.'],
  ['Hugging Face', 'huggingface.co', 'Open AI models and datasets.'],
  ['Kaggle', 'kaggle.com', 'Data science competitions and datasets.'],
  ['LinkedIn', 'linkedin.com', 'Professional network and jobs.'],
  ['YouTube', 'youtube.com', 'Video platform.'],
];

function longest(value, depth = 0) {
  if (typeof value === 'string') return value;
  if (!value || typeof value !== 'object' || depth > 2) return '';
  return Object.entries(value).filter(([k]) => !/source|image|follow|step/i.test(k))
    .map(([, v]) => longest(v, depth + 1)).reduce((a, b) => (b.length > a.length ? b : a), '');
}

export default function SiteCards({ data }) {
  const mark = useRef(null);
  const [slot, setSlot] = useState(null);
  const text = longest(data);
  const found = text.length < 200 ? [] : SITES
    .map((s) => ({ s, at: text.search(new RegExp('\\b' + s[0] + '\\b')) }))
    .filter((m) => m.at >= 0).sort((a, b) => a.at - b.at).slice(0, 3).map((m) => m.s);

  const holder = useRef(null);
  useEffect(() => {
    const answer = mark.current && mark.current.previousElementSibling;
    if (!found.length || !answer) {
      if (holder.current) { holder.current.remove(); holder.current = null; setSlot(null); }
      return;
    }
    const groups = new Map();
    let best = null;
    answer.querySelectorAll('p, ul, ol').forEach((n) => {
      if (holder.current && holder.current.contains(n)) return;
      const g = groups.get(n.parentElement) || { len: 0, last: n };
      g.len += n.textContent.length;
      g.last = n;
      groups.set(n.parentElement, g);
      if (!best || g.len > best.len) best = g;
    });
    if (!best) return;
    if (!holder.current) holder.current = document.createElement('div');
    if (best.last.nextSibling !== holder.current) best.last.after(holder.current);
    if (slot !== holder.current) setSlot(holder.current);
  });
  useEffect(() => () => { if (holder.current) holder.current.remove(); }, []);

  return (
    <>
      <span ref={mark} />
      {slot && createPortal(
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16, margin: '16px 0' }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>Official websites</div>
          {found.map(([name, domain, about]) => <SiteCard key={domain} name={name} domain={domain} about={about} />)}
        </div>,
        slot
      )}
    </>
  );
}

const fitIcon = (px) => (el) => {
  if (!el) return;
  ['width', 'height', 'min-width', 'min-height', 'max-width', 'max-height'].forEach((p) => el.style.setProperty(p, px + 'px', 'important'));
  el.style.setProperty('margin', '0', 'important');
  el.style.setProperty('padding', '0', 'important');
};
function SiteCard({ name, domain, about }) {
  const [hover, setHover] = useState(false);
  const [copied, setCopied] = useState(false);
  const url = 'https://' + domain + '/?utm_source=stoic';
  const icon = 'https://www.google.com/s2/favicons?domain=' + domain + '&sz=128';
  const copy = () => navigator.clipboard.writeText(url).then(() => { setCopied(true); setTimeout(() => setCopied(false), 1500); });
  // cancel the page's dark-colour flip so these colours stay as written
  const unflip = (el) => {
    if (!el) return;
    const found = [];
    for (let n = el.parentElement; n; n = n.parentElement) {
      const f = getComputedStyle(n).filter;
      if (f.includes('invert')) found.push(f);
    }
    el.style.filter = found.length % 2 ? found[0] : 'none';
  };
  const link = { fontSize: 14, color: hover ? '#2563eb' : '#1f1f1f', textDecoration: 'underline dotted', textUnderlineOffset: 4 };
  return (
    <div ref={unflip} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} style={{ position: 'relative', display: 'flex', gap: 16, alignItems: 'center', width: 'fit-content', maxWidth: '100%', color: '#1f1f1f' }}>
      {hover && (
        <span style={{ position: 'absolute', left: 80, bottom: 'calc(100% - 6px)', zIndex: 5, display: 'flex', alignItems: 'center', gap: 8, padding: '6px 10px 6px 14px', borderRadius: 999, background: '#fff', border: '1px solid #e5e5e5', boxShadow: '0 4px 14px rgba(0,0,0,.08)', fontSize: 13 }}>
          <img src={icon} alt="" ref={fitIcon(14)} />
          <span style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', textDecoration: 'underline dotted' }}>{url}</span>
          <button type="button" title="Copy link" onClick={copy} style={{ border: 0, background: 'transparent', color: '#1f1f1f', cursor: 'pointer', fontSize: 13 }}>{copied ? 'Copied' : '\u29C9'}</button>
        </span>
      )}
      <a href={url} target="_blank" rel="noopener noreferrer" style={{ width: 64, height: 64, borderRadius: 12, background: '#f7f6f2', border: '1px solid #ebe9e3', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <img src={icon} alt="" ref={fitIcon(30)} />
      </a>
      <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 3, lineHeight: 1.4, textAlign: 'left' }}>
        <a href={url} target="_blank" rel="noopener noreferrer" style={{ ...link, fontSize: 15, fontWeight: 600, textDecoration: 'underline dotted' }}>{name}</a>
        <span style={{ fontSize: 14, color: '#555' }}>{about}</span>
      </span>
    </div>
  );
}