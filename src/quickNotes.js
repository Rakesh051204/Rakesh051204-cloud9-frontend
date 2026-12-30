const KEY = 'stoic_notes';
const style = document.createElement('style');
style.textContent = `
aside button[title="Account menu"] { display: none !important; }
#qn { position: fixed; bottom: 62px; width: 340px; height: 380px; max-width: calc(100vw - 16px); max-height: calc(100vh - 80px); z-index: 200; box-sizing: border-box; display: flex; flex-direction: column; gap: 10px; padding: 14px; background: #1b1b1b; color: #eee; border: 1px solid #333; border-radius: 16px; box-shadow: 0 10px 40px rgba(0,0,0,.3); font-size: 14px; }
#qn.light { background: #eef2f8; color: #111; border-color: #c5cede; }
#qn[data-flip] { filter: invert(1) hue-rotate(180deg) !important; }
#qn header, #qn footer { display: flex; align-items: center; justify-content: space-between; }
#qn button { border: 0; border-radius: 8px; padding: 6px 12px; background: #d3e3fd; color: #0b57d0; cursor: pointer; }
#qn textarea { flex: 1; resize: none; padding: 12px; border: 1px solid #c5cede; border-radius: 12px; background: #fff; color: #111; font: inherit; line-height: 1.5; outline: none; }`;
document.head.appendChild(style);

const icon = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9zM14 3v6h6M8 13h8M8 17h5"/></svg>';
const theme = () => {
  const flip = [document.documentElement, document.body, document.getElementById('root')].some((e) => getComputedStyle(e).filter.includes('invert'));
  const c = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || []).map(Number);
  return { flip, light: flip || (c.length >= 3 && c[3] !== 0 && (c[0] + c[1] + c[2]) / 3 > 180) };
};
const open = (from) => {
  const box = document.createElement('div');
  box.id = 'qn';
  const { flip, light } = theme();
  if (light) box.className = 'light';
  if (flip) box.setAttribute('data-flip', '');
  box.innerHTML = '<header><b>Quick notes</b><button data-a="close">Close</button></header><textarea placeholder="Write an idea..."></textarea><footer><small>Saved in this browser</small><button data-a="copy">Copy</button></footer>';
  const area = box.querySelector('textarea'), state = box.querySelector('small');
  try { area.value = localStorage.getItem(KEY) || ''; } catch { state.textContent = 'Cannot read saved notes'; }
  area.oninput = () => {
    try { localStorage.setItem(KEY, area.value); state.textContent = 'Saved in this browser'; }
    catch { state.textContent = 'Not saved: browser storage is full'; }
  };
  box.onclick = (e) => {
    const a = e.target.dataset.a;
    if (a === 'close') box.remove();
    if (a === 'copy') navigator.clipboard.writeText(area.value).then(() => { state.textContent = 'Copied'; });
  };
  const right = from.closest('aside')?.getBoundingClientRect().right || 0;
  box.style.left = Math.max(8, Math.min(right + 6, window.innerWidth - 348)) + 'px';
  document.body.appendChild(box);
  area.focus();
};
window.addEventListener('click', (e) => {
  const b = e.target.closest('[data-notes]');
  if (!b) return;
  const was = document.getElementById('qn');
  if (was) was.remove(); else open(b);
}, true);
const add = () => document.querySelectorAll('aside button[title="Account menu"]').forEach((old) => {
  if (old.parentElement.querySelector('[data-notes]')) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = old.className;
  b.title = 'Quick notes';
  b.setAttribute('data-notes', '');
  b.innerHTML = icon;
  old.after(b);
});
new MutationObserver(add).observe(document.documentElement, { childList: true, subtree: true });