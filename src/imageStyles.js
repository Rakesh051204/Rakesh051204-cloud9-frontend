// style cards on the existing search box, shown only while creating an image
const STYLES = [
  ['Watercolor', 'watercolor', 'linear-gradient(135deg,#a5d8ff,#fcc2d7)'],
  ['Anime', 'anime', 'linear-gradient(135deg,#ff8fab,#845ef7)'],
  ['3D clay', '3D clay', 'linear-gradient(135deg,#ffc078,#e8590c)'],
  ['Cinematic', 'cinematic photo', 'linear-gradient(135deg,#0b7285,#1c1c2e)'],
  ['Oil paint', 'oil painting', 'linear-gradient(135deg,#e9b949,#7c4a1e)'],
  ['Sketch', 'pencil sketch', 'linear-gradient(135deg,#f1f3f5,#868e96)'],
  ['Ornament', 'ceramic ornament', 'linear-gradient(135deg,#f8f0e3,#c92a2a)'],
];
const RATIOS = ['1:1', '9:16', '3:4', '4:3', '16:9'];
const PREFIX = /^create an? .*?image \(\d+:\d+\) of\s*/i;
const ASK = /^\s*(\/imagine\b|\/image\b|(create|generate|make|draw|design)\b.{0,60}\b(image|picture|photo|poster|logo|wallpaper)s?\b)/i;

const sheet = document.createElement('style');
sheet.textContent = `
html body .vm, html body .vm button{background:#fff !important;color:#1f1f1f !important}
html body .vm button:hover{background:#f1f3f4 !important}
.is{position:fixed;z-index:9997;box-sizing:border-box;padding:10px 12px;border-radius:22px;background:#fff !important;color:#1f1f1f !important;border:1px solid #e5e5e5;box-shadow:0 10px 30px rgba(0,0,0,.10);font-size:13px;animation:isIn .2s ease both}
.is button,.is select{font:inherit;color:#1f1f1f;cursor:pointer;border:0;background:#f1f3f4;border-radius:999px;padding:6px 12px}
.is-top{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.is-top .is-x{margin-left:auto;background:transparent}
.is-row{display:flex;gap:8px;overflow-x:auto;padding-bottom:4px}
.is .is-card{flex:0 0 84px;height:96px;padding:6px;border-radius:14px;display:flex;align-items:flex-end;justify-content:center;border:2px solid transparent;transition:transform .15s}
.is .is-card:hover{transform:translateY(-3px)}
.is .is-card.on{border-color:#1a73e8}
.is-card span{background:rgba(255,255,255,.9);border-radius:8px;padding:2px 6px;font-size:11.5px;white-space:nowrap}
.is .is-add{background:#f1f3f4;flex-direction:column;align-items:center;font-size:22px}
@keyframes isIn{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
`;
document.head.appendChild(sheet);

let bar = null, ratio = '1:1', style = '', hidden = false;
const host = () => document.getElementById('search-box');
const field = () => document.querySelector('#search-box [data-rich-input], #search-box textarea, #search-box [contenteditable="true"]');
const words = () => { const f = field(); return f ? String(f.value !== undefined ? f.value : f.innerText || '').trim() : ''; };
// true when the app's own image mode is on, or the words ask for an image
const imageMode = () => {
  const box = host();
  if (!box) return false;
  if (ASK.test(words())) return true;
  if ([...box.querySelectorAll('button,span')].some((n) => /^(images?|create images?)\s*[\u00D7\u2715x]?$/i.test(n.textContent.trim()))) return true;
  const f = field();
  return /image/i.test((f && (f.getAttribute('placeholder') || f.getAttribute('data-placeholder'))) || '');
};

// the picked style is attached to the search box and added to the words on send
let chip = null, sending = false;
const IDEAS = [['astronaut', ' as an astronaut in space'], ['sticker', ' as a cute sticker'], ['rainy night', ' on a rainy neon night']];
const SURPRISE = [' as a tiny chef', ' reading in a cosy library', ' surfing a giant wave', ' as a royal portrait'];

