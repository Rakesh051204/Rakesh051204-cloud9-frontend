import { useMemo, useState } from 'react';
import GeminiCodeBlock from './GeminiCodeBlock';

const SYM = { INR: '\u20b9', USD: '$', EUR: '\u20ac', GBP: '\u00a3' };

const CSS = `
.cc{margin:14px 0;max-width:640px;background:#0b0b0c;border:1px solid rgba(255,255,255,.08);border-radius:18px;overflow:hidden;color:#ececec;animation:ccIn .4s ease both}
.cc-h{padding:18px 20px 4px}
.cc-t{font-size:19px;font-weight:650;color:#fff;letter-spacing:-.01em}
.cc-s{font-size:13px;color:#8d8d92;margin-top:3px}
.cc-in{padding:10px 20px 4px}
.cc-f{margin:12px 0}
.cc-fl{display:flex;align-items:center;justify-content:space-between;font-size:13px;color:#b9b9bd;margin-bottom:6px;gap:10px}
.cc-num{display:flex;align-items:center;gap:6px}
.cc-n{width:112px;background:#141416;border:1px solid rgba(255,255,255,.12);border-radius:8px;color:#fff;padding:5px 8px;font-size:13.5px;text-align:right;outline:none}
.cc-n:focus{border-color:#7C83DB}
.cc-suf{font-size:12px;color:#77777c;min-width:52px}
.cc-r{width:100%;accent-color:#7C83DB}
.cc-sel{background:#141416;border:1px solid rgba(255,255,255,.12);border-radius:8px;color:#fff;padding:6px 8px;font-size:13px}
.cc-out{margin:10px 16px 16px;padding:16px;border:1px solid rgba(124,131,219,.35);border-radius:14px;background:rgba(124,131,219,.06)}
.cc-ml{font-size:11px;letter-spacing:.09em;text-transform:uppercase;color:#8d8d92}
.cc-mv{font-size:30px;font-weight:700;color:#fff;margin:2px 0 10px;letter-spacing:-.02em}
.cc-top{display:flex;align-items:center;gap:16px}
.cc-rows{flex:1;min-width:0}
.cc-row{display:flex;justify-content:space-between;gap:10px;font-size:13.5px;padding:6px 0;border-top:1px solid rgba(255,255,255,.06);color:#c4c4c8}
.cc-row b{color:#fff;font-weight:600}
.cc-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:12px}
.cc-chip{font-size:12px;padding:4px 11px;border-radius:999px;border:1px solid rgba(124,131,219,.45);color:#c3c7f5;background:rgba(124,131,219,.1)}
.cc-ch{margin-top:14px;padding-top:12px;border-top:1px solid rgba(255,255,255,.06)}
.cc-chh{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px}
.cc-seg{display:flex;gap:2px;padding:2px;border:1px solid rgba(255,255,255,.1);border-radius:9px;flex-shrink:0}
.cc-sg{background:none;border:none;color:#8d8d92;font-size:12px;padding:4px 11px;border-radius:7px;cursor:pointer}
.cc-sg.on{background:rgba(124,131,219,.25);color:#fff}
.cc-ro{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;font-size:12.5px;color:#a8a8ad;flex:1;min-width:0}
.cc-ro b{color:#fff;font-weight:600}
.cc-rt{color:#7C83DB;font-weight:700}
.cc-rtot{margin-left:auto;color:#fff;font-weight:650}
.cc-dot{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:6px}
.cc-svg{width:100%;height:auto;display:block;touch-action:pan-y;cursor:crosshair}
.cc-line{stroke-dasharray:1;stroke-dashoffset:1;animation:ccDraw 1.1s ease forwards}
.cc-fade{animation:ccFade .9s .25s ease both}
.cc-grow{transform-box:fill-box;transform-origin:50% 100%;animation:ccGrow .6s cubic-bezier(.2,.8,.2,1) both}
.cc-note{font-size:11.5px;color:#6f6f75;padding:0 20px 14px}
.cc-g{display:grid;grid-template-columns:1fr 70px 80px 26px;gap:6px;align-items:center;margin-bottom:6px}
.cc-gh{font-size:11px;letter-spacing:.08em;text-transform:uppercase;color:#77777c}
.cc-x{background:none;border:none;color:#77777c;cursor:pointer;font-size:16px}
.cc-x:hover{color:#f0a198}
.cc-add{background:transparent;border:1px solid rgba(255,255,255,.14);color:#ddd;border-radius:9px;padding:7px 14px;font-size:13px;cursor:pointer;margin-top:4px}
.cc-add:hover{background:rgba(255,255,255,.06)}
.cc-pb{height:8px;border-radius:8px;background:#1b1b22;overflow:hidden;margin:6px 0 12px}
.cc-pf{height:100%;background:linear-gradient(90deg,#7C83DB,#d6a6ff);transition:width .4s ease}
@keyframes ccIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
@keyframes ccDraw{to{stroke-dashoffset:0}}
@keyframes ccFade{from{opacity:0}to{opacity:1}}
@keyframes ccGrow{from{transform:scaleY(0)}to{transform:scaleY(1)}}
`;

