const ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 15v-3a8 8 0 0 1 16 0v3'/%3E%3Crect x='3' y='14' width='4.5' height='7' rx='2'/%3E%3Crect x='16.5' y='14' width='4.5' height='7' rx='2'/%3E%3C/svg%3E";
const style = document.createElement('style');
style.textContent = 'svg[data-headset]{background-color:currentColor;-webkit-mask:url("' + ICON + '") center/contain no-repeat;mask:url("' + ICON + '") center/contain no-repeat}svg[data-headset]>*{display:none}';
document.head.appendChild(style);

const LABEL = /^(listen|read aloud)$/i;
function mark() {
  document.querySelectorAll('svg').forEach((svg) => {
    const host = svg.closest('button,[role="menuitem"],[title],[aria-label]');
    const names = [svg.parentElement?.textContent, svg.parentElement?.parentElement?.textContent, host?.getAttribute('title'), host?.getAttribute('aria-label'), host?.textContent];
    svg.toggleAttribute('data-headset', names.some((n) => LABEL.test(String(n || '').trim())));
  });
}
let waiting = false;
new MutationObserver(() => {
  if (waiting) return;
  waiting = true;
  setTimeout(() => { waiting = false; mark(); }, 100);
}).observe(document.body, { childList: true, subtree: true, characterData: true });
mark();