let panel = null, box = null, input = null, rows = [], active = -1, timer = 0, seq = 0;

const read = (el) => (el.value !== undefined ? el.value : el.innerText || '').trim();

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  return n;
}

function close() {
  clearTimeout(timer);
  seq += 1;
  active = -1;
  if (panel) panel.remove();
  panel = null;
}

function put(field, text) {
  field.focus();
  if (field.select) field.select();
  else window.getSelection().selectAllChildren(field);
  document.execCommand('insertText', false, text);
}

function send(text) {
  const field = input;
  close();
  put(field, text);
  close();
  setTimeout(() => {
    field.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    close();
  }, 80);
}

const sheet = document.createElement('style');
sheet.textContent = `
html body .stoic-centered > div{padding-top:15vh}
html body #search-box#search-box:focus-within{border-color:#6366f1 !important;box-shadow:0 0 0 3px rgba(99,102,241,.18),0 12px 34px rgba(99,102,241,.16) !important}
.sg{position:fixed;z-index:9999;display:flex;flex-direction:column;gap:2px;overflow:hidden;font-size:14.5px}
.sg-row{display:flex;align-items:center;gap:12px;height:42px;flex:0 0 42px;padding:0 16px 0 22px;border-radius:14px;cursor:pointer;animation:sgin .22s ease both}
.sg-row.on{background:rgba(128,128,128,.12)}
.sg-mark{width:14px;font-size:11px;color:#6366f1;visibility:hidden}
.sg-row.on .sg-mark{visibility:visible}
.sg-text{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sg-text i{font-style:normal;opacity:.45}
[data-peek-dock]{position:fixed !important;left:var(--pk-left) !important;top:var(--pk-top) !important;bottom:var(--pk-bottom) !important;right:auto !important;width:var(--pk-width) !important;max-width:none !important;max-height:var(--pk-max) !important;overflow:hidden !important;box-sizing:border-box !important;transform:none !important;border-radius:18px !important;border-left:4px solid #6366f1 !important;animation:sgin .2s ease both}
@keyframes sgin{from{opacity:0;translate:0 -6px}to{opacity:1;translate:0 0}}
`;
document.head.appendChild(sheet);

// live typing placeholder on the new chat screen
const HINTS = ['Ask anything, create images, or build an app...', 'Latest AI news today...', 'Compare Berlin and Lisbon tech jobs...', 'Build a portfolio website...'];
const hint = document.createElement('style');
document.head.appendChild(hint);
let h = 0, c = 0, wait = 0;
setInterval(() => {
  if (!document.querySelector('.stoic-centered #search-box [data-empty]')) return;
  if (c >= HINTS[h].length) {
    wait += 1;
    if (wait < 30) return;
    wait = 0; c = 0; h = (h + 1) % HINTS.length;
  }
  c += 1;
  hint.textContent = '.stoic-centered #search-box [data-empty]::before{content:' + JSON.stringify(HINTS[h].slice(0, c)) + ' !important}';
}, 70);

// phrases that fit what was typed
function phrases(text, pages) {
  const top = pages[0];
  const out = [];
  if (top) {
    const about = (top.description || '').toLowerCase();
    let ends = [' latest news', ' key facts', ' explained simply'];
    if (/born|actor|actress|singer|player|politician|entrepreneur|businessman|researcher/.test(about)) ends = [' biography', ' latest news', ' net worth'];
    else if (/company|organization|corporation|startup/.test(about)) ends = [' latest news', ' products', ' CEO and founders'];
    else if (/country|city|state|town|island/.test(about)) ends = [' best places to visit', ' latest news', ' key facts'];
    ends.forEach((e) => out.push(top.title + e));
  } else {
    [' latest news', ' explained simply', ' examples'].forEach((e) => out.push(text + e));
  }
  pages.slice(1).forEach((p) => out.push(p.title));
  return out;
}

function light() {
  panel.querySelectorAll('.sg-row').forEach((row, i) => row.classList.toggle('on', i === active));
}