const FIELDS = {
  emi: [
    { k: 'principal', l: 'Loan amount', min: 10000, max: 50000000, step: 10000, money: 1, v: 1000000 },
    { k: 'rate', l: 'Interest rate', min: 1, max: 30, step: 0.1, suf: '% / year', v: 8.5 },
    { k: 'years', l: 'Tenure', min: 1, max: 40, step: 1, suf: 'years', v: 20 },
  ],
  sip: [
    { k: 'monthly', l: 'Monthly investment', min: 500, max: 500000, step: 500, money: 1, v: 5000 },
    { k: 'rate', l: 'Expected return', min: 1, max: 30, step: 0.1, suf: '% / year', v: 12 },
    { k: 'years', l: 'Time period', min: 1, max: 40, step: 1, suf: 'years', v: 10 },
  ],
  compound: [
    { k: 'principal', l: 'Amount', min: 1000, max: 50000000, step: 1000, money: 1, v: 100000 },
    { k: 'rate', l: 'Interest rate', min: 1, max: 30, step: 0.1, suf: '% / year', v: 7 },
    { k: 'years', l: 'Time period', min: 1, max: 40, step: 1, suf: 'years', v: 10 },
    { k: 'freq', l: 'Compounded', options: [[1, 'Yearly'], [4, 'Quarterly'], [12, 'Monthly']], v: 1 },
  ],
  goal: [
    { k: 'target', l: 'Target amount', min: 10000, max: 100000000, step: 10000, money: 1, v: 1000000 },
    { k: 'rate', l: 'Expected return', min: 0, max: 30, step: 0.1, suf: '% / year', v: 8 },
    { k: 'years', l: 'Time to reach it', min: 1, max: 40, step: 1, suf: 'years', v: 5 },
  ],
};
const TITLES = { emi: 'Loan EMI calculator', sip: 'SIP growth calculator', compound: 'Compound interest calculator', goal: 'Savings goal planner', gpa: 'GPA calculator' };
const NAMES = { emi: ['Principal paid', 'Interest paid'], sip: ['Invested', 'Gains'], compound: ['You put in', 'Interest earned'], goal: ['You put in', 'Growth'] };

function parse(code) {
  const ok = (o) => (o && typeof o === 'object' && o.type ? o : null);
  try { return ok(JSON.parse(code)); } catch (e) {}
  const s = code.indexOf('{');
  const e = code.lastIndexOf('}');
  if (s >= 0 && e > s) { try { return ok(JSON.parse(code.slice(s, e + 1))); } catch (x) {} }
  return null;
}

function fmt(n, cur) {
  const r = Math.round(Number(n) || 0);
  return cur + (cur === '\u20b9' ? r.toLocaleString('en-IN') : r.toLocaleString('en-US'));
}

