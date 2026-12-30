// company icon inside inline citation pills
const style = document.createElement('style');
style.textContent = '.cite-icon::before{content:"";display:inline-block;width:12px;height:12px;margin-right:5px;vertical-align:-2px;border-radius:2px;background:var(--cite-img) center/contain no-repeat;filter:var(--cite-flip,none)}';
document.head.appendChild(style);

const KNOWN = { openai: 'openai.com', google: 'google.com', anthropic: 'anthropic.com', wikipedia: 'wikipedia.org', microsoft: 'microsoft.com', github: 'github.com', youtube: 'youtube.com', reddit: 'reddit.com', tesla: 'tesla.com', spacex: 'spacex.com', nvidia: 'nvidia.com', linkedin: 'linkedin.com', forbes: 'forbes.com', reuters: 'reuters.com', britannica: 'britannica.com', medium: 'medium.com' };

function domainOf(el, text) {
  const link = el.closest('a[href^="http"]');
  if (link) return new URL(link.href).hostname;
  const t = text.toLowerCase();
  if (/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(t)) return t;
  return KNOWN[t.replace(/\s*\+\d+$/, '')] || '';
}
const looksLikePill = (el) => [el, el.parentElement].some((n) => {
  const s = getComputedStyle(n);
  return parseFloat(s.borderTopLeftRadius) >= 5 && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && parseFloat(s.fontSize) <= 13.5;
});

function mark() {
  document.querySelectorAll('p span, p a, p button, li span, li a, li button, p sup, li sup').forEach((el) => {
    if (el.firstElementChild) return;
    const text = el.textContent.trim();
    if (!text || text.length > 30 || el.closest('.cite-icon')) return;
    const domain = domainOf(el, text);
    if (!domain || !looksLikePill(el)) return;
    let flips = 0, flip = 'none';
    for (let n = el; n; n = n.parentElement) {
      const f = getComputedStyle(n).filter;
      if (f.includes('invert')) { flips += 1; flip = f; }
    }
    el.style.setProperty('--cite-img', 'url("https://www.google.com/s2/favicons?domain=' + domain + '&sz=64")');
    el.style.setProperty('--cite-flip', flips % 2 ? flip : 'none');
    el.classList.add('cite-icon');
  });
}
let wait = 0;
new MutationObserver(() => { if (!wait) wait = setTimeout(() => { wait = 0; mark(); }, 200); }).observe(document.body, { childList: true, subtree: true });
mark();