import { useMemo, useState } from 'react';
import GeminiCodeBlock from './GeminiCodeBlock';

const ACC = '#7C83DB';

const CSS = `
.pl{margin:14px 0;max-width:720px;background:#0b0b0c;border:1px solid rgba(255,255,255,.08);border-radius:18px;overflow:hidden;color:#ececec;animation:plIn .4s ease both}
.pl-head{display:flex;align-items:center;gap:16px;padding:18px 20px 6px}
.pl-ht{flex:1;min-width:0}
.pl-title{font-size:19px;font-weight:650;letter-spacing:-.01em;color:#fff}
.pl-sub{font-size:13px;color:#8d8d92;margin-top:3px}
.pl-stats{display:flex;gap:8px;padding:12px 20px 4px;flex-wrap:wrap}
.pl-stat{padding:7px 12px;border:1px solid rgba(255,255,255,.08);border-radius:10px;background:rgba(255,255,255,.02)}
.pl-stat b{display:block;font-size:14px;color:#fff;font-weight:600}
.pl-stat span{font-size:11px;color:#8d8d92;text-transform:uppercase;letter-spacing:.06em}
.pl-tabs{display:flex;gap:4px;padding:10px 14px 0;border-bottom:1px solid rgba(255,255,255,.07);overflow-x:auto}
.pl-tab{background:none;border:none;color:#8d8d92;font-size:13.5px;padding:9px 12px;cursor:pointer;position:relative;white-space:nowrap}
.pl-tab:hover{color:#ddd}
.pl-tab.on{color:#fff}
.pl-tab.on:after{content:"";position:absolute;left:10px;right:10px;bottom:-1px;height:2px;border-radius:2px;background:#7C83DB}
.pl-body{padding:14px 16px 18px}
.pl-weeks{display:flex;gap:6px;margin-bottom:10px;flex-wrap:wrap}
.pl-wk{background:transparent;border:1px solid rgba(255,255,255,.1);color:#a8a8ad;border-radius:999px;padding:5px 13px;font-size:12.5px;cursor:pointer}
.pl-wk.on{background:rgba(124,131,219,.16);border-color:#7C83DB;color:#fff}
.pl-note{font-size:13px;color:#a8a8ad;margin:2px 2px 12px}
.pl-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px}
.pl-day{border:1px solid rgba(255,255,255,.08);border-radius:14px;padding:12px 13px;background:rgba(255,255,255,.018);animation:plIn .35s ease both}
.pl-day.done{border-color:rgba(124,131,219,.45)}
.pl-dh{display:flex;align-items:baseline;gap:8px;margin-bottom:8px}
.pl-dn{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#7C83DB;font-weight:700}
.pl-dt{font-size:13.5px;font-weight:600;color:#fff;flex:1}
.pl-dc{font-size:11px;color:#77777c}
.pl-it{display:flex;gap:9px;align-items:flex-start;width:100%;background:none;border:none;text-align:left;padding:5px 0;cursor:pointer;color:#d6d6d2;font-size:13.5px;line-height:1.4}
.pl-it:hover .pl-bx{border-color:#7C83DB}
.pl-bx{flex:0 0 17px;width:17px;height:17px;margin-top:1px;border:1.5px solid #4a4a50;border-radius:50%;display:flex;align-items:center;justify-content:center;transition:all .2s}
.pl-it.on .pl-bx{background:#7C83DB;border-color:#7C83DB}
.pl-it.on .pl-tx{color:#6f6f75;text-decoration:line-through}
.pl-dd{display:block;font-size:12px;color:#85858a;margin-top:1px}
.pl-sec{margin-bottom:14px}
.pl-sh{font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#7C83DB;font-weight:700;margin:0 0 4px}
.pl-tbl{width:100%;border-collapse:collapse;font-size:13.5px}
.pl-tbl th{text-align:left;color:#8d8d92;font-weight:600;font-size:12px;padding:8px 10px;border-bottom:1px solid rgba(255,255,255,.1)}
.pl-tbl td{padding:9px 10px;border-bottom:1px solid rgba(255,255,255,.05);color:#d6d6d2}
.pl-foot{display:flex;justify-content:flex-end;padding:0 16px 12px}
.pl-rs{background:none;border:none;color:#6f6f75;font-size:12px;cursor:pointer}
.pl-rs:hover{color:#ddd}
@keyframes plIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
`;

