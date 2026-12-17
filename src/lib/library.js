export function addToLibrary({ name, kind, source, url }) {
  try {
    const list = JSON.parse(localStorage.getItem('awry_library') || '[]');
    if (url && list.some((i) => i.url === url)) return;
    list.unshift({
      id: String(Date.now()) + Math.random().toString(36).slice(2, 6),
      name: name || 'Untitled',
      kind: kind || '',
      source: source || 'Stoic',
      url: url || '',
      createdAt: Date.now(),
    });
    localStorage.setItem('awry_library', JSON.stringify(list.slice(0, 300)));
    window.dispatchEvent(new Event('awry-library'));
  } catch (e) { console.error(e); }
}