const isInv = (el) => {
  for (let e = el.parentElement; e; e = e.parentElement) {
    const f = getComputedStyle(e).filter;
    if (f && f.indexOf('invert') > -1) return true;
  }
  return false;
};
const run = () => {
  document.querySelectorAll('svg.stHgW').forEach((svg) => {
    const want = isInv(svg) ? 'invert(1) hue-rotate(180deg)' : '';
    if (svg.style.filter !== want) svg.style.filter = want;
  });
};
if (typeof window !== 'undefined' && !window.__stHgInv && document.body) {
  window.__stHgInv = true;
  let q = 0;
  const sched = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { run(); } catch (e) {} }); };
  new MutationObserver(sched).observe(document.body, { childList: true, subtree: true });
  setInterval(sched, 800);
}