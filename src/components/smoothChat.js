// Smooth chat: automatic scrolls glide (ease-out) when you send a message and while an answer streams.
// Opening an old chat stays instant. Your own scrolling cancels the glide.
(function () {
  if (typeof window === 'undefined' || window.__stoicSmooth2) return
  window.__stoicSmooth2 = true

  var proto = Element.prototype
  var dTop = Object.getOwnPropertyDescriptor(proto, 'scrollTop')
  if (!dTop || !dTop.set || !dTop.get) return
  var nativeGet = dTop.get
  var nativeSet = dTop.set
  var origTo = proto.scrollTo
  var origScroll = proto.scroll
  var origInto = proto.scrollIntoView
  var winTo = window.scrollTo
  var sendAt = 0
  var anim = null

  function live() { return document.documentElement.getAttribute('data-stoic-live') === '1' }
  function want() { return false }
  function isChat(el) {
    try {
      if (!el || el.clientHeight < 280 || el.clientWidth < 380) return false
      return /(auto|scroll)/.test(getComputedStyle(el).overflowY)
    } catch (e) { return false }
  }
  function cancel() { if (anim) { cancelAnimationFrame(anim.id); anim = null } }

  function glide(el, target) {
    var start = nativeGet.call(el)
    var max = el.scrollHeight - el.clientHeight
    target = Math.max(0, Math.min(target, max))
    var delta = target - start
    if (Math.abs(delta) < 2) { nativeSet.call(el, target); return }
    cancel()
    var dur = Math.max(260, Math.min(900, 240 + Math.abs(delta) * 0.5))
    var t0 = performance.now()
    var a = { el: el, id: 0 }
    anim = a
    function step(now) {
      if (anim !== a) return
      var p = Math.min(1, (now - t0) / dur)
      var e = 1 - Math.pow(1 - p, 3)
      nativeSet.call(el, start + delta * e)
      if (p < 1) a.id = requestAnimationFrame(step)
      else anim = null
    }
    a.id = requestAnimationFrame(step)
  }

  Object.defineProperty(proto, 'scrollTop', {
    configurable: true,
    enumerable: dTop.enumerable,
    get: dTop.get,
    set: function (v) {
      var n = Number(v)
      if (!isNaN(n) && want() && isChat(this) && (Math.abs(n - nativeGet.call(this)) > 40 || (anim && anim.el === this))) { glide(this, n); return }
      if (anim && anim.el === this) cancel()
      nativeSet.call(this, v)
    }
  })

  function patchTo(name, orig) {
    if (!orig) return
    proto[name] = function (a, b) {
      if (want() && isChat(this)) {
        var top, beh
        if (a && typeof a === 'object') { top = a.top; beh = a.behavior } else { top = b }
        if (typeof top === 'number' && beh !== 'smooth' && (Math.abs(top - nativeGet.call(this)) > 40 || (anim && anim.el === this))) { glide(this, top); return }
      }
      return orig.apply(this, arguments)
    }
  }
  patchTo('scrollTo', origTo)
  patchTo('scroll', origScroll)

  if (origInto) {
    proto.scrollIntoView = function (o) {
      if (want() && (o === undefined || typeof o === 'boolean' || (o && typeof o === 'object' && o.behavior !== 'smooth'))) {
        var opts = (o && typeof o === 'object') ? Object.assign({}, o) : { block: o === false ? 'end' : 'start' }
        opts.behavior = 'smooth'
        return origInto.call(this, opts)
      }
      return origInto.apply(this, arguments)
    }
  }

  window.scrollTo = function (a, b) {
    if (want()) {
      if (a && typeof a === 'object' && a.behavior !== 'smooth') return winTo.call(window, Object.assign({}, a, { behavior: 'smooth' }))
      if (typeof a === 'number' && typeof b === 'number') return winTo.call(window, { left: a, top: b, behavior: 'smooth' })
    }
    return winTo.apply(window, arguments)
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey && e.target && /^(TEXTAREA|INPUT)$/.test(e.target.tagName || '')) sendAt = Date.now()
  }, true)
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest ? e.target.closest('button') : null
    if (!b) return
    var r = b.getBoundingClientRect()
    if (r.top > window.innerHeight * 0.6) sendAt = Date.now()
  }, true)
  ;['wheel', 'touchstart', 'mousedown'].forEach(function (n) {
    document.addEventListener(n, cancel, { capture: true, passive: true })
  })
})()
/* STOIC-PAGELOCK: stop the whole page from drifting a few px when chat scrolls */
;(function () {
  try {
    var se = function () { return document.scrollingElement || document.documentElement; };
    var fix = function () {
      var e = se();
      if (e.scrollTop > 0 && (e.scrollHeight - window.innerHeight) <= 60) e.scrollTop = 0;
    };
    window.addEventListener('scroll', fix, { passive: true });
    window.addEventListener('resize', fix);
    setTimeout(fix, 300);
  } catch (err) {}
})();