function calc(type, v) {
  const num = (k) => Number(v[k]) || 0;
  const years = Math.min(40, Math.max(0, Math.round(num('years'))));
  const fv = (M, i, n) => (i === 0 ? M * n : M * ((Math.pow(1 + i, n) - 1) / i) * (1 + i));
  if (type === 'emi') {
    const P = num('principal'); const n = years * 12; const i = num('rate') / 1200;
    const emi = n <= 0 ? 0 : (i === 0 ? P / n : (P * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1));
    const total = emi * n;
    const interest = Math.max(0, total - P);
    const pts = [{ a: 0, b: 0 }];
    let bal = P; let cumI = 0;
    for (let m = 1; m <= n; m++) {
      const it = bal * i; bal -= (emi - it); cumI += it;
      if (m % 12 === 0) pts.push({ a: Math.max(0, P - bal), b: cumI });
    }
    const f = total > 0 ? interest / total : 0;
    return { main: ['Monthly EMI', emi], rows: [['Principal', P], ['Total interest', interest], ['Total payment', total]], pts: pts, ring: f, chips: total > 0 ? [Math.round(f * 100) + '% of what you pay is interest'] : [] };
  }
  if (type === 'sip') {
    const M = num('monthly'); const i = num('rate') / 1200;
    const pts = [{ a: 0, b: 0 }];
    for (let y = 1; y <= years; y++) { const inv = M * y * 12; pts.push({ a: inv, b: Math.max(0, fv(M, i, y * 12) - inv) }); }
    const last = pts[pts.length - 1]; const tot = last.a + last.b;
    return { main: ['Future value', tot], rows: [['Total invested', last.a], ['Estimated gains', last.b]], pts: pts, chips: last.a > 0 ? [(tot / last.a).toFixed(1) + 'x your money'] : [] };
  }
  if (type === 'compound') {
    const P = num('principal'); const f = num('freq') || 1; const r = num('rate') / 100;
    const pts = [{ a: P, b: 0 }];
    for (let y = 1; y <= years; y++) pts.push({ a: P, b: Math.max(0, P * Math.pow(1 + r / f, f * y) - P) });
    const last = pts[pts.length - 1]; const tot = last.a + last.b;
    return { main: ['Final amount', tot], rows: [['You put in', P], ['Interest earned', last.b]], pts: pts, chips: P > 0 ? [(tot / P).toFixed(1) + 'x your money'] : [] };
  }
  const T = num('target'); const i = num('rate') / 1200; const n = years * 12;
  const need = n <= 0 ? 0 : (i === 0 ? T / n : (T * i) / ((Math.pow(1 + i, n) - 1) * (1 + i)));
  const pts = [{ a: 0, b: 0 }];
  for (let y = 1; y <= years; y++) { const put = need * y * 12; pts.push({ a: put, b: Math.max(0, fv(need, i, y * 12) - put) }); }
  return { main: ['Save every month', need], rows: [['Target', T], ['Total you put in', need * n], ['Growth earned', Math.max(0, T - need * n)]], pts: pts, chips: [] };
}

function Ring({ f }) {
  const r = 44; const c = 2 * Math.PI * r;
  const x = Math.min(1, Math.max(0, f));
  return (
    <svg width="118" height="118" viewBox="0 0 118 118" style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id="ccgR" gradientUnits="userSpaceOnUse" x1="10" y1="10" x2="108" y2="108">
          <stop offset="0%" stopColor="#9aa0ff" /><stop offset="100%" stopColor="#d6a6ff" />
        </linearGradient>
      </defs>
      <circle cx="59" cy="59" r={r} fill="none" stroke="#2a2d5c" strokeWidth="12" />
      <circle cx="59" cy="59" r={r} fill="none" stroke="url(#ccgR)" strokeWidth="12" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - x)} transform="rotate(-90 59 59)" style={{ transition: 'stroke-dashoffset .5s ease' }} />
      <text x="59" y="60" textAnchor="middle" fontSize="20" fontWeight="700" fill="#fff">{Math.round(x * 100) + '%'}</text>
      <text x="59" y="77" textAnchor="middle" fontSize="10.5" fill="#8d8d92">interest</text>
    </svg>
  );
}