function parsePlan(code) {
  const ok = (o) => (o && typeof o === 'object' && Array.isArray(o.tabs) ? o : null);
  try { return ok(JSON.parse(code)); } catch (e) {}
  const s = code.indexOf('{');
  const e = code.lastIndexOf('}');
  if (s >= 0 && e > s) { try { return ok(JSON.parse(code.slice(s, e + 1))); } catch (x) {} }
  return null;
}

function hash(s) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return String(h >>> 0);
}

function item(x) {
  if (x && typeof x === 'object') return { t: String(x.t || x.text || ''), d: String(x.d || x.detail || '') };
  return { t: String(x == null ? '' : x), d: '' };
}

function loadChecks(k) {
  try { return JSON.parse(localStorage.getItem(k) || '{}') || {}; } catch (e) { return {}; }
}
function saveChecks(k, v) {
  try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
}

function norm(plan) {
  const tabs = plan && Array.isArray(plan.tabs) ? plan.tabs : [];
  return tabs.map((tb, ti) => {
    const kind = String(tb.kind || (tb.weeks ? 'weeks' : tb.rows ? 'table' : tb.sections || tb.items ? 'list' : 'days')).toLowerCase();
    const mkItems = (arr, base) => (Array.isArray(arr) ? arr : []).map((x, ii) => Object.assign(item(x), { id: base + '.' + ii }));
    const mkDays = (days, base) => (Array.isArray(days) ? days : []).map((d, di) => ({ day: String(d.day || d.name || ''), title: String(d.title || ''), items: mkItems(d.items, base + '.' + di) }));
    const out = { name: String(tb.name || 'Plan'), kind: kind, groups: [], cols: [], rows: [] };
    if (kind === 'weeks') {
      out.groups = (Array.isArray(tb.weeks) ? tb.weeks : []).map((w, gi) => ({ label: String(w.label || 'Week ' + (gi + 1)), note: String(w.note || ''), days: mkDays(w.days, ti + '.' + gi), sections: [] }));
    } else if (kind === 'table') {
      out.cols = (Array.isArray(tb.cols) ? tb.cols : []).map(String);
      out.rows = (Array.isArray(tb.rows) ? tb.rows : []).map((r) => (Array.isArray(r) ? r : []).map(String));
    } else if (kind === 'list') {
      const secs = Array.isArray(tb.sections) ? tb.sections : (tb.items ? [{ heading: '', items: tb.items }] : []);
      out.groups = [{ label: '', note: String(tb.note || ''), days: [], sections: secs.map((s, si) => ({ heading: String(s.heading || ''), items: mkItems(s.items, ti + '.0.s' + si) })) }];
    } else {
      out.groups = [{ label: '', note: String(tb.note || ''), days: mkDays(tb.days, ti + '.0'), sections: [] }];
    }
    return out;
  });
}

function Ring({ pct }) {
  const r = 20;
  const c = 2 * Math.PI * r;
  return (
    <svg width="52" height="52" viewBox="0 0 52 52">
      <circle cx="26" cy="26" r={r} fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="3" />
      <circle cx="26" cy="26" r={r} fill="none" stroke={ACC} strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 26 26)" style={{ transition: 'stroke-dashoffset .5s ease' }} />
      <text x="26" y="30" textAnchor="middle" fontSize="12" fontWeight="600" fill="#ececec">{pct + '%'}</text>
    </svg>
  );
}

