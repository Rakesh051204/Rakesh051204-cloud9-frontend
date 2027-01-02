const updates = [
  ['New profile card', 'Click your name to open Settings, switch account or sign out.'],
  ['New sign-in page', 'Full screen sign-in with Google and GitHub, matching your theme.'],
  ['Stoic on your phone', 'A phone layout with a slide-out menu and swipe to open your chats.'],
];
const style = document.createElement('style');
style.textContent = `
aside button[title="Account menu"] { display: none !important; }
#nt { --bg: #1b1b1b; --fg: #eee; --soft: #999; --line: #333; --tab: #333; position: fixed; top: 8px; bottom: 8px; width: 360px; max-width: calc(100vw - 16px); z-index: 200; box-sizing: border-box; display: flex; flex-direction: column; padding: 16px; background: var(--bg); color: var(--fg); border: 1px solid var(--line); border-radius: 14px; box-shadow: 0 8px 32px rgba(0,0,0,.2); font-size: 14px; }
#nt.light { --bg: #fff; --fg: #1f1f1f; --soft: #666; --line: #e8e8e8; --tab: #eee; }
#nt h3 { margin: 0 0 12px; font-size: 17px; font-weight: 600; }
#nt nav button { margin-right: 6px; padding: 6px 12px; border: 0; border-radius: 8px; background: none; color: var(--soft); cursor: pointer; }
#nt nav button.on { background: var(--tab); color: var(--fg); font-weight: 600; }
#nt .list { flex: 1; overflow-y: auto; margin-top: 8px; }
#nt article { padding: 14px 0; border-bottom: 1px solid var(--line); }
#nt article p { margin: 6px 0; color: var(--soft); line-height: 1.5; }
#nt small, #nt .none { color: var(--soft); }
#nt .none { height: 100%; display: flex; align-items: center; justify-content: center; }`;
document.head.appendChild(style);

const bell = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a2 2 0 0 0 3.4 0"/></svg>';
const isLight = () => {
  if ([document.documentElement, document.body, document.getElementById('root')].some((e) => getComputedStyle(e).filter.includes('invert'))) return true;
  const c = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || []).map(Number);
  return c.length >= 3 && c[3] !== 0 && (c[0] + c[1] + c[2]) / 3 > 180;
};
const list = (tab) => tab === 'Messages'
  ? '<div class="none">No data</div>'
  : updates.map(([t, d]) => `<article><b>${t}</b><p>${d}</p><small>30 Dec</small></article>`).join('');
const open = (from) => {
  const box = document.createElement('div');
  box.id = 'nt';
  box.className = isLight() ? 'light' : '';
  box.innerHTML = '<h3>Notifications</h3><nav><button class="on">All</button><button>Updates</button><button>Messages</button></nav><div class="list"></div>';
  box.querySelector('.list').innerHTML = list('All');
  box.querySelector('nav').onclick = (e) => {
    if (e.target.tagName !== 'BUTTON') return;
    box.querySelectorAll('nav button').forEach((b) => b.classList.toggle('on', b === e.target));
    box.querySelector('.list').innerHTML = list(e.target.textContent);
  };
  const right = from.closest('aside')?.getBoundingClientRect().right || 0;
  box.style.left = Math.max(8, Math.min(right + 6, window.innerWidth - 368)) + 'px';
  document.body.appendChild(box);
};
window.addEventListener('click', (e) => {
  if (e.target.closest('#nt')) return;
  const was = document.getElementById('nt');
  was?.remove();
  const b = e.target.closest('[data-bell]');
  if (b && !was) open(b);
}, true);
const add = () => document.querySelectorAll('aside button[title="Account menu"]').forEach((old) => {
  if (old.parentElement.querySelector('[data-bell]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = old.className;
  b.title = 'Notifications';
  b.setAttribute('data-bell', '');
  b.innerHTML = bell;
  old.after(b);
});
new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });
/* NT-FIX */
const fixStyle = document.createElement('style');
fixStyle.textContent = `
#nt[data-flip] { filter: invert(1) hue-rotate(180deg) !important; }
#nt { padding: 20px 20px 8px !important; text-align: left; }
#nt h3 { line-height: 1.3; }
#nt nav { display: flex; gap: 6px; margin-left: -2px; }
#nt nav button { margin: 0 !important; }`;
document.head.appendChild(fixStyle);
new MutationObserver(() => {
  const box = document.getElementById('nt');
  if (box && [document.documentElement, document.body].some((e) => getComputedStyle(e).filter.includes('invert'))) box.setAttribute('data-flip', '');
}).observe(document.body, { childList: true });
/* NT-LIGHT */
const lightStyle = document.createElement('style');
lightStyle.textContent = `
#nt.light { --fg: #111; --soft: #444; background: #eef2f8 !important; border: 1px solid #c5cede !important; box-shadow: 0 10px 40px rgba(20,30,60,.28) !important; }
#nt.light nav button.on { background: #d3e3fd !important; color: #0b57d0 !important; }
#nt.light article { background: #fff; border: 1px solid #d9dfeb; border-radius: 12px; padding: 14px; margin-bottom: 10px; }`;
document.head.appendChild(lightStyle);