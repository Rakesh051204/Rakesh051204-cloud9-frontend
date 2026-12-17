// Global image zoom: zoom-in cursor on big images + click to enlarge.
// Skips small icons, links, fixed overlays; leaves the app's own viewers alone.
(function () {
  if (typeof window === 'undefined' || window.__stoicImageZoom) return
  window.__stoicImageZoom = true

  function inFixed(el) {
    var p = el
    for (var i = 0; p && p !== document.body && i < 14; i++) {
      try { if (getComputedStyle(p).position === 'fixed') return true } catch (e) {}
      p = p.parentElement
    }
    return false
  }

  function decide(img) {
    if (img.dataset.zm) return img.dataset.zm
    if (!img.complete || !img.naturalWidth) return 'skip'
    var d = 'free'
    var r = img.getBoundingClientRect()
    var src = img.currentSrc || img.src || ''
    if (!src || r.width < 90 || r.height < 56) d = 'skip'
    else if (img.closest('[data-nozoom],a')) d = 'skip'
    else if (/google\.com\/s2\/favicons/.test(src)) d = 'skip'
    else if (inFixed(img)) d = 'skip'
    else {
      var br = getComputedStyle(img).borderRadius
      if (Math.abs(r.width - r.height) < 2 && /50%|999/.test(br)) d = 'skip'
    }
    img.dataset.zm = d
    return d
  }

  function show(src) {
    if (!src || document.getElementById('__stoic_zoom')) return
    var ov = document.createElement('div')
    ov.id = '__stoic_zoom'
    ov.setAttribute('data-nozoom', '1')
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;background:rgba(0,0,0,.88);display:flex;align-items:center;justify-content:center;cursor:zoom-out'
    var im = document.createElement('img')
    im.src = src
    im.style.cssText = 'max-width:92vw;max-height:90vh;object-fit:contain;border-radius:10px;box-shadow:0 20px 80px rgba(0,0,0,.6);cursor:zoom-out'
    var x = document.createElement('button')
    x.textContent = '\u00d7'
    x.setAttribute('aria-label', 'Close')
    x.style.cssText = 'position:absolute;top:16px;right:18px;width:34px;height:34px;border-radius:10px;border:1px solid rgba(255,255,255,.2);background:rgba(0,0,0,.5);color:#fff;font-size:18px;cursor:pointer'
    function onKey(ev) { if (ev.key === 'Escape') close() }
    function close() { document.removeEventListener('keydown', onKey, true); ov.remove() }
    ov.addEventListener('click', close)
    document.addEventListener('keydown', onKey, true)
    ov.appendChild(im)
    ov.appendChild(x)
    document.body.appendChild(ov)
  }

  document.addEventListener('mouseover', function (e) {
    var el = e.target
    if (!el || el.tagName !== 'IMG') return
    if (decide(el) === 'free') el.style.cursor = 'zoom-in'
  }, true)

  document.addEventListener('click', function (e) {
    var el = e.target
    if (!el || el.tagName !== 'IMG' || e.defaultPrevented || e.button !== 0) return
    if (decide(el) !== 'free') return
    var x = e.clientX, y = e.clientY
    setTimeout(function () {
      var top = document.elementFromPoint(x, y)
      if (top && top !== el && inFixed(top)) return
      show(el.currentSrc || el.src)
    }, 60)
  })
})()