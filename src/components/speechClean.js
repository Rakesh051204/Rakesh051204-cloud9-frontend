export function cleanForSpeech(input) {
  let t = String(input || '');
  t = t.replace(/\u27E6[^\u27E7]*\u27E7/g, ' ');
  t = t.replace(/```[\s\S]*?```/g, ' ');
  t = t.replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ');
  t = t.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
  t = t.replace(/\[\[cite:[^\]]*\]\]/gi, ' ');
  t = t.replace(/\[\[\d+\]\([^)]*\)\]/g, ' ');
  t = t.replace(/\[\^?\d+(?:\s*[,\-\u2013]\s*\d+)*\]/g, ' ');
  t = t.replace(/\u3010[^\u3011]*\u3011/g, ' ');
  const out = [];
  let skipList = false;
  for (const raw of t.split(/\r?\n/)) {
    let l = raw.trim();
    if (!l) { out.push(''); continue; }
    if (/^#{0,6}\s*[*_]*\s*(more photos and sources|photos and sources|sources|references|further reading|read more|related links)\s*[*_]*\s*:?\s*[*_]*$/i.test(l)) { skipList = true; continue; }
    if (skipList) { if (/^([-*\u2022+]|\d+[.)])\s/.test(l)) continue; skipList = false; }
    if (/^([-*\u2022+]|\d+[.)])\s*\[[^\]]*\]\([^)]*\)\s*[\u2197\u279a]?\s*$/.test(l)) continue;
    if (/^[*_>\s]*(source|image|photo|credit)s?\s*:/i.test(l)) continue;
    if (/^\|?[\s:|-]+\|?$/.test(l) && l.includes('-')) continue;
    if (l.startsWith('|')) l = l.split('|').map((c) => c.trim()).filter(Boolean).join(', ');
    let end = false;
    if (/^#{1,6}\s/.test(l)) { l = l.replace(/^#{1,6}\s+/, ''); end = true; }
    if (/^([-*\u2022+]|\d+[.)])\s/.test(l)) { l = l.replace(/^([-*\u2022+]|\d+[.)])\s+/, ''); end = true; }
    l = l.replace(/^>\s?/, '');
    l = l.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
    l = l.replace(/https?:\/\/\S+/gi, ' ');
    l = l.replace(/\((?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+[^\s)]*\)/gi, ' ');
    l = l.replace(/[*_`~]+/g, '').replace(/[\u2197\u279a]/g, '').replace(/\s+/g, ' ').trim();
    if (!l) continue;
    if (end && !/[.!?:;]$/.test(l)) l += '.';
    out.push(l);
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function speechChunks(text, max = 180) {
  const parts = String(text || '').replace(/\n+/g, ' ').match(/[^.!?]+[.!?]*\s*/g) || [];
  const res = [];
  let cur = '';
  for (const s of parts) {
    if ((cur + s).length > max && cur) { res.push(cur.trim()); cur = s; } else cur += s;
  }
  if (cur.trim()) res.push(cur.trim());
  return res;
}