function type(text) {
  const f = field();
  if (!f) return;
  f.focus();
  if (f.select) f.select();
  else window.getSelection().selectAllChildren(f);
  document.execCommand('insertText', false, text);
}
function detach() {
  if (chip) chip.remove();
  chip = null;
  style = '';
  document.querySelectorAll('.is-card.on').forEach((c) => c.classList.remove('on'));
}
function write() {
  const subject = words().replace(PREFIX, '').replace(/^\s*(\/imagine|\/image|(create|generate|make|draw|design)\s+(me\s+)?((an?|the)\s+)?)\s*/i, '').replace(/\b(images?|pictures?|photos?)\b(\s+of\b)?/i, '').trim().replace(/^(an?)\s+/i, '');
  const card = document.querySelector('.is-card.on');
  const look = card ? card.style.backgroundImage : chip ? chip.firstChild.style.backgroundImage : '';
  if (chip) chip.remove();
  chip = document.createElement('div');
  chip.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:8px 12px 0;font-size:13px';
  chip.className = 'is-chip';
  chip.innerHTML = '<i style="width:38px;height:38px;border-radius:10px;background-size:cover"></i><span>Image</span><b></b>';
  chip.firstChild.style.backgroundImage = look;
  chip.querySelector('b').textContent = (style || 'any style') + ' \u00B7 ' + ratio;
  const add = (label, run) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText = 'border:1px solid rgba(128,128,128,.3);border-radius:999px;padding:4px 10px;background:transparent;cursor:pointer;font:inherit';
    b.onmousedown = (e) => e.preventDefault();
    b.onclick = (e) => { e.stopPropagation(); run(); };
    chip.appendChild(b);
  };
  add('\u00D7', () => { detach(); });
  IDEAS.forEach(([name, extra]) => add('+ ' + name, () => type(words() + extra)));
  add('Surprise me', () => type(words() + SURPRISE[Math.floor(Math.random() * SURPRISE.length)]));
  host().prepend(chip);
  type(subject);
}

function compose(e) {
  if (sending || !chip || !chip.isConnected || !words()) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  const f = field();
  const button = e.type === 'click' ? e.target.closest('button') : null;
  type('Create ' + (style ? (/^[aeiou]/i.test(style) ? 'an ' : 'a ') + style + ' style ' : 'an ') + 'image (' + ratio + ') of ' + words());
  detach();
  hidden = true;
  close();
  setTimeout(() => {
    sending = true;
    if (button) button.click();
    else f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
    sending = false;
  }, 120);
}
window.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && e.target === field()) compose(e); }, true);
window.addEventListener('click', (e) => {
  const b = e.target.closest && e.target.closest('#search-box button');
  if (b && (b.type === 'submit' || b.querySelector('svg[class*="lucide-arrow-up"]'))) compose(e);
}, true);
function close() {
  if (bar) bar.remove();
  bar = null;
}

function open() {
  bar = document.createElement('div');
  bar.className = 'is';
  bar.innerHTML = '<div class="is-top"><button type="button">\uD83D\uDDBC\uFE0F Images</button><select title="Aspect ratio">' + RATIOS.map((r) => '<option>' + r + '</option>').join('') + '</select><button type="button" class="is-x" title="Close">\u00D7</button></div><div class="is-row"></div>';
  bar.onmousedown = (e) => { if (e.target.tagName !== 'SELECT') e.preventDefault(); };
  const pick = bar.querySelector('select');
  pick.value = ratio;
  pick.onchange = () => { ratio = pick.value; write(); };
  bar.querySelector('.is-x').onclick = () => { hidden = true; close(); };
  const row = bar.querySelector('.is-row');
  const add = document.createElement('button');
  add.type = 'button';
  add.className = 'is-card is-add';
  add.innerHTML = '+<span>Add photo</span>';
  add.onclick = () => { const input = document.querySelector('#search-box input[type="file"], input[type="file"]'); if (input) input.click(); };
  row.appendChild(add);
  STYLES.forEach(([name, value, look]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'is-card' + (value === style ? ' on' : '');
    b.style.background = look;
    b.innerHTML = '<span>' + name + '</span>';
    b.onclick = () => {
      style = value;
      row.querySelectorAll('.is-card').forEach((c) => c.classList.toggle('on', c === b));
      write();
    };
    row.appendChild(b);
  });
  document.body.appendChild(bar);
}

setInterval(() => {
  if (!words()) hidden = false;
  if (hidden || !imageMode() || document.querySelector('.vm')) return close();
  if (!bar) open();
  const r = host().getBoundingClientRect();
  Object.assign(bar.style, { left: r.left + 'px', width: r.width + 'px' });
  const h = bar.offsetHeight;
  bar.style.top = (r.top > h + 16 ? r.top - h - 8 : r.bottom + 8) + 'px';
}, 300);

document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && bar) { hidden = true; close(); } }, true);