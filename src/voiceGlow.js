// voice colours and live words; only watches, changes no voice logic
let listening = false;
const players = new Set();
const glow = document.createElement('div');
glow.style.cssText = 'position:fixed;left:20%;right:10%;bottom:-100px;height:260px;pointer-events:none;z-index:9500;filter:blur(34px);opacity:0;transition:opacity .3s';
document.body.appendChild(glow);
glow.animate([{ transform: 'scale(1,.8)' }, { transform: 'scale(1.12,1.15)' }, { transform: 'scale(1,.8)' }], { duration: 1600, iterations: Infinity });

const words = (text) => {
  const field = document.querySelector('#search-box textarea, #search-box input');
  if (!field) return;
  if (field.dataset.hint === undefined) field.dataset.hint = field.placeholder;
  field.placeholder = text || field.dataset.hint;
};

const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
if (Speech) {
  const start = Speech.prototype.start;
  Speech.prototype.start = function (...args) {
    if (!this.__watched) {
      this.__watched = true;
      this.addEventListener('start', () => { listening = true; });
      this.addEventListener('end', () => { listening = false; words(''); });
      this.addEventListener('result', (e) => words([...e.results].slice(e.resultIndex).map((r) => r[0].transcript).join(' ')));
    }
    return start.apply(this, args);
  };
}
const play = HTMLMediaElement.prototype.play;
HTMLMediaElement.prototype.play = function (...args) {
  if (this.tagName === 'AUDIO' && !this.isConnected) players.add(this);
  return play.apply(this, args);
};

setInterval(() => {
  players.forEach((a) => { if (a.ended) players.delete(a); });
  const speaking = window.speechSynthesis.speaking || [...players].some((a) => !a.paused);
  const color = speaking ? 'rgba(244,143,141,.45)' : 'rgba(96,165,250,.45)';
  glow.style.background = 'radial-gradient(closest-side,' + color + ',transparent)';
  glow.style.opacity = speaking || listening ? '1' : '0';
}, 150);