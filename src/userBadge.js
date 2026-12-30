import { supabase } from './lib/supabaseClient';

let user = null;
const style = document.createElement('style');
style.textContent = `
[data-userpic] { background-size: cover !important; background-position: center !important; }
[data-userpic] > * { display: none !important; }
[data-userpic]::after { content: attr(data-initial); font-weight: 600; font-size: 14px; color: #fff; }`;
document.head.appendChild(style);

const stored = () => { try { return JSON.parse(localStorage.getItem('stoic_user')); } catch { return null; } };
const put = (el, text) => { if (el.firstChild && el.firstChild.nodeValue !== text) el.firstChild.nodeValue = text; };
const paint = () => {
  const u = user || stored();
  if (!u) return;
  const meta = u.user_metadata || {};
  const name = meta.full_name || meta.name || u.name || (u.email || '').split('@')[0];
  const pic = meta.avatar_url || meta.picture || '';
  if (!name) return;
  document.querySelectorAll('aside div, aside span, aside p').forEach((el) => {
    if (el.childElementCount || !(el.textContent.trim() === 'Not signed in' || el.hasAttribute('data-usermail'))) return;
    el.setAttribute('data-usermail', '');
    const box = el.parentElement;
    const title = box.firstElementChild;
    const avatar = box.previousElementSibling;
    put(el, u.email || 'Signed in');
    if (title && title !== el) put(title, name);
    if (avatar) {
      avatar.setAttribute('data-userpic', '');
      avatar.setAttribute('data-initial', pic ? '' : name[0].toUpperCase());
      if (pic) avatar.style.setProperty('background-image', `url("${pic}")`, 'important');
    }
  });
};
supabase.auth.getSession().then(({ data }) => { user = data.session?.user || null; paint(); });
supabase.auth.onAuthStateChange((event, session) => {
  user = session?.user || null;
  if (event === 'SIGNED_OUT') window.location.reload(); else paint();
});
new MutationObserver(paint).observe(document.documentElement, { childList: true, subtree: true });