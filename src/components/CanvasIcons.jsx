const P = {
  Docs: <><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4M9.5 12h6M9.5 16h6" /></>,
  Sheet: <><path d="M4 5h16v14H4z" /><path d="M4 10h16M4 15h16M10 5v14" /></>,
  Slides: <><path d="M3 5h18v11H3z" /><path d="M12 16v4M8 20h8" /></>,
  Whiteboard: <><path d="M4 20l4-1 11-11-3-3L5 16z" /><path d="M14 6l3 3" /></>,
  Design: <><path d="M12 3l9 5-9 5-9-5z" /><path d="M3 13l9 5 9-5" /></>,
  Chart: <><path d="M5 20V10M12 20V4M19 20v-7" /></>,
  Kanban: <><path d="M4 4h4v16H4zM10 4h4v10h-4zM16 4h4v6h-4z" /></>,
  Animation: <><circle cx="12" cy="12" r="9" /><path d="M10 8.5l6 3.5-6 3.5z" /></>,
  'Mobile app': <><path d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M11 18h2" /></>,
  'Mind map': <><circle cx="12" cy="12" r="2.4" /><circle cx="5" cy="6" r="1.6" /><circle cx="19" cy="6" r="1.6" /><circle cx="5" cy="18" r="1.6" /><circle cx="19" cy="18" r="1.6" /><path d="M10 10.5L6.3 7M14 10.5L17.7 7M10 13.5L6.3 17M14 13.5L17.7 17" /></>,
  Notes: <><path d="M5 4h14v11l-5 5H5z" /><path d="M14 20v-5h5" /></>,
  Code: <><path d="M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></>,
};

export const KIND_META = {
  Docs: { label: 'Docs', color: '#5b8def' },
  Sheet: { label: 'Sheets', color: '#2fb36d' },
  Slides: { label: 'Slides', color: '#f0713d' },
  Whiteboard: { label: 'Whiteboard', color: '#e0539a' },
  Design: { label: 'Design', color: '#8b6cf0' },
  Chart: { label: 'Chart', color: '#e8b020' },
  Kanban: { label: 'Kanban', color: '#19b5a5' },
  Animation: { label: 'Animation', color: '#f0506e' },
  'Mobile app': { label: 'Mobile app', color: '#3aa0f0' },
  'Mind map': { label: 'Mind map', color: '#b06cf0' },
  Notes: { label: 'Notes', color: '#e6a23c' },
  Code: { label: 'Code', color: '#7c8aa5' },
};
export const KIND_ORDER = ['Docs', 'Sheet', 'Slides', 'Whiteboard', 'Design', 'Chart', 'Kanban', 'Animation', 'Mobile app', 'Mind map', 'Notes', 'Code'];

export function KindIcon({ kind, size = 18 }) {
  const m = KIND_META[kind] || { color: '#9aa0a6' };
  const s = size + 10;
  return (
    <span style={{ width: s, height: s, borderRadius: Math.round(s * 0.3), background: m.color + '2e', color: m.color, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{P[kind]}</svg>
    </span>
  );
}