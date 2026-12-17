(function () {
  if (typeof window === 'undefined' || !window.speechSynthesis || window.__stoicSpeechShim2) return;
  window.__stoicSpeechShim2 = true;
  const ss = window.speechSynthesis;
  const origSpeak = ss.speak.bind(ss);

  function clean(t) {
    let s = String(t || '');
    s = s.replace(/\u27E6[^\u27E7]*\u27E7/g, ' ').replace(/\u00E2\u0178\u00A6[\s\S]*?\u00E2\u0178\u00A7/g, ' ');
    const cut = s.search(/more photos and sources|related questions|people also ask|follow[- ]?up questions/i);
    if (cut > 0) s = s.slice(0, cut);
    s = s.replace(/```[\s\S]*?```/g, ' ');
    s = s.replace(/\[\[cite:[^\]]*\]\]/gi, ' ');
    s = s.replace(/\[\[\d+\]\([^)]*\)\]/g, ' ');
    s = s.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
    s = s.replace(/\[([^\]]+)\]\((?:https?:\/\/|www\.)[^)]*\)/g, '$1');
    s = s.replace(/\[\d+(?:\s*,\s*\d+)*\]/g, ' ');
    s = s.replace(/https?:\/\/\S+/g, ' ');
    s = s.replace(/\bwww\.\S+/g, ' ');
    s = s.replace(/\(\s*[a-z0-9-]+(?:\.[a-z0-9-]+)+\s*\)/gi, ' ');
    s = s.replace(/\b[a-z0-9-]+(?:\.[a-z0-9-]+)*\.(?:com|org|net|io|ai|co|gov|edu|in)\b(?:\/\S*)?/gi, ' ');
    s = s.replace(/&/g, ' and ').replace(/%/g, ' percent ');
    s = s.replace(/[\u2197\u21B3\u2192\u2190\u2022\u25E6\u25AA\u25CF\u00B7\u25A0\u25A1\u2713\u2714\u2014\u2013]+/g, ', ');
    s = s.replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}]/gu, ' ');
    s = s.replace(/[*_~`#>|\\\/^=+<>{}\[\]]+/g, ' ');
    s = s.replace(/\s*\n+\s*/g, '. ');
    s = s.replace(/\s+([,.;:!?])/g, '$1').replace(/([.!?])\s*\.+/g, '$1').replace(/,\s*,+/g, ',').replace(/\s+/g, ' ').trim();
    return s;
  }

  function pick() {
    const vs = ss.getVoices() || [];
    if (!vs.length) return null;
    const en = vs.filter((v) => /^en/i.test(v.lang));
    let saved = '';
    try { saved = window.__stoicVoiceName || localStorage.getItem('stoic_voice') || ''; } catch (e) {}
    if (saved) { const m = vs.find((x) => x.name === saved); if (m) return m; }
    const sweet = [/jenny/i, /aria/i, /ava/i, /michelle/i, /sonia/i, /libby/i, /google uk english female/i, /samantha/i, /zira/i, /google us english/i, /female/i];
    for (const p of sweet) { const v = en.find((x) => p.test(x.name)); if (v) return v; }
    return en[0] || vs[0];
  }

  function split(s) {
    const parts = s.match(/[^.!?]+[.!?]*\s*/g) || [s];
    const out = []; let cur = '';
    for (const p of parts) {
      if ((cur + p).length > 160) { if (cur) out.push(cur.trim()); cur = p; } else cur += p;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function run(u, text) {
    const v = (u && u.__stoic && u.voice) ? u.voice : pick();
    const chunks = split(text);
    chunks.forEach((c, i) => {
      const x = new SpeechSynthesisUtterance(c);
      if (v) { x.voice = v; x.lang = v.lang; } else { x.lang = (u && u.lang) || 'en-US'; }
      x.rate = (u && u.__stoic) ? u.rate : 0.95; x.pitch = (u && u.__stoic) ? u.pitch : 1.2; x.volume = (u && u.volume == null) ? 1 : ((u && u.volume) || 1);
      if (i === 0 && u && u.onstart) x.onstart = u.onstart;
      if (i === chunks.length - 1 && u && u.onend) x.onend = u.onend;
      if (u && u.onerror) x.onerror = u.onerror;
      origSpeak(x);
    });
  }

  ss.speak = function (u) {
    try {
      const text = clean(u && u.text);
      if (!text) { if (u && u.onend) setTimeout(() => u.onend(new Event('end')), 0); return; }
      if (!(ss.getVoices() || []).length) {
        let done = false;
        const go = () => { if (done) return; done = true; run(u, text); };
        ss.addEventListener('voiceschanged', go, { once: true });
        setTimeout(go, 700);
      } else { run(u, text); }
    } catch (e) { origSpeak(u); }
  };
})();
(function () {
  if (typeof window === 'undefined' || !window.speechSynthesis) return;
  window.stoicVoices = () => (speechSynthesis.getVoices() || []).filter((v) => /^en/i.test(v.lang)).map((v) => v.name);
  window.stoicSetVoice = (n) => { window.__stoicVoiceName = n; try { localStorage.setItem('stoic_voice', n); } catch (e) {} return n; };
})();