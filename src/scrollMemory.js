// reopen each chat where you stopped reading
const STORE = 'stoic_scroll';
const read = () => { try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; } };
let box = null, key = '', touched = 0, timers = [], wait = 0;

const scroller = () => [...document.querySelectorAll('main, div')]
  .filter((n) => n.clientWidth > window.innerWidth * 0.4 && n.scrollHeight > n.clientHeight + 80 && /auto|scroll/.test(getComputedStyle(n).overflowY))
  .sort((a, b) => b.clientHeight - a.clientHeight)[0];

function check() {
  wait = 0;
  const found = scroller();
  const next = found ? found.textContent.slice(0, 200) : '';
  box = found || null;
  if (next === key) return;
  key = next;
  timers.forEach(clearTimeout);
  if (!found) return;
  const saved = read()[next];
  const go = () => { found.style.scrollBehavior = 'auto'; found.scrollTop = saved === undefined || saved < 0 ? found.scrollHeight : saved; };
  go();
  timers = [150, 500, 1200].map((ms) => setTimeout(go, ms));
}

['wheel', 'touchstart', 'mousedown', 'keydown'].forEach((type) => window.addEventListener(type, () => { touched = Date.now(); timers.forEach(clearTimeout); }, { capture: true, passive: true }));

window.addEventListener('scroll', (e) => {
  if (e.target !== box || !key || Date.now() - touched > 2000 || box.textContent.slice(0, 200) !== key) return;
  const all = read();
  delete all[key];
  all[key] = box.scrollHeight - box.scrollTop - box.clientHeight < 80 ? -1 : box.scrollTop;
  try { localStorage.setItem(STORE, JSON.stringify(Object.fromEntries(Object.entries(all).slice(-60)))); } catch (err) {}
}, true);

new MutationObserver(() => { if (!wait) wait = setTimeout(check, 100); }).observe(document.body, { childList: true, subtree: true });
check();