function Chart({ pts, names, cur }) {
  const [mode, setMode] = useState('area');
  const [hov, setHov] = useState(null);
  if (!pts || pts.length < 2) return null;
  const W = 600; const H = 200; const PL = 6; const PR = 6; const PT = 14; const PB = 22;
  const n = pts.length;
  const step = (W - PL - PR) / (n - 1);
  const maxV = Math.max(1, ...pts.map((p) => p.a + p.b));
  const X = (i) => PL + i * step;
  const Y = (v) => PT + (H - PT - PB) * (1 - v / maxV);
  const base = H - PB;
  const smooth = (arr) => {
    let d = 'M' + arr[0][0] + ',' + arr[0][1];
    for (let i = 1; i < arr.length; i++) {
      const cx = (arr[i - 1][0] + arr[i][0]) / 2;
      d += ' C' + cx + ',' + arr[i - 1][1] + ' ' + cx + ',' + arr[i][1] + ' ' + arr[i][0] + ',' + arr[i][1];
    }
    return d;
  };
  const tot = pts.map((p, i) => [X(i), Y(p.a + p.b)]);
  const inv = pts.map((p, i) => [X(i), Y(p.a)]);
  const dT = smooth(tot);
  const dI = smooth(inv);
  const closed = (d, arr) => d + ' L' + arr[arr.length - 1][0] + ',' + base + ' L' + arr[0][0] + ',' + base + ' Z';
  const idx = hov == null ? n - 1 : hov;
  const p = pts[idx];
  const move = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const fx = ((e.clientX - r.left) / r.width) * W;
    setHov(Math.max(0, Math.min(n - 1, Math.round((fx - PL) / step))));
  };
  const labelIdx = Array.from(new Set([0, Math.floor((n - 1) / 2), n - 1]));
  const ch = H - PT - PB;
  const bar = (q, i) => {
    if (i === 0) return null;
    const bw = Math.max(2, step * 0.6);
    const x = X(i) - bw / 2;
    const ha = (q.a / maxV) * ch; const hb = (q.b / maxV) * ch;
    const o = idx === i ? 1 : 0.8;
    return (
      <g key={i} className="cc-grow" style={{ animationDelay: (i * 0.025) + 's' }}>
        <rect x={x} y={base - ha - hb} width={bw} height={Math.max(0, hb)} rx="2" fill="url(#ccgB)" opacity={o} />
        <rect x={x} y={base - ha} width={bw} height={Math.max(0, ha)} fill="#3b3f78" opacity={o} />
      </g>
    );
  };
  return (
    <div className="cc-ch">
      <div className="cc-chh">
        <div className="cc-ro">
          <span className="cc-rt">{idx === 0 ? 'Start' : 'Year ' + idx}</span>
          <span><i className="cc-dot" style={{ background: '#3b3f78' }} />{names[0]} <b>{fmt(p.a, cur)}</b></span>
          <span><i className="cc-dot" style={{ background: '#7C83DB' }} />{names[1]} <b>{fmt(p.b, cur)}</b></span>
          <span className="cc-rtot">{fmt(p.a + p.b, cur)}</span>
        </div>
        <div className="cc-seg">
          {['area', 'bars'].map((m) => (
            <button key={m} type="button" className={'cc-sg' + (mode === m ? ' on' : '')} onClick={() => setMode(m)}>{m === 'area' ? 'Area' : 'Bars'}</button>
          ))}
        </div>
      </div>
      <svg key={mode} className="cc-svg" viewBox={'0 0 ' + W + ' ' + H} onPointerMove={move} onPointerLeave={() => setHov(null)}>
        <defs>
          <linearGradient id="ccgA" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#7C83DB" stopOpacity=".55" /><stop offset="100%" stopColor="#7C83DB" stopOpacity="0" /></linearGradient>
          <linearGradient id="ccgL" gradientUnits="userSpaceOnUse" x1={PL} y1="0" x2={W - PR} y2="0"><stop offset="0%" stopColor="#9aa0ff" /><stop offset="100%" stopColor="#d6a6ff" /></linearGradient>
          <linearGradient id="ccgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a9aeff" /><stop offset="100%" stopColor="#6a70d0" /></linearGradient>
          <filter id="ccGlow" filterUnits="userSpaceOnUse" x="0" y="0" width={W} height={H}>
            <feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>
        {[0.25, 0.5, 0.75, 1].map((f) => (
          <line key={f} x1={PL} x2={W - PR} y1={PT + ch * (1 - f)} y2={PT + ch * (1 - f)} stroke="rgba(255,255,255,.06)" />
        ))}
        {mode === 'area' ? (
          <g>
            <path className="cc-fade" d={closed(dT, tot)} fill="url(#ccgA)" />
            <path className="cc-fade" d={closed(dI, inv)} fill="rgba(59,63,120,.55)" />
            <path d={dI} fill="none" stroke="#5560b8" strokeWidth="1.5" strokeDasharray="4 4" />
            <path className="cc-line" pathLength="1" d={dT} fill="none" stroke="url(#ccgL)" strokeWidth="3" strokeLinecap="round" filter="url(#ccGlow)" />
          </g>
        ) : (
          <g>{pts.map(bar)}</g>
        )}
        {hov != null ? <line x1={X(idx)} x2={X(idx)} y1={PT} y2={base} stroke="rgba(255,255,255,.25)" /> : null}
        {mode === 'area' ? (
          <g>
            <circle cx={X(idx)} cy={Y(p.a)} r="3.5" fill="#3b3f78" stroke="#9aa0ff" strokeWidth="1.5" />
            <circle cx={X(idx)} cy={Y(p.a + p.b)} r="5" fill="#fff" stroke="#7C83DB" strokeWidth="2.5" />
          </g>
        ) : null}
        {labelIdx.map((i, k) => (
          <text key={i} x={X(i)} y={H - 6} fontSize="11" fill="#6f6f75" textAnchor={k === 0 ? 'start' : i === n - 1 ? 'end' : 'middle'}>{i === 0 ? 'Start' : 'Year ' + i}</text>
        ))}
      </svg>
    </div>
  );
}

