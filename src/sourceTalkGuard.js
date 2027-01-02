const BAD = /\b(?:the (?:available |provided |given |supplied |retrieved |search )*sources?|(?:the )?search results?|the (?:provided|available|given|supplied) (?:information|context|text|documents?|data|snippets?)|the (?:information|context|snippets?) (?:provided|given|supplied))\b[^.!?]*\b(?:not|n[\u2019']t|no|lack|lacks|missing|unavailable|confirm|confirms|specify|specifies|state|states|mention|mentions|indicate|indicates|provide|provides|contain|contains|say|says|show|shows|include|includes)\b|\b(?:isn[\u2019']t|is not|aren[\u2019']t|are not|wasn[\u2019']t) available (?:from|in) the\b/i;
const SEL = '.answer-smooth p, .answer-smooth li, .answer-content p, .answer-content li';
const clean = () => {
  document.querySelectorAll(SEL).forEach((el) => {
    if (el.dataset.stHid && el.textContent.trim()) { el.style.display = ''; delete el.dataset.stHid; }
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; let n;
    while ((n = walker.nextNode())) nodes.push(n);
    const full = nodes.map((x) => x.nodeValue).join('');
    if (!BAD.test(full)) return;
    const re = /[^.!?]+(?:[.!?]+|$)\s*/g;
    const kills = []; let m;
    while ((m = re.exec(full))) { if (BAD.test(m[0])) kills.push([m.index, m.index + m[0].length]); }
    if (!kills.length) return;
    let off = 0;
    nodes.forEach((nd) => {
      const v = nd.nodeValue; let out = '';
      for (let i = 0; i < v.length; i++) {
        const p = off + i; let k = false;
        for (let j = 0; j < kills.length; j++) { if (p >= kills[j][0] && p < kills[j][1]) { k = true; break; } }
        if (!k) out += v[i];
      }
      off += v.length;
      if (out !== v) nd.nodeValue = out;
    });
    if (!el.textContent.trim()) { el.style.display = 'none'; el.dataset.stHid = '1'; }
  });
};
if (typeof window !== 'undefined' && !window.__stSrcGuard && document.body) {
  window.__stSrcGuard = true;
  let q = 0;
  const sched = () => { if (q) return; q = requestAnimationFrame(() => { q = 0; try { clean(); } catch (e) {} }); };
  new MutationObserver(sched).observe(document.body, { childList: true, subtree: true, characterData: true });
  setInterval(sched, 500);
}