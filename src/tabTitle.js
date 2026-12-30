const rings = [[236,236,176],[265,236,139],[292,235,105],[309,236,76],[326,236,49],[337,236,29],[343,236,13]]
  .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#fff' : '#000'}"/>`).join('');
const icon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="44 44 384 384"><circle cx="236" cy="236" r="192" fill="#fff"/>${rings}</svg>`)}`;
document.querySelectorAll('link[rel*="icon"]').forEach((l) => l.remove());
document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon', type: 'image/svg+xml', href: icon }));

const chatName = () => {
  for (const b of document.querySelectorAll('#root button')) {
    if (b.closest('aside') || !b.querySelector('svg[class*="chevron-down"]')) continue;
    const r = b.getBoundingClientRect();
    const text = b.textContent.trim();
    if (r.width && r.top >= 0 && r.top < 110 && text.length > 1) return text;
  }
  return '';
};
setInterval(() => {
  const title = chatName() || 'Stoic';
  if (document.title !== title) document.title = title;
}, 700);