function Field({ f, val, max, set, cur }) {
  if (f.options) {
    return (
      <div className="cc-f">
        <div className="cc-fl"><span>{f.l}</span>
          <select className="cc-sel" value={val} onChange={(e) => set(Number(e.target.value))}>
            {f.options.map((o) => <option key={o[0]} value={o[0]}>{o[1]}</option>)}
          </select>
        </div>
      </div>
    );
  }
  return (
    <div className="cc-f">
      <div className="cc-fl"><span>{f.l}</span>
        <span className="cc-num">
          {f.money ? <span className="cc-suf" style={{ minWidth: 0 }}>{cur}</span> : null}
          <input className="cc-n" type="number" value={val} min={f.min} step={f.step} onChange={(e) => set(parseFloat(e.target.value) || 0)} />
          {f.suf ? <span className="cc-suf">{f.suf}</span> : null}
        </span>
      </div>
      <input className="cc-r" type="range" min={f.min} max={Math.max(max, f.min + f.step)} step={f.step} value={Math.min(Math.max(val, f.min), max)} onChange={(e) => set(parseFloat(e.target.value))} />
    </div>
  );
}

function Gpa({ data }) {
  const scale = Number(data.values && data.values.scale) || 10;
  const start = Array.isArray(data.courses) && data.courses.length
    ? data.courses.map((c) => ({ n: String(c.name || c.n || ''), c: Number(c.credits || c.c) || 3, g: Number(c.grade || c.g) || 0 }))
    : [{ n: 'Course 1', c: 4, g: 0 }, { n: 'Course 2', c: 4, g: 0 }, { n: 'Course 3', c: 3, g: 0 }, { n: 'Course 4', c: 3, g: 0 }];
  const [rows, setRows] = useState(start);
  const upd = (i, k, v) => setRows(rows.map((r, j) => (j === i ? Object.assign({}, r, { [k]: v }) : r)));
  const cr = rows.reduce((a, r) => a + (Number(r.c) || 0), 0);
  const pts = rows.reduce((a, r) => a + (Number(r.c) || 0) * (Number(r.g) || 0), 0);
  const gpa = cr > 0 ? pts / cr : 0;
  const pct = (gpa / scale) * 100;
  const band = pct >= 85 ? 'Excellent' : pct >= 70 ? 'Very good' : pct >= 55 ? 'Good' : 'Keep going';
  return (
    <>
      <div className="cc-in">
        <div className="cc-g"><span className="cc-gh">Course</span><span className="cc-gh">Credits</span><span className="cc-gh">{'Grade /' + scale}</span><span /></div>
        {rows.map((r, i) => (
          <div className="cc-g" key={i}>
            <input className="cc-n" style={{ width: '100%', textAlign: 'left' }} value={r.n} onChange={(e) => upd(i, 'n', e.target.value)} />
            <input className="cc-n" style={{ width: '100%' }} type="number" min="0" value={r.c} onChange={(e) => upd(i, 'c', parseFloat(e.target.value) || 0)} />
            <input className="cc-n" style={{ width: '100%' }} type="number" min="0" max={scale} step="0.1" value={r.g} onChange={(e) => upd(i, 'g', Math.min(scale, parseFloat(e.target.value) || 0))} />
            <button type="button" className="cc-x" onClick={() => setRows(rows.filter((x, j) => j !== i))} aria-label="Remove">{'\u00d7'}</button>
          </div>
        ))}
        <button type="button" className="cc-add" onClick={() => setRows(rows.concat([{ n: 'Course ' + (rows.length + 1), c: 3, g: 0 }]))}>Add course</button>
      </div>
      <div className="cc-out">
        <div className="cc-ml">Your GPA</div>
        <div className="cc-mv">{gpa.toFixed(2) + ' / ' + scale}</div>
        <div className="cc-pb"><div className="cc-pf" style={{ width: Math.min(100, Math.max(0, pct)) + '%' }} /></div>
        <div className="cc-row"><span>Total credits</span><b>{cr}</b></div>
        <div className="cc-row"><span>Percentage (approx.)</span><b>{pct.toFixed(1) + '%'}</b></div>
        <div className="cc-chips"><span className="cc-chip">{band}</span></div>
      </div>
    </>
  );
}

