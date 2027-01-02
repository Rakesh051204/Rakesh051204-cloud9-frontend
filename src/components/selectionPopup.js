/* STOIC-SELPOP v3: Claude look - white pill, regular letters, label then icon, dark blue selection */
(function () {
  if (window.__stoicSelPop3) return; window.__stoicSelPop3 = true;
  ['stoic-selpop', 'stoic-selpop-style'].forEach(function (id) { var o = document.getElementById(id); if (o) o.remove(); });

  var st = document.createElement('style'); st.id = 'stoic-selpop-style';
  Array.prototype.slice.call(document.querySelectorAll('style')).forEach(function (s) { if (s.id !== 'stoic-selpop-style' && /::selection\s*\{\s*background:\s*#(d9dbff|7aa5f4|3b6fd6)/.test(s.textContent)) s.remove(); });
  st.textContent = ':root:root body *::selection,:root:root body::selection,:root:root ::selection{background:#3b6fd6 !important;color:#ffffff !important} :root:root body *::-moz-selection,:root:root ::-moz-selection{background:#3b6fd6 !important;color:#ffffff !important}';
  document.head.appendChild(st);

  var MALE_VOICE = 'en-US-GuyNeural';
  var API = 'http://localhost:3001';
  function css(el, s) { Object.keys(s).forEach(function (k) { el.style.setProperty(k, s[k], 'important'); }); }

  var pop = document.createElement('div'); pop.id = 'stoic-selpop';
  css(pop, { position: 'fixed', 'z-index': '2147483000', display: 'none', 'align-items': 'center', gap: '0', padding: '4px', background: '#ffffff', color: '#1a1a1a', border: '1px solid rgba(0,0,0,.10)', 'border-radius': '14px', 'box-shadow': '0 6px 24px rgba(0,0,0,.14)', 'font-family': 'system-ui,"Segoe UI",Roboto,Helvetica,Arial,sans-serif', 'font-size': '15px', 'font-weight': '400', 'line-height': '1', 'user-select': 'none', '-webkit-user-select': 'none' });

  var svg = function (p) { return '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  var icReply = svg('<polyline points="9 14 4 9 9 4"/><path d="M20 20v-7a4 4 0 0 0-4-4H4"/>');
  var icVol = svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M19 5a10 10 0 0 1 0 14"/>');
  function mk(label, icon) {
    var b = document.createElement('button'); b.type = 'button';
    css(b, { display: 'flex', 'align-items': 'center', gap: '8px', padding: '9px 13px', border: 'none', background: 'transparent', color: '#1a1a1a', 'border-radius': '10px', cursor: 'pointer', font: 'inherit', 'font-weight': '400' });
    b.innerHTML = '<span>' + label + '</span>' + icon;
    b.onmouseenter = function () { css(b, { background: 'rgba(0,0,0,.05)' }); };
    b.onmouseleave = function () { css(b, { background: 'transparent' }); };
    return b;
  }
  var bReply = mk('Reply', icReply), bRead = mk('Read aloud', icVol);
  var div = document.createElement('div'); css(div, { width: '1px', height: '20px', background: 'rgba(0,0,0,.12)', margin: '0 2px' });
  pop.appendChild(bReply); pop.appendChild(div); pop.appendChild(bRead);
  pop.addEventListener('mousedown', function (e) { e.preventDefault(); });
  document.body.appendChild(pop);

  var current = '';
  function getSel() {
    var s = window.getSelection();
    if (!s || s.isCollapsed || !s.rangeCount) return null;
    var t = s.toString().trim(); if (t.length < 2) return null;
    var n = s.anchorNode, el = n && (n.nodeType === 1 ? n : n.parentElement);
    if (!el || el.closest('input,textarea,[contenteditable="true"],aside,nav,button,#stoic-selpop')) return null;
    return { t: t, r: s.getRangeAt(0).getBoundingClientRect() };
  }
  function pageFilter() {
    try {
      var a = getComputedStyle(document.documentElement).filter, b = getComputedStyle(document.body).filter;
      return (a && a !== 'none') ? a : ((b && b !== 'none') ? b : 'none');
    } catch (e) { return 'none'; }
  }
  function hide() { css(pop, { display: 'none' }); }
  function show() {
    var g = getSel(); if (!g) { hide(); return; }
    current = g.t;
    css(pop, { display: 'flex', filter: pageFilter() });
    var w = pop.offsetWidth, h = pop.offsetHeight;
    var top = g.r.top - h - 10; if (top < 8) top = g.r.bottom + 10;
    var left = Math.max(8, Math.min(g.r.left + g.r.width / 2 - w / 2, window.innerWidth - w - 8));
    css(pop, { top: top + 'px', left: left + 'px' });
  }
  document.addEventListener('mouseup', function () { setTimeout(show, 15); });
  document.addEventListener('keyup', function (e) { if (e.shiftKey) setTimeout(show, 15); });
  document.addEventListener('selectionchange', function () { if (!getSel()) hide(); });
  document.addEventListener('scroll', hide, true);

  bReply.onclick = function () {
    var q = '> ' + current.replace(/\n+/g, ' ') + '\n\n';
    if (typeof window.__stoicReplySet === 'function') window.__stoicReplySet(q);
    hide(); try { window.getSelection().removeAllRanges(); } catch (e) {}
    setTimeout(function () { var ed = document.querySelector('[contenteditable="true"]') || document.querySelector('textarea'); if (ed) ed.focus(); }, 60);
  };

  var audio = null, speaking = false, label = bRead.querySelector('span');
  function done() { speaking = false; label.textContent = 'Read aloud'; if (audio) { try { audio.pause(); } catch (e) {} audio = null; } try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
  function browserMale(text) {
    var synth = window.speechSynthesis; if (!synth) { done(); return; }
    var u = new SpeechSynthesisUtterance(text), vs = synth.getVoices();
    var v = vs.filter(function (x) { return /^en/i.test(x.lang) && /(guy|david|mark|ryan|andrew|brian|christopher|eric|male|daniel|alex)/i.test(x.name); })[0] || vs.filter(function (x) { return /^en/i.test(x.lang); })[0];
    if (v) u.voice = v; u.pitch = 0.85; u.onend = u.onerror = done; synth.cancel(); synth.speak(u);
  }
  bRead.onclick = function () {
    if (speaking) { done(); return; }
    var clean = current.replace(/\[\[[^\]]*\]\]/g, '').replace(/https?:\/\/\S+/g, '').replace(/[*_`#>]/g, '').trim();
    if (!clean) return;
    speaking = true; label.textContent = 'Stop';
    fetch(API + '/api/voice-edge/speak', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: clean, voice: MALE_VOICE }) })
      .then(function (r) { if (!r.ok) throw new Error('tts ' + r.status); return r.blob(); })
      .then(function (b) { if (!speaking) return; audio = new Audio(URL.createObjectURL(b)); audio.onended = audio.onerror = done; return audio.play(); })
      .catch(function () { if (speaking) browserMale(clean); });
  };
})();