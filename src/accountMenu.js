import { supabase } from './lib/supabaseClient';

const css = document.createElement('style');
css.textContent = `
#am { position: fixed; left: 8px; bottom: 72px; z-index: 350; width: 270px; box-sizing: border-box; padding: 6px; border: 1px solid #d5d5d1; border-radius: 14px; background: #fff; color: #13343b; font-size: 14px; box-shadow: 0 10px 34px rgba(0,0,0,.14); }
#am .mail { padding: 8px 10px; color: #6b7b7f; font-size: 13px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
#am button { display: flex; align-items: center; gap: 10px; width: 100%; padding: 8px 10px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; text-align: left; cursor: pointer; }
#am button:hover { background: #e5e5e2; }
#am svg { width: 17px; height: 17px; flex: none; }
#am span { flex: 1; }
#am small { color: #8a979a; font-size: 12px; }
#am hr { border: 0; border-top: 1px solid #dddcd8; margin: 5px 4px; }
#am [data-sub] button { padding-left: 37px; }`;
document.head.appendChild(css);

const svg = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICON = {
  settings: svg('<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>'),
  language: svg('<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'),
  help: svg('<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.500 2.300c-.7.3-1 .9-1 1.700M12 17v.01"/>'),
  upgrade: svg('<circle cx="12" cy="12" r="9"/><path d="M12 16V8M8.500 11.500 12 8l3.500 3.500"/>'),
  add: svg('<path d="M12 5v14M5 12h14"/>'),
  apps: svg('<path d="M9 3v6M15 3v6M7 9h10v3a5 5 0 0 1-10 0zM12 17v4"/>'),
  api: svg('<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3"/>'),
  in: svg('<path d="M15 4h4v16h-4M10 8l4 4-4 4M14 12H4"/>'),
  out: svg('<path d="M9 4H5v16h4M15 8l4 4-4 4M19 12H9"/>'),
};
const row = (a, label, hint = '') => `<button type="button" data-a="${a}">${ICON[a] || ''}<span>${label}<i></i></span><small>${hint}</small></button>`;
const close = () => document.getElementById('am')?.remove();
const press = (key, shiftKey = false) => document.dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: true, shiftKey, bubbles: true }));
const settings = (section) => {
  press(',');
  if (section) setTimeout(() => [...document.querySelectorAll('.st-nb')].find((b) => b.textContent.trim() === section)?.click(), 60);
};

const open = async () => {
  const { data } = await supabase.auth.getSession();
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem('stoic_user')); } catch { saved = null; }
  close();
  const box = document.createElement('div');
  box.id = 'am';
  box.innerHTML = '<div class="mail"></div>'
    + row('settings', 'Settings', 'Ctrl ,') + row('apps', 'Connect apps') + row('language', 'Language') + row('help', 'Help', '›')
    + '<div data-sub hidden>' + row('keys', 'Keyboard shortcuts', 'Ctrl /') + row('centre', 'Help centre') + '</div>'
    + '<hr>' + row('upgrade', 'Upgrade plan') + row('api', 'Get API keys') + '<hr>' + (data.session || localStorage.getItem('stoic_token') ? row('add', 'Add another account') + row('out', 'Log out') : row('in', 'Sign in'));
  box.querySelector('.mail').textContent = data.session || localStorage.getItem('stoic_token') ? data.session?.user?.email || saved?.email || 'Signed in' : 'Not signed in';
  if (document.documentElement.dataset.stoicTheme === 'light') box.style.filter = 'invert(1) hue-rotate(180deg)';
  box.onclick = async (e) => {
    const a = e.target.closest('button')?.dataset.a;
    if (!a) return;
    if (a === 'help') { const sub = box.querySelector('[data-sub]'); sub.hidden = !sub.hidden; return; }
    close();
    if (a === 'settings') settings();
    if (a === 'language') window.dispatchEvent(new Event('stoic:language'));
    if (a === 'apps') settings('Connect apps');
    if (a === 'api') settings('API keys');
    if (a === 'in') { window.amPass = true; window.amOpener?.click(); window.amPass = false; }
    if (a === 'upgrade') settings('Billing');
    if (a === 'keys') press('/');
    if (a === 'centre') press('h', true);
    if (a === 'add') await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin, queryParams: { prompt: 'select_account' } } });
    if (a === 'out') {
      await supabase.auth.signOut();
      localStorage.removeItem('stoic_token');
      localStorage.removeItem('stoic_user');
      location.reload();
    }
  };
  document.body.appendChild(box);
};

window.addEventListener('click', (e) => {
  if (window.amPass || e.target.closest('#am')) return;
  const hit = e.target.closest('[data-profilebtn], aside button[title="Account menu"]') || [e.target.closest('aside button')].find((b) => b && /Not signed in|Free plan/.test(b.textContent));
  if (hit) {
    window.amOpener = hit;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (document.getElementById('am')) close(); else open();
  } else close();
}, true);
window.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
