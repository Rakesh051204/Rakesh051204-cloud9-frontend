// cancel the theme's colour flip on the mic menu and image styles panel
function fix() {
  const flip = [document.documentElement, document.body]
    .map((n) => getComputedStyle(n).filter)
    .find((f) => f.includes('invert'));
  document.querySelectorAll('body > .vm, body > .is').forEach((el) => {
    el.style.setProperty('filter', flip || 'none', 'important');
  });
}
new MutationObserver(fix).observe(document.body, { childList: true });
new MutationObserver(fix).observe(document.documentElement, { attributes: true });