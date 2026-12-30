import { supabase } from './lib/supabaseClient';

let user = null, info = null, pass = false;
const style = document.createElement('style');
style.textContent = `
[data-userpic] { position: relative; overflow: hidden; width: 32px !important; height: 32px !important; border-radius: 50% !important; background: #1a73e8 !important; }
[data-userpic] > :not([data-ub]) { display: none !important; }
[data-ub] { position: absolute; inset: 0; width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: #fff; font-weight: 600; object-fit: cover; }
[data-usermail] { display: none !important; }
#ub-card { position: fixed; left: 8px; bottom: 62px; width: 300px; max-width: calc(100vw - 16px); z-index: 200; background: #eef2f8; color: #1f1f1f; border-radius: 24px; padding: 8px; box-shadow: 0 6px 30px rgba(0,0,0,.25); font-size: 14px; }
#ub-card .x { display: block; margin-left: auto; width: 36px; height: 36px; border: 0; background: none; color: #444; font-size: 22px; cursor: pointer; }
#ub-card .box { background: #fff; border-radius: 18px; overflow: hidden; }
#ub-card .me { display: flex; gap: 12px; align-items: center; padding: 14px; }
#ub-card .pic { position: relative; flex: none; width: 48px; height: 48px; border-radius: 50%; overflow: hidden; background: #1a73e8; }
#ub-card .me div:last-child { min-width: 0; overflow-wrap: anywhere; }
#ub-card .row { display: block; width: 100%; text-align: left; padding: 13px 18px; border: 0; border-top: 1px solid #eee; background: #fff; color: #1f1f1f; cursor: pointer; }
#ub-card .row:hover { background: #e3e8f3; }`;
document.head.appendChild(style);

const stored = () => { try { return JSON.parse(localStorage.getItem('stoic_user')); } catch { return null; } };
const read = () => {
  const u = user || stored();
  if (!u) return null;
  const m = u.user_metadata || {};
  const name = m.full_name || m.name || u.name || (u.email || '').split('@')[0];
  return name ? { name, email: u.email || '', pic: m.avatar_url || m.picture || '' } : null;
};
const face = () => {
  const letter = () => Object.assign(document.createElement('span'), { textContent: info.name[0].toUpperCase() });
  const el = info.pic ? Object.assign(document.createElement('img'), { referrerPolicy: 'no-referrer', src: info.pic, alt: '' }) : letter();
  el.setAttribute('data-ub', '');
  el.onerror = () => { const s = letter(); s.setAttribute('data-ub', ''); el.replaceWith(s); };
  return el;
};
const put = (el, text) => { if (el.firstChild && el.firstChild.nodeValue !== text) el.firstChild.nodeValue = text; };
const paint = () => {
  info = read();
  if (!info) return;
  document.querySelectorAll('aside div, aside span, aside p').forEach((el) => {
    if (el.childElementCount || !(el.hasAttribute('data-usermail') || ['Not signed in', 'Free plan'].includes(el.textContent.trim()))) return;
    el.setAttribute('data-usermail', '');
    const box = el.parentElement, title = box.firstElementChild, avatar = box.previousElementSibling;
    if (title && title !== el) put(title, info.name);
    box.closest('button')?.setAttribute('data-profilebtn', '');
    if (!avatar) return;
    avatar.setAttribute('data-userpic', '');
    const sig = info.pic || info.name[0];
    if (avatar.dataset.sig !== sig || !avatar.querySelector('[data-ub]')) {
      avatar.querySelector('[data-ub]')?.remove();
      avatar.dataset.sig = sig;
      avatar.appendChild(face());
    }
  });
};

const close = () => document.getElementById('ub-card')?.remove();
const open = () => {
  const card = document.createElement('div');
  card.id = 'ub-card';
  card.innerHTML = '<button class="x" aria-label="Close">×</button><div class="box"><div class="me"><div class="pic"></div><div><div style="font-size:17px"></div><div style="font-size:12.5px;color:#555"></div></div></div><button class="row" data-a="settings">⚙ Settings</button><button class="row" data-a="add">＋ Add another account</button><button class="row" data-a="out">⎋ Sign out</button></div>';
  card.querySelector('.pic').appendChild(face());
  const [n, e] = card.querySelector('.me > div:last-child').children;
  n.textContent = info.name;
  e.textContent = info.email;
  card.onclick = async (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    close();
    if (b.dataset.a === 'add') await supabase.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin, queryParams: { prompt: 'select_account' } } });
    if (b.dataset.a === 'out') {
      await supabase.auth.signOut();
      localStorage.removeItem('stoic_token');
      localStorage.removeItem('stoic_user');
      location.reload();
    }
    if (b.dataset.a === 'settings') {
      pass = true;
      document.querySelector('[data-profilebtn]')?.click();
      pass = false;
      setTimeout(() => [...document.querySelectorAll('aside button')].find((x) => x.textContent.trim() === 'Settings')?.click(), 80);
    }
  };
  document.body.appendChild(card);
};
window.addEventListener('click', (ev) => {
  if (pass || ev.target.closest('#ub-card')) return;
  if (info && ev.target.closest('[data-profilebtn], aside button[title="Account menu"]')) {
    ev.preventDefault();
    ev.stopPropagation();
    if (document.getElementById('ub-card')) close(); else open();
  } else close();
}, true);

supabase.auth.getSession().then(({ data }) => { user = data.session?.user || null; paint(); });
supabase.auth.onAuthStateChange((_e, session) => { user = session?.user || null; paint(); });
new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true });