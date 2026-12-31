const style = document.createElement('style');
style.textContent = `
[data-mx-plus] { display: none; }
@media (max-width: 700px) {
  aside { width: calc(100vw - 48px) !important; max-width: none !important; }
  aside [data-mx="hide"] { display: none !important; }
  aside [data-mx="row"] { min-height: 48px; font-size: 16px !important; }
  [data-mx-plus] { display: block; position: absolute; right: 18px; bottom: 76px; width: 54px; height: 54px; border-radius: 50%; border: 0; background: #2465c0; color: #fff; font-size: 28px; z-index: 50; box-shadow: 0 6px 18px rgba(0,0,0,.25); }
}`;
document.head.appendChild(style);

const run = () => document.querySelectorAll('aside').forEach((side) => {
  side.querySelectorAll('button, a').forEach((el) => {
    const t = el.textContent.trim().toLowerCase();
    if (t === 'new chat' || t === 'library') el.dataset.mx = 'hide';
    else if (['plugins', 'artefacts', 'scheduled', 'projects'].includes(t)) el.dataset.mx = 'row';
  });
  if (side.querySelector('[data-mx-plus]')) return;
  if (getComputedStyle(side).position === 'static') side.style.position = 'relative';
  const plus = document.createElement('button');
  plus.type = 'button';
  plus.textContent = '+';
  plus.setAttribute('aria-label', 'New chat');
  plus.setAttribute('data-mx-plus', '');
  plus.onclick = () => [...side.querySelectorAll('button, a')].find((el) => el.textContent.trim().toLowerCase() === 'new chat')?.click();
  side.appendChild(plus);
});
new MutationObserver(run).observe(document.documentElement, { childList: true, subtree: true });
run();