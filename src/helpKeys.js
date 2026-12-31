const css = document.createElement('style');
css.textContent = `
#hk { position: fixed; inset: 0; z-index: 10005; display: grid; place-items: center; background: rgba(0,0,0,.45); padding: 16px; }
#hk section { width: 480px; max-width: 100%; max-height: 80vh; overflow-y: auto; box-sizing: border-box; padding: 20px 24px; border-radius: 18px; background: #fff; color: #13343b; font-size: 14px; box-shadow: 0 20px 60px rgba(0,0,0,.25); }
#hk header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; font-size: 18px; font-weight: 600; }
#hk h4 { margin: 16px 0 2px; font-size: 11px; font-weight: 600; letter-spacing: .08em; color: #8a979a; }
#hk p { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin: 0; padding: 10px 0; border-bottom: 1px solid #dddcd8; }
#hk p b { display: flex; gap: 6px; }
#hk kbd { min-width: 16px; padding: 3px 8px; border-radius: 7px; background: #e5e5e2; text-align: center; font: 12px system-ui, sans-serif; white-space: nowrap; }
#hk details { padding: 12px 0; border-bottom: 1px solid #dddcd8; }
#hk summary { cursor: pointer; font-weight: 500; }
#hk button { border: 0; background: none; color: inherit; font-size: 22px; cursor: pointer; }`;
document.head.appendChild(css);

const KEYS = [['CHAT', [['New chat', 'Ctrl Shift O'], ['Type a message', '/'], ['Quick notes', 'Ctrl Shift E']]], ['INTERFACE', [['Show shortcuts', 'Ctrl /'], ['Settings', 'Ctrl ,'], ['Help centre', 'Ctrl Shift H'], ['Full screen', 'Ctrl Shift F'], ['Close this box', 'Esc']]]];
const HELP = [['How do I start a new chat?', 'Press New chat in the menu, or Ctrl Shift O.'], ['How do I attach a file?', 'Press + in the message box and pick your file.'], ['How do I talk instead of typing?', 'Press the microphone in the message box and allow access.'], ['Where are my old chats?', 'They are listed in the menu. Sign in to keep them.'], ['Something is not working', 'Refresh the page. On a phone, close the app fully and open it again.']];
const close = () => document.getElementById('hk')?.remove();
const show = (title, body) => {
  close();
  const box = document.createElement('div');
  box.id = 'hk';
  box.innerHTML = `<section><header>${title}<button type="button" aria-label="Close">&times;</button></header>${body}</section>`;
  if ([document.documentElement, document.body, document.getElementById('root')].some((e) => e && getComputedStyle(e).filter.includes('invert'))) box.style.filter = 'invert(1) hue-rotate(180deg)';
  box.onclick = (e) => { if (e.target === box || e.target.tagName === 'BUTTON') close(); };
  document.body.appendChild(box);
};
const shortcuts = () => show('Keyboard shortcuts', KEYS.map(([group, list]) => `<h4>${group}</h4>` + list.map(([a, k]) => `<p><span>${a}</span><b>${k.split(' ').map((x) => `<kbd>${x}</kbd>`).join('')}</b></p>`).join('')).join(''));
const help = () => show('Help centre', HELP.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join(''));
const newChat = () => [...document.querySelectorAll('aside button, aside a')].find((e) => e.textContent.trim().toLowerCase() === 'new chat')?.click();

window.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA/.test(e.target.tagName) || e.target.isContentEditable;
  const k = e.key.toLowerCase();
  const mod = e.ctrlKey || e.metaKey;
  let run = null;
  if (k === 'escape') close();
  else if (mod && k === '/') run = shortcuts;
  else if (mod && e.shiftKey && k === 'o') run = newChat;
  else if (mod && e.shiftKey && k === 'e') run = () => document.querySelector('[data-notes]')?.click();
  else if (mod && e.shiftKey && k === 'h') run = help;
  else if (mod && e.shiftKey && k === 'f') run = () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen());
  else if (k === '/' && !typing && !mod) run = () => document.querySelector('#root textarea')?.focus();
  if (run) { e.preventDefault(); run(); }
}, true);

new MutationObserver(() => {
  const menu = document.getElementById('orbit');
  if (!menu || menu.querySelector('[data-hk]')) return;
  [['Shortcuts', shortcuts], ['Help centre', help]].forEach(([label, run]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-hk', '');
    b.innerHTML = `<i>${label[0]}</i><span>${label}</span>`;
    b.onclick = () => { menu.remove(); run(); };
    menu.appendChild(b);
  });
}).observe(document.body, { childList: true });