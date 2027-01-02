import { useState } from 'react';
import VideoCards from './VideoCards';

function ago(d) {
  const t = Date.parse(d);
  if (!t) return '';
  const m = Math.max(1, Math.round((Date.now() - t) / 60000));
  if (m < 60) return m + 'm ago';
  const h = Math.round(m / 60);
  if (h < 24) return h + 'h ago';
  return Math.round(h / 24) + 'd ago';
}

function Thumb({ src, className }) {
  const [bad, setBad] = useState(false);
  if (!src || bad) return <div className={className + ' bg-[#1f1f1d]'} />;
  return <img src={src} alt="" referrerPolicy="no-referrer" loading="lazy" onError={() => setBad(true)} className={className + ' object-cover'} />;
}

function Meta({ a }) {
  const t = ago(a.published);
  return <div className="text-xs text-gray-400 mt-1">{a.source}{t ? ' \u2022 ' + t : ''}</div>;
}

export default function NewsCard({ items = [] }) {
  const list = Array.isArray(items) ? items : [];
  const articles = list.filter((x) => x && x.kind === 'article');
  const photos = list.filter((x) => x && x.kind === 'photo');
  const videos = list.filter((x) => x && x.kind !== 'article' && x.kind !== 'photo');

  if (!articles.length && !photos.length) return <VideoCards videos={videos} />;

  const leadIdx = Math.max(0, articles.findIndex((a) => a.thumbnail));
  const lead = articles[leadIdx];
  const rest = articles.filter((_, i) => i !== leadIdx);

  return (
    <div className="my-3">
      {lead ? (
        <>
          <div className="text-sm font-medium text-gray-200 mb-2">Top stories</div>
          <a href={lead.url} target="_blank" rel="noopener noreferrer" className="relative block rounded-2xl overflow-hidden border border-[#2a2a2a] hover:border-[#7C83DB] transition-colors">
            <Thumb src={lead.thumbnail} className="w-full h-56 sm:h-72" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-4">
              <div className="text-white text-lg font-semibold leading-snug">{lead.title}</div>
              <Meta a={lead} />
            </div>
          </a>
        </>
      ) : null}

      {rest.length ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-3">
          {rest.map((a, i) => (
            <a key={a.url || i} href={a.url} target="_blank" rel="noopener noreferrer" className="flex gap-3 p-2 rounded-xl bg-[#141413] border border-[#2a2a2a] hover:border-[#7C83DB] transition-colors">
              <Thumb src={a.thumbnail} className="w-24 h-20 shrink-0 rounded-lg" />
              <div className="min-w-0">
                <div className="text-sm text-gray-100 font-medium leading-snug line-clamp-3">{a.title}</div>
                <Meta a={a} />
              </div>
            </a>
          ))}
        </div>
      ) : null}

      {photos.length ? (
        <>
          <div className="text-sm font-medium text-gray-200 mt-4 mb-2">Photos</div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {photos.map((p, i) => (
              <a key={p.url || i} href={p.url} target="_blank" rel="noopener noreferrer" className="shrink-0 w-48">
                <Thumb src={p.thumbnail} className="w-48 h-32 rounded-xl" />
                <div className="text-xs text-gray-400 mt-1 truncate">{p.source || p.title}</div>
              </a>
            ))}
          </div>
        </>
      ) : null}

      <VideoCards videos={videos} />
    </div>
  );
}