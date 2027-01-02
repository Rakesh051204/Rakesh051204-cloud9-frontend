const KEY = 'stoic_sbw';
const MIN = 200, MAX = 420, DEF = 256;

function read() {
  try { const v = parseInt(localStorage.getItem(KEY), 10); if (v >= MIN && v <= MAX) return v; } catch (e) {}
  try { const m = document.cookie.match(/(?:^|; )stoic_sbw=(\d+)/); if (m) { const v = parseInt(m[1], 10); if (v >= MIN && v <= MAX) return v; } } catch (e) {}
  return DEF;
}
function save(v) {
  try { localStorage.setItem(KEY, String(v)); } catch (e) {}
  try { document.cookie = 'stoic_sbw=' + v + '; path=/; max-age=31536000'; } catch (e) {}
}
function cap(v) { return Math.max(MIN, Math.min(v, MAX, Math.round(window.innerWidth * 0.28))); }
function apply(v) { document.documentElement.style.setProperty('--sbw', cap(v) + 'px'); }

if (typeof window !== 'undefined' && !window.__stoicSbResize) {
  window.__stoicSbResize = true;
  let cur = read();
  apply(cur);

  const st = document.createElement('style');
  st.textContent =
    '.stoic-sbw{width:var(--sbw,256px)!important}' +
    'body:has([data-stoic-sources="open"]){--sbw:236px!important}' +
    '.stoic-mlw{margin-left:var(--sbw,256px)!important}' +
    'html.stoic-sb-drag .stoic-sbw,html.stoic-sb-drag .stoic-mlw{transition:none!important}' +
    'html.stoic-sb-drag,html.stoic-sb-drag *{cursor:col-resize!important;user-select:none!important}' +
    '#stoic-sb-handle{position:fixed;top:0;bottom:0;width:10px;cursor:col-resize;z-index:60;display:none;touch-action:none}' +
    '#stoic-sb-handle::after{content:"";position:absolute;left:4px;top:0;bottom:0;width:2px;background:transparent;transition:background .15s}' +
    '#stoic-sb-handle:hover::after,html.stoic-sb-drag #stoic-sb-handle::after{background:rgba(124,131,219,.75)}';
  document.head.appendChild(st);

  const init = () => {
    const h = document.createElement('div');
    h.id = 'stoic-sb-handle';
    h.title = 'Drag to resize \u00b7 double-click to reset';
    document.body.appendChild(h);

    const place = () => {
      const el = document.querySelector('.stoic-sbw');
      if (!el) { h.style.display = 'none'; return; }
      const r = el.getBoundingClientRect();
      if (r.width < 50) { h.style.display = 'none'; return; }
      h.style.display = 'block';
      h.style.left = Math.round(r.right - 5) + 'px';
    };
    setInterval(place, 200);
    window.addEventListener('resize', () => { apply(cur); place(); });
    window.addEventListener('resize', place);

    h.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try { h.setPointerCapture(e.pointerId); } catch (x) {}
      document.documentElement.classList.add('stoic-sb-drag');
      const move = (ev) => {
        cur = cap(Math.round(ev.clientX));
        apply(cur);
        place();
      };
      const up = () => {
        document.documentElement.classList.remove('stoic-sb-drag');
        h.removeEventListener('pointermove', move);
        h.removeEventListener('pointerup', up);
        h.removeEventListener('pointercancel', up);
        save(cur);
        place();
      };
      h.addEventListener('pointermove', move);
      h.addEventListener('pointerup', up);
      h.addEventListener('pointercancel', up);
    });
    h.addEventListener('dblclick', () => { cur = DEF; apply(cur); save(cur); place(); });
  };
  if (document.body) init(); else window.addEventListener('DOMContentLoaded', init);
}
export default null;