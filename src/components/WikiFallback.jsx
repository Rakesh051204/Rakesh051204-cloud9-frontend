import { useEffect, useState } from 'react';

export default function WikiFallback({ name }) {
  const [pages, setPages] = useState(null);
  useEffect(() => {
    let on = true;
    setPages(null);
    fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrlimit=5&prop=extracts%7Cpageimages%7Cinfo&exintro=1&explaintext=1&exlimit=5&piprop=thumbnail&pithumbsize=600&pilimit=5&inprop=url&gsrsearch=' + encodeURIComponent(name))
      .then((r) => r.json())
      .then((d) => { if (on) setPages(Object.values((d.query && d.query.pages) || {}).sort((a, b) => a.index - b.index)); })
      .catch(() => { if (on) setPages([]); });
    return () => { on = false; };
  }, [name]);

  if (!pages) return <p className="text-[13.5px] text-gray-400">Looking it up...</p>;
  if (!pages.length) return <p className="text-[13.5px] text-gray-400">No details on {name} yet.</p>;
  const [top, ...rest] = pages;
  const pics = rest.filter((p) => p.thumbnail);
  return (
    <div>
      {top.thumbnail && <img className="keep-color w-full rounded-xl object-contain mb-3" style={{ maxHeight: 240 }} src={top.thumbnail.source} alt={top.title} />}
      <p className="text-[12px] text-gray-500 mb-1">Closest Wikipedia article: {top.title}</p>
      <p className="text-[14px] text-gray-300 leading-relaxed whitespace-pre-line">{String(top.extract || '').slice(0, 900)}</p>
      <a href={top.fullurl} target="_blank" rel="noopener noreferrer" className="inline-block mt-2 text-[13px] text-[#2563eb] hover:underline">Read full article</a>
      {pics.length > 0 && (
        <div className="flex gap-2.5 overflow-x-auto mt-4 pb-1">
          {pics.map((p) => (
            <a key={p.pageid} href={p.fullurl} target="_blank" rel="noopener noreferrer" className="flex-shrink-0 w-28">
              <img className="keep-color w-28 h-24 rounded-xl object-cover" src={p.thumbnail.source} alt={p.title} />
              <span className="block text-[12px] text-gray-400 mt-1 truncate">{p.title}</span>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}