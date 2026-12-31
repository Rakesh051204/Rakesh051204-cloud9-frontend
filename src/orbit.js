const css = document.createElement('style');
css.textContent = `
aside :is(button, a)[title*="ownload" i], aside :is(button, a)[aria-label*="ownload" i], aside :is(button, a):has(svg.lucide-download) { display: none !important; }
#orbit { position: fixed; z-index: 300; width: 264px; max-height: calc(100vh - 90px); overflow-y: auto; box-sizing: border-box; display: grid; grid-template-columns: 1fr 1fr; gap: 8px; padding: 12px; border-radius: 18px; background: #17171c; border: 1px solid #33333d; box-shadow: 0 14px 44px rgba(40,60,160,.35); animation: orUp .25s ease both; }
#orbit b { grid-column: 1 / -1; color: #fff; font-size: 13px; }
#orbit button { display: flex; flex-direction: column; align-items: center; gap: 7px; padding: 12px 6px; border-radius: 14px; border: 1px solid #33333d; background: #202028; color: #fff; font-size: 12.5px; cursor: pointer; animation: orUp .35s ease both; transition: transform .15s, border-color .15s; }
#orbit button:hover { transform: translateY(-3px); border-color: #7c83db; }
#orbit i { display: grid; place-items: center; width: 34px; height: 34px; border-radius: 11px; }
@keyframes orUp { from { opacity: 0; transform: translateY(12px); } }
@keyframes orBeat { 50% { transform: scale(1.18) rotate(12deg); } }`;
document.head.appendChild(css);

