// hands-free send: talk, pause, and it sends after a short countdown
let watch = 0, bar = null;
const field = () => document.querySelector('#search-box [data-rich-input], #search-box textarea, #search-box [contenteditable="true"]');
const words = () => { const f = field(); return f ? String(f.value !== undefined ? f.value : f.innerText || '').trim() : ''; };

function stop() {
  clearInterval(watch);
  if (bar) bar.remove();
  bar = null;
}

function send() {
  const f = field();
  stop();
  if (f) f.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true, cancelable: true }));
}

function show() {
  const r = document.getElementById('search-box').getBoundingClientRect();
  bar = document.createElement('div');
  bar.className = 'vm';
  bar.style.cssText = 'position:fixed;z-index:9999;display:flex;align-items:center;gap:12px;padding:8px 8px 8px 16px;border-radius:999px;background:#fff;color:#1f1f1f;border:1px solid #e5e5e5;box-shadow:0 8px 24px rgba(0,0,0,.12);font-size:14px';
  bar.style.right = window.innerWidth - r.right + 'px';
  bar.style.bottom = window.innerHeight - r.top + 8 + 'px';
  bar.innerHTML = '<span></span><button type="button" style="border:0;border-radius:999px;padding:6px 14px;cursor:pointer;font:inherit">Cancel</button>';
  bar.querySelector('button').onclick = stop;
  document.body.appendChild(bar);
}

function start() {
  stop();
  let last = words(), quiet = 0, heard = false;
  const began = Date.now();
  watch = setInterval(() => {
    const now = words();
    if (now !== last) {
      last = now;
      quiet = 0;
      heard = true;
      if (bar) { bar.remove(); bar = null; }
      return;
    }
    if (!heard || !now) {
      if (Date.now() - began > 60000) stop();
      return;
    }
    quiet += 1;
    if (quiet < 8) return;
    if (!bar) show();
    const left = 3 - Math.floor((quiet - 8) / 4);
    if (left <= 0) return send();
    bar.firstChild.textContent = 'Sending in ' + left + '\u2026';
  }, 250);
}

document.addEventListener('click', (e) => {
  if (bar && bar.contains(e.target)) return;
  const b = e.target.closest && e.target.closest('#search-box button');
  const label = b ? (b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || '') : '';
  if (b && (b.querySelector('svg[class*="lucide-mic"]') || /dictat|microphone|voice input|\bmic\b/i.test(label))) start();
  else if (b) stop();
}, true);

document.addEventListener('keydown', (e) => { if (e.isTrusted) stop(); }, true);