function Item({ it, on, toggle }) {
  return (
    <button type="button" className={'pl-it' + (on ? ' on' : '')} onClick={toggle}>
      <span className="pl-bx">
        {on ? <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#0b0b0c" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg> : null}
      </span>
      <span className="pl-tx">{it.t}{it.d ? <span className="pl-dd">{it.d}</span> : null}</span>
    </button>
  );
}

export default function PlanCard({ code = '' }) {
  const plan = useMemo(() => parsePlan(code), [code]);
  const tabs = useMemo(() => norm(plan), [plan]);
  const skey = useMemo(() => 'stoic_plan_' + hash(String(plan && plan.title) + tabs.map((t) => t.name).join('|')), [plan, tabs]);
  const [ti, setTi] = useState(0);
  const [wk, setWk] = useState({});
  const [checks, setChecks] = useState(() => loadChecks(skey));

  if (!plan || tabs.length === 0) return <GeminiCodeBlock language="json" code={code} />;

  const ids = [];
  tabs.forEach((t) => t.groups.forEach((g) => {
    g.days.forEach((d) => d.items.forEach((i) => ids.push(i.id)));
    g.sections.forEach((s) => s.items.forEach((i) => ids.push(i.id)));
  }));
  const done = ids.filter((id) => checks[id]).length;
  const pct = ids.length ? Math.round((done / ids.length) * 100) : 0;
  const tab = tabs[Math.min(ti, tabs.length - 1)];
  const gi = tab.groups.length ? Math.min(wk[ti] || 0, tab.groups.length - 1) : 0;
  const g = tab.groups[gi];
  const stats = Array.isArray(plan.stats) ? plan.stats.slice(0, 4) : [];

  const toggle = (id) => {
    const n = Object.assign({}, checks);
    if (n[id]) delete n[id]; else n[id] = 1;
    setChecks(n);
    saveChecks(skey, n);
  };
  const reset = () => { setChecks({}); saveChecks(skey, {}); };

  return (
    <div className="pl">
      <style>{CSS}</style>
      <div className="pl-head">
        <div className="pl-ht">
          <div className="pl-title">{String(plan.title || 'Your plan')}</div>
          {plan.subtitle ? <div className="pl-sub">{String(plan.subtitle)}</div> : null}
        </div>
        {ids.length > 0 ? <Ring pct={pct} /> : null}
      </div>
      {stats.length > 0 ? (
        <div className="pl-stats">
          {stats.map((s, i) => (
            <div className="pl-stat" key={i}><b>{String(s.value)}</b><span>{String(s.label)}</span></div>
          ))}
        </div>
      ) : null}
      <div className="pl-tabs">
        {tabs.map((t, i) => (
          <button key={i} type="button" className={'pl-tab' + (i === ti ? ' on' : '')} onClick={() => setTi(i)}>{t.name}</button>
        ))}
      </div>
      <div className="pl-body" key={ti + '.' + gi}>
        {tab.kind === 'weeks' && tab.groups.length > 1 ? (
          <div className="pl-weeks">
            {tab.groups.map((w, i) => (
              <button key={i} type="button" className={'pl-wk' + (i === gi ? ' on' : '')} onClick={() => setWk(Object.assign({}, wk, { [ti]: i }))}>{w.label}</button>
            ))}
          </div>
        ) : null}
        {g && g.note ? <div className="pl-note">{g.note}</div> : null}
        {tab.kind === 'table' ? (
          <div style={{ overflowX: 'auto' }}>
            <table className="pl-tbl">
              <thead><tr>{tab.cols.map((c, i) => <th key={i}>{c}</th>)}</tr></thead>
              <tbody>{tab.rows.map((r, ri) => <tr key={ri}>{r.map((c, ci) => <td key={ci}>{c}</td>)}</tr>)}</tbody>
            </table>
          </div>
        ) : null}
        {g && g.days.length > 0 ? (
          <div className="pl-grid">
            {g.days.map((d, di) => {
              const n = d.items.filter((i) => checks[i.id]).length;
              const all = d.items.length > 0 && n === d.items.length;
              return (
                <div key={di} className={'pl-day' + (all ? ' done' : '')} style={{ animationDelay: (di * 0.04) + 's' }}>
                  <div className="pl-dh">
                    {d.day ? <span className="pl-dn">{d.day}</span> : null}
                    <span className="pl-dt">{d.title}</span>
                    <span className="pl-dc">{n + '/' + d.items.length}</span>
                  </div>
                  {d.items.map((it) => <Item key={it.id} it={it} on={!!checks[it.id]} toggle={() => toggle(it.id)} />)}
                </div>
              );
            })}
          </div>
        ) : null}
        {g && g.sections.length > 0 ? g.sections.map((s, si) => (
          <div className="pl-sec" key={si}>
            {s.heading ? <div className="pl-sh">{s.heading}</div> : null}
            {s.items.map((it) => <Item key={it.id} it={it} on={!!checks[it.id]} toggle={() => toggle(it.id)} />)}
          </div>
        )) : null}
      </div>
      {ids.length > 0 && done > 0 ? <div className="pl-foot"><button type="button" className="pl-rs" onClick={reset}>Reset ticks</button></div> : null}
    </div>
  );
}