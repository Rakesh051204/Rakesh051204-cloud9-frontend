const fix = () => {
  document.querySelectorAll('[data-hgfix]').forEach((e) => {
    e.style.maxWidth = ''; e.style.overflow = ''; e.style.textOverflow = ''; e.style.whiteSpace = '';
    if (e.dataset.hgd) { e.style.display = ''; delete e.dataset.hgd; }
    e.removeAttribute('data-hgfix');
  });
  document.querySelectorAll('svg.stHgW').forEach((svg) => {
    let row = svg.parentElement; let n = 0;
    while (row && n < 6 && row.getBoundingClientRect().width < 150) { row = row.parentElement; n++; }
    if (!row) return;
    const hov = row.matches(':hover');
    svg.style.visibility = hov ? 'hidden' : '';
    const r = svg.getBoundingClientRect();
    if (!r.width) return;
    row.querySelectorAll('*').forEach((e) => {
      if (e.contains(svg) || svg.contains(e) || e.children.length) return;
      if ((e.textContent || '').trim().length < 3) return;
      const b = e.getBoundingClientRect();
      if (b.left < r.left - 4 && b.right > r.left - 8) {
        if (getComputedStyle(e).display === 'inline') { e.style.display = 'inline-block'; e.dataset.hgd = '1'; }
        e.style.maxWidth = Math.max(30, r.left - b.left - 10) + 'px';
        e.style.overflow = 'hidden'; e.style.textOverflow = 'ellipsis'; e.style.whiteSpace = 'nowrap';
        e.setAttribute('data-hgfix', '1');
      }
    });
  });
};
const cleanCites = () => {
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const hits = []; let n;
  while ((n = w.nextNode())) { if (n.nodeValue && n.nodeValue.indexOf('\u3010') > -1) hits.push(n); }
  hits.forEach((t) => { t.nodeValue = t.nodeValue.replace(/\s*\u3010\s*cite:[^\u3011]*\u3011/g, ''); });
};
if (typeof window !== 'undefined' && !window.__stHgGuard2 && document.body) {
  window.__stHgGuard2 = true;
  let q = 0;
  const sched = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { fix(); cleanCites(); } catch (e) {} }); };
  new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true });
  document.addEventListener('mouseover', sched);
  document.addEventListener('mouseout', sched);
  setInterval(sched, 400);
}