const logo = (on, off) => {
  const rings = [[236,236,176],[265,236,139],[292,235,105],[309,236,76],[326,236,49],[337,236,29],[343,236,13]]
    .map(([x, y, r], i) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${i % 2 ? off : on}"/>`).join('');
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="60 60 352 352">${rings}</svg>`)}")`;
};
const P = '#root [data-authpage]';
const style = document.createElement('style');
style.textContent = `
${P} { --bg: #000; --fg: #fff; --soft: #aaa; --line: #444; --field: #151515; --logo: ${logo('#fff', '#000')}; position: fixed !important; inset: 0 !important; z-index: 60 !important; width: auto !important; max-width: none !important; height: auto !important; margin: 0 !important; padding: 32px 24px !important; box-sizing: border-box; overflow-y: auto; display: flex !important; flex-direction: column !important; align-items: center; background: var(--bg) !important; color: var(--fg) !important; border: none !important; border-radius: 0 !important; }
${P}[data-authlight] { --bg: #fff; --fg: #111; --soft: #555; --line: #ddd; --field: #fff; --logo: ${logo('#000', '#fff')}; }
[data-authflip] { filter: invert(1) hue-rotate(180deg) !important; }
${P} > :not([data-authclose]) { width: 100%; max-width: 380px; flex-shrink: 0; }
${P}::before { content: ""; flex-shrink: 0; width: 56px; height: 56px; margin: auto 0 20px; background: var(--logo) center / contain no-repeat; }
${P}::after { content: ""; margin-bottom: auto; }
${P} [data-authtitle] { font: 400 34px/1.25 Newsreader, Georgia, serif !important; color: var(--fg) !important; text-align: center; }
${P} :is(button, a)[data-auth], ${P} button[type="submit"], ${P} [data-authmain] { width: 100%; height: 52px; border-radius: 999px !important; font-size: 16px !important; }
${P} [data-auth] { background: transparent !important; color: var(--fg) !important; border: 1px solid var(--line) !important; }
${P}:not([data-authlight]) [data-auth="github"]::before { filter: invert(1); }
${P} [data-authmain], ${P} button[type="submit"] { background: var(--fg) !important; color: var(--bg) !important; }
${P} input { width: 100%; height: 52px; border-radius: 14px !important; background: var(--field) !important; color: var(--fg) !important; border: 1px solid var(--line) !important; }
${P} input:-webkit-autofill { -webkit-box-shadow: 0 0 0 60px var(--field) inset !important; -webkit-text-fill-color: var(--fg) !important; }
${P} label, ${P} p, ${P} span { color: var(--soft) !important; }
${P} [data-authclose] { position: fixed; top: 16px; right: 16px; width: 44px; height: 44px; border-radius: 50%; border: 1px solid var(--line); background: var(--bg); color: var(--fg); font-size: 26px; line-height: 1; cursor: pointer; }
[data-authfree] { transform: none !important; z-index: auto !important; }`;
document.head.appendChild(style);

const isLight = () => {
  const roots = [document.documentElement, document.body, document.getElementById('root')];
  if (roots.some((e) => getComputedStyle(e).filter.includes('invert'))) return { light: true, flip: true };
  const c = (getComputedStyle(document.body).backgroundColor.match(/[\d.]+/g) || []).map(Number);
  return { light: c.length >= 3 && c[3] !== 0 && (c[0] + c[1] + c[2]) / 3 > 180, flip: false };
};
const apply = () => {
  const pass = document.querySelector('#root input[type="password"]');
  if (!pass) return;
  let page = pass.closest('[data-authpage]') || pass.parentElement;
  while (page && page.id !== 'root' && !page.querySelector('[data-auth="google"]')) page = page.parentElement;
  if (!page || page.id === 'root') return;
  page.setAttribute('data-authpage', '');
  for (let a = page.parentElement; a && a.id !== 'root'; a = a.parentElement) a.setAttribute('data-authfree', '');
  const { light, flip } = isLight();
  page.toggleAttribute('data-authlight', light);
  page.toggleAttribute('data-authflip', flip);
  page.querySelectorAll('h1, h2, h3, div, p').forEach((e) => { if (!e.childElementCount && /^(sign|log) ?(in|up) to stoic$|^create/i.test(e.textContent.trim())) e.setAttribute('data-authtitle', ''); });
  page.querySelectorAll('button').forEach((b) => { if (/^(sign ?in|sign ?up|log ?in|create account)$/i.test(b.textContent.trim())) b.setAttribute('data-authmain', ''); });
  if (!page.querySelector(':scope > [data-authclose]')) {
    const x = document.createElement('button');
    x.type = 'button';
    x.textContent = '×';
    x.setAttribute('aria-label', 'Close');
    x.setAttribute('data-authclose', '');
    x.onclick = () => {
      const home = [...document.querySelectorAll('aside button')].find((b) => b.textContent.trim().startsWith('New chat'));
      if (home) home.click(); else location.assign('/');
    };
    page.appendChild(x);
  }
};
new MutationObserver(apply).observe(document.documentElement, { childList: true, subtree: true });
setInterval(apply, 500);