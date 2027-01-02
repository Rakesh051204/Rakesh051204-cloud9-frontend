// big cover cards under the search box, with pictures of the typed topic
const SEARCH = { Watercolor: 'watercolor', Anime: 'anime', '3D clay': 'figurine', Cinematic: '', 'Oil paint': 'painting', Sketch: 'drawing', Ornament: 'ornament' };
const cache = {};
const sheet = document.createElement('style');
sheet.textContent = `
html body .is{top:var(--is-top) !important;overflow-y:auto;max-height:var(--is-max)}
html body .is .is-row{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;overflow:visible}
html body .is .is-card{width:100%;height:var(--is-card);background-size:cover !important;background-position:center !important}
`;
document.head.appendChild(sheet);

function find(query) {
  if (!cache[query]) {
    cache[query] = fetch('https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=400&gsrsearch=' + encodeURIComponent(query + ' filetype:bitmap'))
      .then((r) => r.json())
      .then((d) => Object.values((d.query && d.query.pages) || {}).map((p) => p.imageinfo?.[0]?.thumburl).filter(Boolean))
      .catch(() => { delete cache[query]; return []; });
  }
  return cache[query];
}

function topic() {
  const f = document.querySelector('#search-box [data-rich-input], #search-box textarea, #search-box [contenteditable="true"]');
  const text = f ? String(f.value !== undefined ? f.value : f.innerText || '') : '';
  return text.replace(/\(\d+:\d+\)/g, ' ')
    .replace(/\b(create|generate|make|draw|design|images?|pictures?|photos?|style|of|an?|the|me|please)\b|\/imagine|\/image/gi, ' ')
    .trim().split(/\s+/).slice(0, 3).join(' ');
}

let last = null, since = 0;
setInterval(() => {
  const panel = document.querySelector('.is');
  const box = document.getElementById('search-box');
  document.body.classList.toggle('is-open', !!panel);
  if (!panel || !box) return;
  const r = box.getBoundingClientRect();
  const below = window.innerHeight - r.bottom - 16;
  const down = below >= 200 || below >= r.top - 16;
  const room = down ? below : r.top - 16;
  const rows = room >= 250 ? 2 : 1;
  const card = Math.max(84, Math.min(170, Math.floor((room - 74 - (rows - 1) * 12) / rows)));
  panel.style.setProperty('--is-cols', rows === 2 ? 4 : 8);
  panel.style.setProperty('--is-card', card + 'px');
  panel.style.setProperty('--is-max', room + 'px');
  panel.style.setProperty('--is-top', (down ? r.bottom + 8 : Math.max(8, r.top - panel.offsetHeight - 8)) + 'px');

  const now = topic();
  if (now !== last) { last = now; since = 0; return; }
  since += 1;
  if (since < 2) return;
  panel.querySelectorAll('.is-card:not(.is-add)').forEach(async (el, i) => {
    const want = now || 'landscape';
    if (el.dataset.topic === want) return;
    el.dataset.topic = want;
    let list = await find((want + ' ' + SEARCH[el.textContent.trim()]).trim());
    if (!list.length) list = await find(want);
    if (list.length && el.dataset.topic === want) el.style.backgroundImage = 'url("' + list[i % list.length] + '")';
  });
}, 300);
const fit = document.createElement('style');
fit.textContent = 'html body.is-open .stoic-centered > div{padding-top:3vh !important}html body .is .is-row{grid-template-columns:repeat(var(--is-cols),minmax(0,1fr))}';
document.head.appendChild(fit);