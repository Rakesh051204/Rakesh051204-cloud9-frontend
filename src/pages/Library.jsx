import { useState, useEffect } from 'react';
import { Search, Trash2, FolderOpen, X, ExternalLink, FileText, FileSpreadsheet, Presentation, Image as ImageIcon, Video, Music, File as FileIcon } from 'lucide-react';

const TABS = [
  ['all', 'All'], ['text', 'Text & PDF'], ['slides', 'Slides'], ['sheet', 'Spreadsheets'],
  ['image', 'Images'], ['video', 'Videos'], ['audio', 'Audio'], ['other', 'Others'],
];

const KIND_STYLE = {
  pdf:    { tab: 'text',  icon: FileText,        color: 'bg-red-500/15 text-red-400' },
  doc:    { tab: 'text',  icon: FileText,        color: 'bg-blue-500/15 text-blue-400' },
  sheet:  { tab: 'sheet', icon: FileSpreadsheet, color: 'bg-green-500/15 text-green-400' },
  slides: { tab: 'slides',icon: Presentation,    color: 'bg-orange-500/15 text-orange-400' },
  image:  { tab: 'image', icon: ImageIcon,       color: 'bg-purple-500/15 text-purple-400' },
  video:  { tab: 'video', icon: Video,           color: 'bg-pink-500/15 text-pink-400' },
  audio:  { tab: 'audio', icon: Music,           color: 'bg-cyan-500/15 text-cyan-400' },
  other:  { tab: 'other', icon: FileIcon,        color: 'bg-gray-500/15 text-gray-400' },
};

const kindFromName = (n = '') => {
  const e = n.split('.').pop().toLowerCase();
  if (e === 'pdf') return 'pdf';
  if (['doc', 'docx', 'txt', 'md', 'rtf', 'tex'].includes(e)) return 'doc';
  if (['csv', 'xls', 'xlsx', 'tsv'].includes(e)) return 'sheet';
  if (['ppt', 'pptx'].includes(e)) return 'slides';
  if (['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(e)) return 'image';
  if (['mp4', 'mov', 'webm', 'mkv'].includes(e)) return 'video';
  if (['mp3', 'wav', 'm4a', 'ogg'].includes(e)) return 'audio';
  return 'other';
};

// accepts old Awry items and new addToLibrary items
const normalize = (i) => {
  if (i.kind) return { ...i, kind: KIND_STYLE[i.kind] ? i.kind : kindFromName(i.name) };
  if (i.type) {
    const label = i.type === 'ad' ? 'Ad' : i.type === 'app' ? 'App UI' : 'Image';
    return { ...i, kind: 'image', name: (i.type === 'ad' && i.headline) ? i.headline : i.prompt, source: `${label} made by Awry` };
  }
  return { ...i, kind: kindFromName(i.name) };
};

const load = () => {
  try { return JSON.parse(localStorage.getItem('awry_library') || '[]').map(normalize); } catch { return []; }
};

const dayLabel = (ts) => {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
};

export default function Library() {
  const [items, setItems] = useState(load());
  const [tab, setTab] = useState('all');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(null);

  useEffect(() => {
    const refresh = () => setItems(load());
    window.addEventListener('awry-library', refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener('awry-library', refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  const remove = (id) => {
    try {
      const raw = JSON.parse(localStorage.getItem('awry_library') || '[]').filter((i) => i.id !== id);
      localStorage.setItem('awry_library', JSON.stringify(raw));
    } catch (e) { console.error(e); }
    setItems(load());
    setOpen(null);
  };

  const shown = items.filter((i) =>
    (tab === 'all' || KIND_STYLE[i.kind].tab === tab) &&
    (!q.trim() || ((i.name || '') + ' ' + (i.source || '')).toLowerCase().includes(q.toLowerCase()))
  );

  const groups = [];
  shown.forEach((i) => {
    const label = dayLabel(i.createdAt);
    let g = groups.find((x) => x.label === label);
    if (!g) { g = { label, list: [] }; groups.push(g); }
    g.list.push(i);
  });

  const click = (i) => {
    if (i.kind === 'image') setOpen(i);
    else if (i.url) window.open(i.url, '_blank');
  };

  return (
    <div className="mx-auto w-full max-w-4xl px-4 sm:px-6 py-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-lg font-semibold text-primary">Library</h1>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map(([id, label]) => (
            <button key={id} onClick={() => setTab(id)}
              className={`px-3 py-1 rounded-md text-xs whitespace-nowrap ${tab === id ? 'bg-surface text-primary font-medium border border-border' : 'text-secondary hover:text-primary'}`}>
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-36 sm:w-52 flex-shrink-0">
          <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-secondary" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files"
            className="w-full bg-transparent border border-border rounded-md pl-8 pr-2 py-1 text-xs text-primary placeholder-secondary/70 outline-none focus:border-secondary" />
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="mt-24 text-center text-secondary">
          <FolderOpen size={40} className="mx-auto mb-3 opacity-40" />
          <p className="text-sm">No files yet.</p>
          <p className="text-xs mt-1 opacity-70">Files Stoic and Awry create will show up here.</p>
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.label} className="mt-5">
            <h2 className="text-xs text-secondary mb-1 px-2">{g.label} <span className="opacity-60">({g.list.length})</span></h2>
            {g.list.map((i) => {
              const st = KIND_STYLE[i.kind];
              const I = st.icon;
              return (
                <div key={i.id} onClick={() => click(i)}
                  className="group flex items-center gap-3 px-2 py-2 rounded-lg hover:bg-surface cursor-pointer">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${st.color}`}>
                    <I size={17} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-primary truncate">{i.name}</p>
                    <p className="text-xs text-secondary truncate">{i.source}</p>
                  </div>
                  <span className="text-xs text-secondary flex-shrink-0">
                    {new Date(i.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  <button onClick={(e) => { e.stopPropagation(); remove(i.id); }}
                    className="p-1.5 rounded-lg text-secondary opacity-0 group-hover:opacity-100 hover:text-red-500 hover:bg-red-500/10">
                    <Trash2 size={14} />
                  </button>
                </div>
              );
            })}
          </div>
        ))
      )}

      {open && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4" onClick={() => setOpen(null)}>
          <div className="relative max-w-xl w-full bg-surface border border-border rounded-2xl p-4" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setOpen(null)} className="absolute top-3 right-3 text-secondary hover:text-primary"><X size={22} /></button>
            <img src={open.url} alt={open.name} className="mx-auto max-h-[70vh] rounded-xl" />
            <p className="mt-3 text-sm text-primary">{open.name}</p>
            <a href={open.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 mt-2 text-xs text-[#0866FF] hover:underline">
              <ExternalLink size={13} /> Open full size
            </a>
          </div>
        </div>
      )}
    </div>
  );
}