// a new line on the New chat screen every day
const QUOTES = [
  'Small steps still move you forward.',
  'What will you build today?',
  'Curious minds go further.',
  'Start messy, then make it better.',
  'One good question can change your day.',
  'Done today beats perfect someday.',
  'Every bug teaches you something.',
  'Make something you are proud of.',
  'Learn one new thing today.',
  'Big ideas begin with a single line.',
  'Keep going, you are closer than you think.',
  'Simple is a strong choice.',
  'Ask boldly, build patiently.',
  'Your next project starts here.',
];
function today() {
  const d = new Date();
  return QUOTES[Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % QUOTES.length];
}
function apply() {
  const walk = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  let n;
  while ((n = walk.nextNode())) {
    const text = n.nodeValue.trim();
    if (text === 'What can I do for you?' || (QUOTES.includes(text) && text !== today())) n.nodeValue = today();
  }
}
let waiting = false;
new MutationObserver(() => {
  if (waiting) return;
  waiting = true;
  requestAnimationFrame(() => { waiting = false; apply(); });
}).observe(document.body, { childList: true, subtree: true, characterData: true });
setInterval(apply, 60000);
apply();
/* STOIC-QUOTE-BIG */
if (typeof window !== 'undefined' && !window.__stoicQuoteBig) {
  window.__stoicQuoteBig = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,400&display=swap';
  document.head.appendChild(link);
  const paint = () => {
    document.querySelectorAll('h1,h2,h3,h4,p,div,span').forEach((el) => {
      if (el.childElementCount || !QUOTES.includes(el.textContent.trim())) return;
      const styles = {
        'font-family': "'Newsreader', Georgia, serif",
        'font-size': window.innerWidth < 640 ? '30px' : '42px',
        'font-weight': '400',
        'line-height': '1.2',
        'letter-spacing': '-0.01em',
        'text-align': 'center',
        'margin-bottom': '24px',
      };
      Object.entries(styles).forEach(([k, v]) => el.style.setProperty(k, v, 'important'));
    });
  };
  let timer = 0;
  const later = () => { if (!timer) timer = setTimeout(() => { timer = 0; paint(); }, 60); };
  const start = () => { new MutationObserver(later).observe(document.body, { childList: true, subtree: true, characterData: true }); later(); };
  if (document.body) start(); else window.addEventListener('DOMContentLoaded', start);
}