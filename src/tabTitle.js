const rings = [[236,236,176],[265,236,139],[292,235,105],[309,236,76],[326,236,49],[337,236,29],[343,236,13]]
  .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? '#fff' : '#000'}"/>`).join('');
const icon = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="44 44 384 384"><circle cx="236" cy="236" r="192" fill="#fff"/>${rings}</svg>`)}`;
document.querySelectorAll('link[rel*="icon"]').forEach((l) => l.remove());
document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon', type: 'image/svg+xml', href: icon }));

const chatName = () => {
  const side = document.querySelector('#root aside');
  const edge = side ? Math.max(0, side.getBoundingClientRect().right) : 0;
  for (const el of document.querySelectorAll('#root :is(button, span, div, h1, h2, h3, p)')) {
    if (el.childElementCount || el.closest('aside, .mb-bar, .stoic-rich')) continue;
    const text = el.textContent.trim();
    if (text.length < 2) continue;
    const r = el.getBoundingClientRect();
    if (r.width && r.top >= 0 && r.top < 70 && r.left >= edge && r.left < edge + 90 && parseInt(getComputedStyle(el).fontWeight, 10) >= 500) return text;
  }
  return '';
};
const firstQuestion = () => {
  for (const el of document.querySelectorAll('#root div, #root p')) {
    const text = (el.innerText || '').trim();
    if (!text || text.length > 2000 || !el.parentElement) continue;
    if (el.closest('aside, button, a, form, style, script, .stoic-rich, .mb-bar, [class*=umd]') || el.querySelector('button, a, input, textarea, style, script, h1, h2, h3, table, pre, ul, ol')) continue;
    const s = getComputedStyle(el);
    if (parseFloat(s.borderTopLeftRadius) < 12 || s.backgroundColor === 'rgba(0, 0, 0, 0)' || s.backgroundColor === 'transparent') continue;
    const r = el.getBoundingClientRect(), p = el.parentElement.getBoundingClientRect();
    if (r.width && r.left - p.left > 40 && p.right - r.right < 40) return text;
  }
  return '';
};
setInterval(() => {
  const name = (chatName() || firstQuestion()).replace(/\s+/g, ' ');
  const title = name ? (name.length > 60 ? name.slice(0, 60) + '…' : name) : 'Stoic';
  if (document.title !== title) document.title = title;
}, 700);