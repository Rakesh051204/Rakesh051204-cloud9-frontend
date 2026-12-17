import { toast } from './GeminiMenu';

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const clean = (s) => String(s || 'stoic').replace(/[^\w\- ]+/g, '').trim().slice(0, 60) || 'stoic';

function saveBlob(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}

export async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = t;
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (x) {}
    ta.remove();
    return ok;
  }
}

export const titleOf = (el, fallback) => {
  const h = el && el.querySelector ? el.querySelector('h1,h2,h3') : null;
  const t = ((h && h.innerText) || (el && el.innerText) || '').trim().split('\n')[0].slice(0, 70);
  return t || fallback || 'Stoic answer';
};

function cleanClone(el) {
  const c = el.cloneNode(true);
  c.querySelectorAll('button,svg,style,script,iframe,video,.st-cite,[data-stoic-more]').forEach((n) => n.remove());
  return c;
}

const wrap = (title, body) => '<!doctype html><html><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>body{font-family:Arial,Helvetica,sans-serif;font-size:11pt;line-height:1.5;color:#111;max-width:760px;margin:24px auto}table{border-collapse:collapse;width:100%;margin:12px 0}th,td{border:1px solid #bbb;padding:6px 8px;text-align:left;vertical-align:top}th{background:#eee}img{max-width:100%}</style></head><body><h1>' + esc(title) + '</h1>' + body + '</body></html>';

export function tableRows(tbl) {
  return Array.from(tbl.querySelectorAll('tr')).map((tr) => Array.from(tr.children).map((c) => String(c.innerText || '').replace(/\s+/g, ' ').trim()));
}

export async function copyTable(tbl) {
  const ok = await copyText(tableRows(tbl).map((r) => r.join('\t')).join('\n'));
  toast(ok ? 'Table copied' : 'Copy failed');
}

export function exportSheets(tbl, title) {
  const csv = '\ufeff' + tableRows(tbl).map((r) => r.map((c) => '"' + c.replace(/"/g, '""') + '"').join(',')).join('\r\n');
  saveBlob(new Blob([csv], { type: 'text/csv;charset=utf-8' }), clean(title) + '.csv');
  toast('Spreadsheet downloaded', 'Open Sheets', () => window.open('https://docs.google.com/spreadsheets/u/0/', '_blank', 'noopener'));
}

export function exportDoc(el, title) {
  saveBlob(new Blob(['\ufeff' + wrap(title, cleanClone(el).innerHTML)], { type: 'application/msword' }), clean(title) + '.doc');
  toast('Document downloaded', 'Open Docs', () => window.open('https://docs.google.com/document/u/0/', '_blank', 'noopener'));
}

export function downloadPdf(el, title) {
  const w = window.open('', '_blank');
  if (!w) { toast('Allow pop-ups to save as PDF'); return; }
  w.document.open();
  w.document.write(wrap(title, cleanClone(el).innerHTML));
  w.document.close();
  setTimeout(() => { try { w.focus(); w.print(); } catch (e) {} }, 500);
}

export function draftGmail(el, title) {
  const text = String(el.innerText || '').trim().slice(0, 1500);
  window.open('https://mail.google.com/mail/?view=cm&fs=1&su=' + encodeURIComponent(title) + '&body=' + encodeURIComponent(text), '_blank', 'noopener');
}

export function answerEl(btn) {
  const msg = btn && btn.closest ? btn.closest('[data-role="assistant"]') : null;
  if (msg) return msg.querySelector('.answer-smooth, .answer-content') || msg;
  let n = btn;
  while (n && n !== document.body) {
    const a = n.querySelector ? n.querySelector('.answer-smooth, .answer-content') : null;
    if (a) return a;
    n = n.parentElement;
  }
  return document.body;
}

export function answerItems(btn, h = {}) {
  const el = answerEl(btn);
  const title = titleOf(el, 'Stoic answer');
  return [
    { icon: 'branch', label: 'Branch in new chat', onClick: h.onBranch },
    { icon: 'listen', label: 'Listen', onClick: h.onListen },
    { icon: 'doc', label: 'Export to Docs', onClick: () => exportDoc(el, title) },
    { icon: 'mail', label: 'Draft in Gmail', onClick: () => draftGmail(el, title) },
    { icon: 'download', label: 'Download PDF', onClick: () => downloadPdf(el, title) },
    { icon: 'link', label: 'View sources', onClick: h.onSources },
    { icon: 'steps', label: 'Show thinking steps', onClick: h.onThinking }
  ].filter((x) => x.onClick);
}

export function exportExcel(tbl, title) {
  const rows = tableRows(tbl);
  const html = '<html><head><meta charset="utf-8"></head><body><table border="1">' + rows.map((r, i) => '<tr>' + r.map((c) => (i === 0 ? '<th>' : '<td>') + esc(c) + (i === 0 ? '</th>' : '</td>')).join('') + '</tr>').join('') + '</table></body></html>';
  saveBlob(new Blob(['\ufeff' + html], { type: 'application/vnd.ms-excel' }), clean(title) + '.xls');
  toast('Excel file downloaded');
}

export async function copyMarkdown(tbl) {
  const rows = tableRows(tbl);
  if (!rows.length) return;
  const line = (r) => '| ' + r.map((c) => c.replace(/\|/g, '\\|')).join(' | ') + ' |';
  const md = [line(rows[0]), '| ' + rows[0].map(() => '---').join(' | ') + ' |'].concat(rows.slice(1).map(line)).join('\n');
  toast((await copyText(md)) ? 'Markdown copied' : 'Copy failed');
}

export function tableItems(tbl, title) {
  const t = title || 'Stoic table';
  return [
    { icon: 'share', label: 'Export to Sheets', onClick: () => exportSheets(tbl, t) },
    { icon: 'sheet', label: 'Export to Excel', onClick: () => exportExcel(tbl, t) },
    { icon: 'copy', label: 'Copy', onClick: () => copyTable(tbl) },
    { icon: 'copy', label: 'Copy as Markdown', onClick: () => copyMarkdown(tbl) }
  ];
}

export function topItems(h = {}) {
  return [
    { icon: 'share', label: 'Share conversation', onClick: h.onShare },
    { icon: 'pin', label: 'Pin', onClick: h.onPin },
    { icon: 'edit', label: 'Rename', onClick: h.onRename },
    { icon: 'download', label: 'Download PDF', onClick: h.onPdf },
    { icon: 'doc', label: 'Export to Docs', onClick: h.onDocs },
    { icon: 'trash', label: 'Delete', onClick: h.onDelete }
  ].filter((x) => x.onClick);
}