function draw(text) {
  if (!box || !box.isConnected || !rows.length) return close();
  const r = box.getBoundingClientRect();
  const below = window.innerHeight - r.bottom - 12;
  if (below < 140) return close();
  if (!panel) {
    panel = el('div', 'sg');
    panel.onmousedown = (e) => e.preventDefault();
    document.body.appendChild(panel);
  }
  Object.assign(panel.style, { left: r.left + 'px', top: r.bottom + 8 + 'px', width: r.width + 'px', color: getComputedStyle(box).color });
  panel.textContent = '';
  rows.slice(0, Math.min(5, Math.floor(below / 44))).forEach((phrase, i) => {
    const row = el('div', 'sg-row');
    row.style.animationDelay = i * 35 + 'ms';
    const label = el('span', 'sg-text');
    const typed = text.toLowerCase().replace(/\s/g, '');
    let n = 0, match = 0;
    while (match < phrase.length && n < typed.length) {
      if (phrase[match] !== ' ') {
        if (phrase[match].toLowerCase() !== typed[n]) break;
        n += 1;
      }
      match += 1;
    }
    if (n < typed.length) match = 0;
    label.append(el('i', '', phrase.slice(0, match)), phrase.slice(match));
    row.append(el('span', 'sg-mark', '\u25B6'), label);
    row.onmouseenter = () => { active = i; light(); };
    row.onclick = () => send(phrase);
    panel.appendChild(row);
  });
}

// keep the chat preview card off the search box
let card = null;
function dock() {
  const host = document.getElementById('search-box');
  if (!host) return;
  const r = host.getBoundingClientRect();
  if (!card || !card.isConnected) {
    card = [...document.body.querySelectorAll('div')].find((n) => {
      if (n === panel || host.contains(n) || n.contains(host)) return false;
      if (getComputedStyle(n).position !== 'fixed') return false;
      const c = n.getBoundingClientRect();
      return c.width >= 180 && c.width <= 440 && c.height >= 50 && c.height <= 340 && c.left > 80 && c.left < r.left && c.right > r.left;
    }) || null;
    if (card) card.setAttribute('data-peek-dock', '');
  }
  if (!card) return;
  const below = window.innerHeight - r.bottom - 22;
  const down = below >= 110;
  const root = document.documentElement.style;
  root.setProperty('--pk-left', r.left + 'px');
  root.setProperty('--pk-width', r.width + 'px');
  root.setProperty('--pk-top', down ? r.bottom + 10 + 'px' : 'auto');
  root.setProperty('--pk-bottom', down ? 'auto' : window.innerHeight - r.top + 10 + 'px');
  root.setProperty('--pk-max', (down ? below : r.top - 20) + 'px');
}
let queued = false;
new MutationObserver(() => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; dock(); });
}).observe(document.body, { childList: true, subtree: true });

async function load(text) {
  const mine = ++seq;
  let pages = [];
  try {
    const res = await fetch('https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&generator=prefixsearch&gpslimit=4&prop=description&gpssearch=' + encodeURIComponent(text));
    const data = await res.json();
    pages = Object.values((data.query && data.query.pages) || {}).sort((a, b) => a.index - b.index).filter((p) => p.title.length > 1);
  } catch (e) { /* offline: use the typed words */ }
  if (mine !== seq) return;
  rows = phrases(text, pages);
  active = -1;
  draw(text);
}

document.addEventListener('input', (e) => {
  const host = e.target.closest && e.target.closest('#search-box');
  if (!host) return;
  box = host;
  input = e.target;
  const text = read(input);
  clearTimeout(timer);
  if (text.length < 2 || text.length > 60 || text.startsWith('/') || text.includes('\n')) return close();
  timer = setTimeout(() => load(text), 180);
});

document.addEventListener('keydown', (e) => {
  if (e.target !== input) return;
  if (!panel) { if (e.key === 'Enter') close(); return; }
  const count = panel.querySelectorAll('.sg-row').length;
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    e.stopPropagation();
    active = (active + (e.key === 'ArrowDown' ? 1 : active < 0 ? 0 : -1) + count) % count;
    light();
  } else if (e.key === 'Enter' && active >= 0) {
    e.preventDefault();
    e.stopPropagation();
    panel.querySelectorAll('.sg-row')[active].click();
  } else if (e.key === 'Enter' || e.key === 'Escape') close();
}, true);

document.addEventListener('focusout', (e) => { if (e.target === input) close(); });
window.addEventListener('resize', close);