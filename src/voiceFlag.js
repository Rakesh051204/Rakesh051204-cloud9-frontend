// marks chat requests sent while the voice bar is open
const realFetch = window.fetch.bind(window);
const voiceOn = () => [...document.querySelectorAll('div')].some((n) => !n.firstElementChild && /^(Listening|Thinking|Speaking|Say something)\.\.\.$/.test(n.textContent.trim()));
window.fetch = (url, options) => {
  if (String(url).includes('/api/chat/stream') && options && typeof options.body === 'string' && (window.__voiceOpen || voiceOn())) {
    try { options = { ...options, body: JSON.stringify({ ...JSON.parse(options.body), voiceMode: true }) }; } catch (e) { /* not JSON */ }
  }
  return realFetch(url, options);
};
// hide follow-ups while voice is open
function hideFollowUps() {
  const on = voiceOn();
  document.querySelectorAll('div,p,span,h3,h4').forEach((n) => {
    if (n.firstElementChild || !/^suggested follow-ups$/i.test(n.textContent.trim())) return;
    const block = n.parentElement;
    if (block) block.style.display = on ? 'none' : '';
  });
}
setInterval(hideFollowUps, 400);