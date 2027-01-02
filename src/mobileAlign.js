const style = document.createElement('style');
style.textContent = `
@media (max-width: 700px) {
  html, body { overflow-x: hidden; }
  #root img, #root video { max-width: 100%; }
  #root table { display: block; max-width: 100%; overflow-x: auto; }
  #root pre { max-width: 100%; overflow-x: auto; }
  #root textarea, #root input, #root select { font-size: 16px !important; }
  [data-mx-full] { position: fixed !important; inset: 0 !important; width: 100vw !important; max-width: none !important; height: 100dvh !important; max-height: none !important; margin: 0 !important; border-radius: 0 !important; transform: none !important; overflow-y: auto !important; box-sizing: border-box; padding-top: env(safe-area-inset-top, 0px); padding-bottom: env(safe-area-inset-bottom, 0px); }
}`;
document.head.appendChild(style);

let waiting = false;
const settings = () => {
  waiting = false;
  document.querySelectorAll('h1, h2, h3, div, span').forEach((head) => {
    if (head.childElementCount || head.textContent.trim() !== 'Settings' || head.closest('aside, [data-mx-full]')) return;
    let panel = head;
    while (panel.parentElement && panel.parentElement !== document.body) {
      if (getComputedStyle(panel).position === 'fixed') break;
      const up = panel.parentElement;
      const overlay = getComputedStyle(up).position === 'fixed' && up.offsetWidth >= window.innerWidth - 2 && up.offsetHeight >= window.innerHeight - 2;
      if (overlay) { panel.setAttribute('data-mx-full', ''); return; }
      panel = up;
    }
    if (panel !== head && getComputedStyle(panel).position === 'fixed') panel.setAttribute('data-mx-full', '');
  });
};
new MutationObserver(() => { if (!waiting) { waiting = true; requestAnimationFrame(settings); } }).observe(document.documentElement, { childList: true, subtree: true });