const svg = (d, size = 18) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const type = (text) => {
  const t = document.querySelector('#root textarea');
  if (!t) return;
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, text);
  t.dispatchEvent(new Event('input', { bubbles: true }));
  t.focus();
};
const tool = (tab) => {
  if (!document.getElementById('qn')) document.querySelector('[data-notes]')?.click();
  setTimeout(() => [...document.querySelectorAll('#qn nav button')].find((b) => b.textContent === tab)?.click(), 120);
};
const IDEAS = ['Tell me a surprising science fact and why it happens', 'Give me a fun project idea I can build this weekend', 'Teach me one useful thing in two minutes'];
const ITEMS = [
  ['Surprise me', '#a76bff', 'M12 3v4M12 17v4M3 12h4M17 12h4M6 6l3 3M15 15l3 3M18 6l-3 3M9 15l-3 3', () => send(IDEAS[Math.floor(Math.random() * IDEAS.length)])],
  ['Make an image', '#ff6b9d', 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01', () => ask('What should the picture show?', 'Create an image of ')],
  ['Build a game', '#ff8a3d', 'M6 8h12a4 4 0 0 1 4 4v2a3 3 0 0 1-5 2l-2-2H9l-2 2a3 3 0 0 1-5-2v-2a4 4 0 0 1 4-4zM7 11v3M5.5 12.5h3', () => ask('What game should I build?', 'Build a game: ')],
  ['Plan my day', '#2fbf71', 'M5 5h14v15H5zM8 3v4M16 3v4M5 10h14M9 15l2 2 4-4', () => ask('What are your main tasks today?', 'Plan my day with times. My tasks: ')],
  ['To-do', '#1e88ff', 'M4 6l2 2 3-3M4 17l2 2 3-3M12 7h8M12 18h8', () => tool('To-do')],
  ['Focus timer', '#e8b400', 'M12 8v5l3 2M9 2h6M12 5a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', () => tool('Timer')],
  ['Calculator', '#14b8a6', 'M5 3h14v18H5zM8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01', () => tool('Calc')],
  ['Full screen', '#8b93a7', 'M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen())],
];
const close = () => document.getElementById('orbit')?.remove();
const open = (from) => {
  const box = document.createElement('div');
  box.id = 'orbit';
  box.innerHTML = '<b>Stoic Spark</b>';
  const r = from.getBoundingClientRect();
  box.style.left = Math.max(8, Math.min(r.left - 40, window.innerWidth - 272)) + 'px';
  box.style.bottom = window.innerHeight - r.top + 10 + 'px';
  ITEMS.forEach(([label, color, path, run], i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<i style="background:${color}33;color:${color}">${svg(path)}</i><span>${label}</span>`;
    b.style.animationDelay = i * 0.04 + 's';
    b.onclick = () => { close(); run(); };
    box.appendChild(b);
  });
  document.body.appendChild(box);
};
window.addEventListener('click', (e) => {
  const b = e.target.closest('[data-orbit]');
  const was = document.getElementById('orbit');
  if (b) { if (was) close(); else open(b); } else if (was && !was.contains(e.target)) close();
}, true);
const add = () => document.querySelectorAll('aside [data-notes]').forEach((n) => {
  if (n.parentElement.querySelector('[data-orbit]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = n.className;
  b.title = 'Stoic Spark';
  b.setAttribute('data-orbit', '');
  b.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3c4 2 6 6 5 11l-3 3h-4l-3-3C6 9 8 5 12 3zM12 9v.01M7 14l-3 3 1 3 4-2M17 14l3 3-1 3-4-2"/></svg>';
  n.after(b);
});
new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
add();
/* ORBIT-WHITE */
const white = document.createElement('style');
white.textContent = `
#orbit { background: #fff !important; border-color: #e3e3ea !important; }
#orbit b { color: #111 !important; }
#orbit button { background: #fff !important; color: #111 !important; border-color: #e3e3ea !important; box-shadow: 0 2px 8px rgba(0,0,0,.07); }
#orbit button:hover { border-color: #7c83db !important; }
#orbit[data-flip] { filter: invert(1) hue-rotate(180deg) !important; }`;
document.head.appendChild(white);
new MutationObserver(() => {
  const box = document.getElementById('orbit');
  if (!box) return;
  const flipped = [document.documentElement, document.body, document.getElementById('root')].some((e) => e && getComputedStyle(e).filter.includes('invert'));
  box.toggleAttribute('data-flip', flipped);
}).observe(document.body, { childList: true });
/* ORBIT-SLIM */
const slim = document.createElement('style');
slim.textContent = `
#orbit { display: flex !important; flex-direction: column; gap: 2px !important; width: 188px !important; padding: 6px !important; border-radius: 14px !important; box-shadow: 0 8px 24px rgba(0,0,0,.14) !important; }
#orbit b { display: none; }
#orbit button { flex-direction: row !important; justify-content: flex-start; flex-shrink: 0; gap: 10px !important; height: 34px; padding: 0 8px !important; border: 0 !important; border-radius: 9px !important; box-shadow: none !important; font-size: 13px !important; }
#orbit button:hover { transform: none !important; background: #f1f3f9 !important; }
#orbit i { width: 24px !important; height: 24px !important; border-radius: 7px !important; flex-shrink: 0; }
#orbit i svg { width: 14px; height: 14px; }`;
document.head.appendChild(slim);

/* ORBIT-LIVE */
function send(text) {
  type(text);
  setTimeout(() => document.querySelector('#root textarea')?.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true })), 150);
}
function ask(question, start) {
  document.getElementById('orbit-ask')?.remove();
  const box = document.createElement('form');
  box.id = 'orbit-ask';
  box.style.cssText = 'position:fixed;z-index:310;left:12px;bottom:60px;width:270px;max-width:calc(100vw - 24px);box-sizing:border-box;display:flex;flex-direction:column;gap:8px;padding:12px;border-radius:14px;background:#fff;color:#111;border:1px solid #e3e3ea;box-shadow:0 8px 24px rgba(0,0,0,.14);font-size:13px';
  box.innerHTML = '<b></b><input style="padding:8px 10px;border:1px solid #d5d8e0;border-radius:9px;background:#fff;color:#111"><div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" style="border:0;background:none;color:#666;cursor:pointer">Cancel</button><button style="border:0;border-radius:9px;padding:6px 16px;background:#111;color:#fff;cursor:pointer">Go</button></div>';
  box.querySelector('b').textContent = question;
  if ([document.documentElement, document.body, document.getElementById('root')].some((e) => e && getComputedStyle(e).filter.includes('invert'))) box.style.filter = 'invert(1) hue-rotate(180deg)';
  const input = box.querySelector('input');
  box.querySelector('button[type="button"]').onclick = () => box.remove();
  box.onsubmit = (e) => {
    e.preventDefault();
    if (!input.value.trim()) return;
    box.remove();
    send(start + input.value.trim());
  };
  document.body.appendChild(box);
  input.focus();
}