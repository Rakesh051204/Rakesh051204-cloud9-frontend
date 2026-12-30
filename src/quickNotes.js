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
/* QN-TABS */
const more = document.createElement('style');
more.textContent = `
#qn nav, #qn .line { display: flex; gap: 6px; }
#qn nav button { flex: 1; background: transparent; color: inherit; }
#qn nav button.on { background: #d3e3fd; color: #0b57d0; font-weight: 600; }
#qn .pane { flex: 1; min-height: 0; display: flex; flex-direction: column; gap: 8px; overflow-y: auto; }
#qn input[type="text"] { flex: 1; min-width: 0; padding: 8px 10px; border: 1px solid #c5cede; border-radius: 8px; background: #fff; color: #111; }
#qn .task { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 10px; background: #fff; color: #111; }
#qn .task span { flex: 1; overflow-wrap: anywhere; }
#qn .big { margin: auto; font-size: 52px; font-weight: 600; }
#qn .ball { margin: auto; width: 110px; height: 110px; border-radius: 50%; background: #7fb0ff; animation: qnb 10s ease-in-out infinite; }
@keyframes qnb { 0%, 100% { transform: scale(.6); } 40%, 60% { transform: scale(1.3); } }`;
document.head.appendChild(more);

const load = () => { try { return JSON.parse(localStorage.getItem('stoic_todos')) || []; } catch { return []; } };
const save = (list) => { try { localStorage.setItem('stoic_todos', JSON.stringify(list)); } catch {} };
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
let end = 0;
const clock = () => {
  const s = Math.max(0, Math.round((end - Date.now()) / 1000));
  return end && !s ? 'Done!' : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
setInterval(() => { const t = document.querySelector('#qn .big'); if (t) t.textContent = clock(); }, 500);

const todo = (pane) => {
  const list = load();
  const input = el('input', { type: 'text', placeholder: 'New task' });
  const redraw = () => { save(list); pane.replaceChildren(); todo(pane); };
  const add = () => { if (input.value.trim()) { list.push({ t: input.value.trim(), d: false }); redraw(); } };
  input.onkeydown = (e) => { if (e.key === 'Enter') add(); };
  pane.append(el('div', { className: 'line' }, input, el('button', { textContent: 'Add', onclick: add })));
  list.forEach((task, i) => {
    const tick = el('input', { type: 'checkbox', checked: task.d, onchange: () => { task.d = tick.checked; redraw(); } });
    const text = el('span', { textContent: task.t });
    if (task.d) text.style.textDecoration = 'line-through';
    pane.append(el('div', { className: 'task' }, tick, text, el('button', { textContent: '×', onclick: (e) => { e.stopPropagation(); list.splice(i, 1); redraw(); } })));
  });
};
const views = {
  'To-do': todo,
  Timer: (pane) => pane.append(el('div', { className: 'big', textContent: clock() }), el('div', { className: 'line' },
    ...[5, 15, 25].map((m) => el('button', { textContent: m + ' min', onclick: () => { end = Date.now() + m * 60000; } })),
    el('button', { textContent: 'Reset', onclick: () => { end = 0; } }))),
  Calc: (pane) => {
    const input = el('input', { type: 'text', placeholder: 'e.g. 250*12+40' });
    input.style.flex = 'none';
    const out = el('div', { className: 'big', textContent: '0' });
    input.oninput = () => {
      const sum = input.value;
      if (!/^[\d+\-*/(). ]+$/.test(sum)) { out.textContent = sum ? '...' : '0'; return; }
      try {
        const value = Function('"use strict"; return (' + sum + ')')();
        out.textContent = Number.isFinite(value) ? String(Math.round(value * 1e8) / 1e8) : '...';
      } catch { out.textContent = '...'; }
    };
    input.onkeydown = (e) => { if (e.key === 'Enter' && out.textContent !== '...') { input.value = out.textContent; } };
    pane.append(input, out);
    setTimeout(() => input.focus());
  },
};

new MutationObserver(() => {
  const box = document.getElementById('qn');
  if (!box || box.querySelector('nav')) return;
  const area = box.querySelector('textarea'), foot = box.querySelector('footer');
  const pane = el('div', { className: 'pane' });
  pane.hidden = true;
  pane.style.display = 'none';
  const send = el('button', { textContent: 'To chat', onclick: () => {
    const target = document.querySelector('#root textarea');
    if (!target || !area.value) return;
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(target, area.value);
    target.dispatchEvent(new Event('input', { bubbles: true }));
    box.remove();
    target.focus();
  } });
  foot.append(send);
  const nav = el('nav');
  ['Notes', 'To-do', 'Timer', 'Calc'].forEach((name) => nav.append(el('button', { textContent: name, className: name === 'Notes' ? 'on' : '', onclick: (e) => {
    nav.querySelectorAll('button').forEach((b) => b.classList.toggle('on', b === e.target));
    const notes = name === 'Notes';
    area.style.display = foot.style.display = notes ? '' : 'none';
    pane.style.display = notes ? 'none' : 'flex';
    pane.hidden = notes;
    pane.replaceChildren();
    if (!notes) views[name](pane);
  } })));
  box.querySelector('header').after(nav);
  area.after(pane);
}).observe(document.body, { childList: true });