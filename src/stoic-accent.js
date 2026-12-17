const DEF = '#7C83DB';
const DEF_RGB = '124,131,219';
const root = document.documentElement;
const RE_HEX = /(?<!--st-acc,\s*)#7C83DB(?![0-9a-f])/gi;
const RE_RGBA = /rgba\(\s*124\s*,\s*131\s*,\s*219\s*,/gi;
const RE_RGB = /rgb\(\s*124\s*,\s*131\s*,\s*219\s*\)/gi;
const VAR = 'var(--st-acc,#7C83DB)';

function hexToRgb(h) {
  const m = /^#?([0-9a-f]{6})$/i.exec(h || '');
  if (!m) return DEF_RGB;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255].join(',');
}
function syncVars() {
  const v = (root.style.getPropertyValue('--st-acc') || '').trim();
  const want = v ? hexToRgb(v) : DEF_RGB;
  if ((root.style.getPropertyValue('--st-acc-rgb') || '').trim() !== want) root.style.setProperty('--st-acc-rgb', want);
}
function fix(s) {
  return s.replace(RE_HEX, VAR).replace(RE_RGBA, 'rgba(var(--st-acc-rgb,124,131,219),').replace(RE_RGB, VAR);
}
function patchStyles() {
  document.querySelectorAll('style').forEach((el) => {
    el.childNodes.forEach((n) => {
      if (n.nodeType === 3 && n.nodeValue && (n.nodeValue.indexOf('7C83DB') > -1 || n.nodeValue.indexOf('7c83db') > -1 || n.nodeValue.indexOf('124,131,219') > -1 || n.nodeValue.indexOf('124, 131, 219') > -1)) {
        const nv = fix(n.nodeValue);
        if (nv !== n.nodeValue) n.nodeValue = nv;
      }
    });
  });
  document.querySelectorAll('[style*="124, 131, 219"],[style*="7C83DB"],[style*="7c83db"],[style*="124,131,219"]').forEach((el) => {
    const a = el.getAttribute('style') || '';
    const b = fix(a);
    if (a !== b) el.setAttribute('style', b);
  });
  document.querySelectorAll('[fill="#7C83DB"],[stroke="#7C83DB"],[stop-color="#7C83DB"]').forEach((el) => {
    ['fill', 'stroke', 'stop-color'].forEach((k) => { if ((el.getAttribute(k) || '').toUpperCase() === DEF) el.setAttribute(k, VAR); });
  });
}
function colorAvatar() {
  let t = null;
  try { t = document.evaluate("//*[normalize-space(text())='Not signed in']", document, null, 9, null).singleNodeValue; } catch (e) { t = null; }
  if (!t) return;
  let p = t;
  for (let i = 0; i < 4 && p; i++) {
    p = p.parentElement;
    if (!p) return;
    const kids = p.querySelectorAll('*');
    for (let j = 0; j < kids.length && j < 12; j++) {
      const k = kids[j];
      if (k.classList.contains('st-signin-av')) return;
      const r = k.getBoundingClientRect();
      if (r.width >= 20 && r.width <= 48 && Math.abs(r.width - r.height) < 2 && (String(getComputedStyle(k).borderRadius).indexOf('%') > -1 || parseFloat(getComputedStyle(k).borderRadius) >= r.width / 2 - 1)) {
        k.classList.add('st-signin-av', 'keep-color');
        return;
      }
    }
  }
}
let timer = 0;
function tick() {
  timer = 0;
  try { syncVars(); patchStyles(); colorAvatar(); } catch (e) { /* ignore */ }
}
function schedule() { if (!timer) timer = setTimeout(tick, 200); }
const mo = new MutationObserver(schedule);
mo.observe(document.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['style', 'fill', 'stroke'] });
schedule();
export default tick;