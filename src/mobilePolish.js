const css = `
@media (max-width: 700px) {
  .mb-bar { justify-content: flex-start !important; }
  .mb-bar button:last-child { margin-left: auto; }
  [data-mbtop] { position: fixed !important; z-index: 36 !important; margin: 0 !important; width: 40px !important; height: 40px !important; top: calc(6px + env(safe-area-inset-top, 0px)) !important; bottom: auto !important; left: auto !important; transform: none !important; display: flex !important; align-items: center; justify-content: center; }
  [data-mbbox] { position: fixed !important; left: 8px !important; right: 8px !important; bottom: calc(8px + env(safe-area-inset-bottom, 0px)) !important; top: auto !important; width: auto !important; min-width: 0 !important; max-width: none !important; margin: 0 !important; transform: none !important; translate: none !important; box-sizing: border-box !important; z-index: 30; }
  [data-mbbox] * { min-width: 0; max-width: 100%; }
  [data-mbfree] { transform: none !important; filter: none !important; z-index: auto !important; backdrop-filter: none !important; }
}`;
const style = document.createElement('style');
style.textContent = css;
document.head.appendChild(style);

const free = (el) => {
  for (let a = el.parentElement; a && a.id !== 'root'; a = a.parentElement) a.setAttribute('data-mbfree', '');
};
const scrolls = (el) => {
  for (let a = el.parentElement; a && a.id !== 'root'; a = a.parentElement) {
    if (a.scrollHeight > a.clientHeight + 5 && /auto|scroll/.test(getComputedStyle(a).overflowY)) return true;
  }
  return false;
};
const fix = () => {
  if (window.innerWidth > 700) return;
  document.querySelectorAll('#root textarea').forEach((t) => {
    if (t.closest('aside, [role=dialog], [data-mbbox]')) return;
    for (let a = t.parentElement; a && a.id !== 'root'; a = a.parentElement) {
      if (parseFloat(getComputedStyle(a).borderTopLeftRadius) >= 14) { a.setAttribute('data-mbbox', ''); free(a); break; }
    }
  });
  document.querySelectorAll('#root button').forEach((b) => {
    if (b.hasAttribute('data-mbtop') || b.closest('.mb-bar, aside, [role=dialog], [data-mbbox], .stoic-rich')) return;
    const r = b.getBoundingClientRect();
    if (r.width > 0 && r.width <= 56 && r.top < 120 && r.bottom > 0 && b.querySelector('svg') && b.textContent.trim().length <= 1 && r.top >= 50 && !b.parentElement?.parentElement?.querySelector('svg[class*=copy], svg[class*=thumbs]')) {
      b.setAttribute('data-mbtop', ''); free(b);
    }
  });
  [...document.querySelectorAll('[data-mbtop]')].reverse().forEach((b, i) => b.style.setProperty('right', (56 + i * 40) + 'px', 'important'));
};
let timer = 0;
const later = () => { if (!timer) timer = setTimeout(() => { timer = 0; fix(); }, 150); };
new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
window.addEventListener('resize', later);

/* STOIC-V2 */
const extra = document.createElement('style');
extra.textContent = `
@media (max-width: 700px) {
  html, body, #root { touch-action: pan-y; overscroll-behavior-x: none; }
  .mb-bar span { display: none !important; }
  #root button:has(svg[class*="panel"]), [data-mbhide] { display: none !important; }
  #root aside.fixed { height: 100dvh !important; box-sizing: border-box !important; padding-bottom: calc(10px + env(safe-area-inset-bottom, 0px)) !important; }
}`;
document.head.appendChild(extra);

const hideStray = () => {
  if (window.innerWidth > 700) return;
  document.querySelectorAll('#root button').forEach((b) => {
    if (b.closest('.mb-bar, aside, [role=dialog], [data-mbtop], [data-mbbox]')) return;
    const r = b.getBoundingClientRect();
    if (r.width > 0 && r.width <= 56 && r.top >= 0 && r.top < 40 && r.left > 60 && r.right < window.innerWidth - 60) b.setAttribute('data-mbhide', '');
  });
};
setInterval(hideStray, 600);

let sx = 0, sy = 0, done = true;
window.addEventListener('touchstart', (e) => {
  sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  done = !!e.target.closest('pre, table, input, textarea');
}, { passive: true, capture: true });
window.addEventListener('touchmove', (e) => {
  if (done) return;
  const dx = e.touches[0].clientX - sx, dy = e.touches[0].clientY - sy;
  if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
  done = true;
  const shade = document.querySelector('.mb-shade.on');
  if (dx > 0 && !shade) document.querySelector('.mb-bar button')?.click();
  if (dx < 0 && shade) shade.click();
}, { passive: true, capture: true });