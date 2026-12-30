// voice questions: one request, marked as voice, and its reply handed to the voice bar
const send = window.fetch.bind(window);
window.fetch = async (url, opts) => {
  let done = null;
  try {
    if (window.__voiceOpen && window.__voiceReply && String(url && url.url ? url.url : url).includes('/api/chat/stream') && opts && typeof opts.body === 'string') {
      opts = { ...opts, body: JSON.stringify({ ...JSON.parse(opts.body), voiceMode: true }) };
      done = window.__voiceReply;
      window.__voiceReply = null;
    }
  } catch (e) { /* leave the request as it was */ }
  const res = await send(url, opts);
  if (done) {
    res.clone().text().then((raw) => {
      let event = '', reply = '';
      raw.split('\n').forEach((line) => {
        if (line.startsWith('event:')) event = line.slice(6).trim();
        if (!line.startsWith('data:')) return;
        try { const d = JSON.parse(line.slice(5)); if ((d.event || event) === 'token') reply += d.text || ''; } catch (e) { /* skip */ }
      });
      done(reply);
    }).catch(() => {});
  }
  return res;
};