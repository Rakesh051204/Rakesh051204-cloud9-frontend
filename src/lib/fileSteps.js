const PANEL_TYPES = ['video', 'pdf'];
const LABEL = { video: 'video', image: 'image', pdf: 'PDF', docx: 'document', zip: 'archive', audio: 'audio', text: 'text file' };

export function buildFileSteps(metas) { /* nofile-style */ if (true) return [];
  const list = (Array.isArray(metas) ? metas : []).filter((a) => PANEL_TYPES.includes(a.type));
  const out = [];
  list.forEach((a, n) => {
    const real = Array.isArray(a.steps) ? a.steps : [];
    if (real.length) {
      real.forEach((s, i) => out.push({ ...s, id: 'f' + n + '-' + (s.id || i) }));
      return;
    }
    const kind = LABEL[a.type] || 'file';
    const src = a.previewUrl || a.url || a.blobUrl || '';
    out.push({
      id: 'f' + n,
      title: 'Reading your ' + kind + (a.name ? ' (' + a.name + ')' : ''),
      status: 'done',
      ms: 0,
      images: a.type === 'image' && src ? [{ url: src, label: a.name || 'image' }] : [],
    });
  });
  return out;
}

export function fileStepsSeconds(metas) {
  const list = Array.isArray(metas) ? metas : [];
  const ms = list.flatMap((a) => (Array.isArray(a.steps) ? a.steps : [])).reduce((n, s) => n + (s.ms || 0), 0);
  return Math.max(1, Math.round(ms / 1000));
}

function toLink(src) {
  if (!src) return null;
  const url = src.url || src.link || '';
  if (!url) return null;
  let domain = '';
  try { domain = new URL(url).hostname.replace(/^www\./, ''); } catch (e) { domain = ''; }
  return { url, title: src.title || domain || url, domain };
}

export function buildSearchSteps(raw, sources) {
  const list = Array.isArray(raw) ? raw : [];
  const globalLinks = (Array.isArray(sources) ? sources : []).map(toLink).filter(Boolean);
  const out = [];
  list.forEach((s, i) => {
    const o = typeof s === 'string' ? { title: s } : (s || {});
    let title = String(o.title || o.text || o.label || '').trim();
    let query = o.query ? String(o.query) : '';
    let links = Array.isArray(o.sources) ? o.sources.map(toLink).filter(Boolean) : [];
    if (/^searching/i.test(title)) {
      if (!query) query = title.replace(/^searching( the web)?( for)?:?\s*/i, '');
      title = 'Searching the web';
      if (!links.length) links = globalLinks;
    }
    if (!title && !query && !links.length) return;
    out.push({ id: 's' + i, title: title || 'Working', query, links, status: 'done', ms: 0, pill: o.pill, cmd: o.cmd });
  });
  return out;
}