function init(data) {
  const fields = data && FIELDS[String(data.type).toLowerCase()];
  const vals = {};
  if (fields) {
    fields.forEach((f) => {
      const raw = data.values ? data.values[f.k] : null;
      const x = raw == null ? NaN : Number(raw);
      vals[f.k] = (isFinite(x) && (x > 0 || (f.k === 'rate' && x === 0))) ? x : f.v;
    });
  }
  return vals;
}

export default function CalcCard({ code = '' }) {
  const data = useMemo(() => parse(code), [code]);
  const [vals, setVals] = useState(() => init(data));
  const maxes = useMemo(() => {
    const m = {};
    const fl = data && FIELDS[String(data.type).toLowerCase()];
    const start = init(data);
    if (fl) fl.forEach((f) => { if (!f.options) m[f.k] = Math.min(f.max, Math.max(f.v * 4, (start[f.k] || 0) * 3)); });
    return m;
  }, [data]);
  if (!data) return <GeminiCodeBlock language="json" code={code} />;

  const type = String(data.type).toLowerCase();
  const cur = SYM[String(data.cur || 'INR').toUpperCase()] || SYM.INR;
  const title = String(data.title || TITLES[type] || 'Calculator');

  if (type === 'gpa') {
    return (
      <div className="cc"><style>{CSS}</style>
        <div className="cc-h"><div className="cc-t">{title}</div>{data.note ? <div className="cc-s">{String(data.note)}</div> : null}</div>
        <Gpa data={data} />
      </div>
    );
  }
  const fields = FIELDS[type];
  if (!fields) return <GeminiCodeBlock language="json" code={code} />;
  const v = Object.keys(vals).length ? vals : init(data);
  const out = calc(type, v);
  return (
    <div className="cc"><style>{CSS}</style>
      <div className="cc-h"><div className="cc-t">{title}</div>{data.note ? <div className="cc-s">{String(data.note)}</div> : null}</div>
      <div className="cc-in">
        {fields.map((f) => <Field key={f.k} f={f} val={v[f.k]} max={maxes[f.k] || f.max} cur={cur} set={(x) => setVals(Object.assign({}, v, { [f.k]: x }))} />)}
      </div>
      <div className="cc-out">
        <div className="cc-ml">{out.main[0]}</div>
        <div className="cc-mv">{fmt(out.main[1], cur)}</div>
        <div className="cc-top">
          {out.ring != null ? <Ring f={out.ring} /> : null}
          <div className="cc-rows">
            {out.rows.map((r, i) => <div className="cc-row" key={i}><span>{r[0]}</span><b>{fmt(r[1], cur)}</b></div>)}
          </div>
        </div>
        {out.chips.length ? <div className="cc-chips">{out.chips.map((c, i) => <span className="cc-chip" key={i}>{c}</span>)}</div> : null}
        <Chart pts={out.pts} names={NAMES[type]} cur={cur} />
      </div>
      <div className="cc-note">Estimates for planning only, not financial advice. Move over the chart to see each year.</div>
    </div>
  );
}