import { useState, useRef } from 'react';

const icon = (d) => 'https://www.google.com/s2/favicons?sz=128&domain=' + d;
const UP = '#16a34a';
const DOWN = '#dc2626';
const CSS = `
.sc-co .sc-link>a{color:inherit;font-weight:400;text-decoration:underline;text-decoration-color:rgba(128,128,128,.6)}
.sc-co .sc-link>a:hover{color:#2563eb}
.sc-co .sc-pop{width:max-content;max-width:480px;left:-80px;gap:12px;padding:10px 16px;border-radius:16px;border:1px solid rgba(128,128,128,.25);box-shadow:0 8px 28px rgba(0,0,0,.16)}
.sc-co .sc-pop a{max-width:320px;overflow:hidden;text-overflow:ellipsis;text-decoration:underline;color:inherit}
.sc-co .sc-pop button{flex-shrink:0}
.sc-co>img{cursor:zoom-in}
.sc-zoom{border:0;border-radius:20px;padding:24px;background:#fff;color:#111;text-align:center;box-shadow:0 20px 70px rgba(0,0,0,.3)}
.sc-zoom::backdrop{background:rgba(0,0,0,.35);backdrop-filter:blur(8px)}
.sc-zoom img{display:block;width:min(360px,70vw);height:min(360px,70vw);object-fit:contain;padding:40px;box-sizing:border-box}
.sc-card-fix{}div.sc-grid{grid-template-columns:repeat(3,minmax(0,1fr));column-gap:32px;margin-top:8px}div.sc-grid>div{min-height:46px;align-items:center}div.sc-grid+p{margin:20px 0}@media(max-width:640px){div.sc-grid{grid-template-columns:1fr}}
div.sc-co{align-items:flex-start;gap:18px;margin:18px 0;font-size:16px;line-height:1.8}
.sc-co .sc-pop{border:1px solid rgba(128,128,128,.45);animation:sc-in .18s ease}
.sc-co .sc-pop button{position:relative}
.sc-co .sc-pop button:hover::after{content:"Copy";position:absolute;bottom:130%;left:50%;transform:translateX(-50%);background:#555;color:#fff;font-size:13px;line-height:1.2;padding:6px 10px;border-radius:9px}
.sc-table{width:100%;border-collapse:collapse;margin:8px 0 14px}
.sc-table td{padding:10px 0;border-bottom:1px solid rgba(128,128,128,.25)}
.sc-table td+td{text-align:right}
.sc-table tr:first-child{font-weight:700}
.sc-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:0 24px}
.sc-grid div{display:flex;justify-content:space-between;padding:8px 0;border-bottom:1px solid rgba(128,128,128,.25)}
.sc-co{display:flex;gap:16px;align-items:center;margin:14px 0;line-height:1.7}
.sc-co>img{width:72px;height:72px;border-radius:14px;background:#fff;padding:12px;box-sizing:border-box;border:1px solid rgba(128,128,128,.25)}
.sc-link{position:relative;display:inline-block}
.sc-link>a{color:#2563eb;font-weight:600;text-decoration:underline;text-underline-offset:4px}
.sc-pop{display:none;position:absolute;bottom:100%;left:0;gap:8px;align-items:center;white-space:nowrap;background:#fff;color:#111;border-radius:12px;padding:8px 12px;box-shadow:0 4px 18px rgba(0,0,0,.18);font-size:14px;z-index:5}
.sc-pop img{width:18px;height:18px}
.sc-link:hover .sc-pop,.sc-link:focus-within .sc-pop{display:flex}
.sc-line{stroke-dasharray:1;stroke-dashoffset:1;animation:sc-draw 2.8s ease-out forwards}
.sc-fade{opacity:0;animation:sc-in 1s ease 2.2s forwards}
@keyframes sc-draw{to{stroke-dashoffset:0}}
@keyframes sc-in{to{opacity:1}}
.sc-row{display:flex;gap:12px;align-items:center;padding:10px 0;text-decoration:none;color:inherit;border-top:1px solid rgba(128,128,128,.25)}
.sc-row img{width:40px;height:40px;border-radius:10px;background:#fff;padding:6px;box-sizing:border-box}
`;

export default function StockCard({ data }) {
  const series = data?.series || {};
  const [range, setRange] = useState('1Y');
  const [hover, setHover] = useState(null);
  const [big, setBig] = useState(false);
  const box = useRef(null);
  const dlg = useRef(null);
  if (!data?.price) return null;

  const pts = series[range] || [];
  const cur = data.cur || '';
  const money = (v) => cur + Number(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  const date = (t) => new Date(t * 1000).toLocaleString('en-US', range === '1D' || range === '5D'
    ? { timeZone: 'UTC', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }
    : { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });

  const vals = pts.map((p) => p[1]);
  const lo = Math.min(...vals);
  const hi = Math.max(...vals);
  const x = (i) => (pts.length > 1 ? (i / (pts.length - 1)) * 1000 : 500);
  const y = (v) => 270 - ((v - lo) / (hi - lo || 1)) * 240;
  const line = vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
  const first = range === '1D' ? data.prev : vals[0];
  const shown = hover != null && pts[hover] ? pts[hover][1] : data.price;
  const diff = shown - (first ?? data.prev);
  const color = diff >= 0 ? UP : DOWN;
  const host = data.site ? data.site.replace(/^(ir|investor|investors)\./, '').split('/')[0] : 'finance.yahoo.com';
  const s = encodeURIComponent(data.symbol);
  const opt = (v) => (v ? money(v) : '-');
  const inverted = typeof window !== 'undefined' && [document.documentElement, document.body].some((el) => getComputedStyle(el).filter.includes('invert'));
  const co = data.name.split(',')[0];
  const sites = data.site ? [
    [co, 'Official site of ' + co + ': products and company news.', 'Company website', 'https://' + host],
    [co + ' investors', 'Earnings reports, filings and shareholder updates.', 'Investor website', 'https://' + data.site],
  ] : [];

  const move = (e) => {
    const r = box.current.getBoundingClientRect();
    const f = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    setHover(Math.round(f * (pts.length - 1)));
  };

  const pct = (v, px, top) => ({ position: 'absolute', left: px / 10 + '%', top: (top / 300) * 100 + '%', transform: `translate(-${px / 10}%, -50%)`, fontSize: 15, fontWeight: 700, whiteSpace: 'nowrap', pointerEvents: 'none', color: v });

  const chart = (
    <div>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 4, margin: '10px 0' }}>
        {['1D', '5D', '1M', '6M', 'YTD', '1Y', '5Y', 'MAX'].filter((k) => series[k]?.length > 1).map((k) => (
          <button key={k} type="button" onClick={(e) => { e.stopPropagation(); setRange(k); setHover(null); }}
            style={{ border: 0, borderRadius: 20, padding: '7px 15px', fontSize: 16, fontWeight: 600, cursor: 'pointer', color: k === range ? (inverted ? '#000' : '#fff') : 'inherit', background: k === range ? (inverted ? '#fff' : '#000') : 'transparent' }}>{k}</button>
        ))}
      </div>
      <div style={{ fontSize: 17, minHeight: 26, color }}>
        {hover != null && pts[hover] ? <b>{money(shown)} on {date(pts[hover][0])} </b> : null}
        {first ? <span>{(diff >= 0 ? '+' : '-') + money(Math.abs(diff))} ({((diff / first) * 100).toFixed(2)}%)</span> : null}
      </div>
      {pts.length > 1 && (
        <>
          <div ref={box} onPointerMove={move} onPointerDown={move} onPointerLeave={() => setHover(null)}
            style={{ position: 'relative', height: big ? '60vh' : 280, touchAction: 'pan-y', cursor: 'crosshair', margin: '14px 0 14px 46px' }}>
            <svg key={range + big} viewBox="0 0 1000 300" preserveAspectRatio="none" width="100%" height="100%">
              {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2="1000" y1={30 + i * 80} y2={30 + i * 80} stroke="rgba(128,128,128,.22)" vectorEffect="non-scaling-stroke" />)}
              <path className="sc-fade" d={line + ' L1000 300 L0 300 Z'} fill={color} fillOpacity="0.12" />
              <path className="sc-line" d={line} pathLength="1" fill="none" stroke={color} strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
              {hover != null && <line x1={x(hover)} x2={x(hover)} y1="0" y2="300" stroke="gray" strokeDasharray="4" vectorEffect="non-scaling-stroke" />}
            </svg>
            <div className="sc-fade" style={{ position: 'static' }}>
              <span style={pct(UP, x(vals.indexOf(hi)), 12)}>{'\u25B2'} High {money(hi)}</span>
              <span style={pct(DOWN, x(vals.indexOf(lo)), 292)}>{'\u25BC'} Low {money(lo)}</span>
            </div>
            {[0, 1, 2, 3].map((i) => <span key={i} style={{ position: 'absolute', right: '100%', marginRight: 6, top: ((30 + i * 80) / 300) * 100 + '%', transform: 'translateY(-50%)', fontSize: 14, opacity: 0.7 }}>{Math.round(hi - (i / 3) * (hi - lo))}</span>)}
            {hover != null && pts[hover] && <span style={{ position: 'absolute', left: x(hover) / 10 + '%', top: (y(shown) / 300) * 100 + '%', width: 11, height: 11, borderRadius: 9, background: color, transform: 'translate(-50%,-50%)' }} />}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15, opacity: 0.75 }}>
            <span>{date(pts[0][0])}</span><span>{date(pts[Math.floor(pts.length / 2)][0])}</span><span>{date(pts[pts.length - 1][0])}</span>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div style={{ margin: '8px 0 18px' }}>
      <style>{CSS}</style>
      <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
        <img src={icon(host)} alt="" style={{ width: 54, height: 54, borderRadius: 12, background: '#fff', padding: 7, boxSizing: 'border-box', border: '1px solid rgba(128,128,128,.3)' }} />
        <div style={{ fontSize: 18, fontWeight: 700 }}>{data.name} ({data.symbol})</div>
      </div>
      <div style={{ fontSize: 40, fontWeight: 500, marginTop: 8 }}>{money(data.price)}</div>
      <div style={{ fontSize: 16, color: data.price >= data.prev ? UP : DOWN }}>
        {(data.price >= data.prev ? '+' : '-') + money(Math.abs(data.price - data.prev)) + ' (' + Math.abs(((data.price - data.prev) / data.prev) * 100).toFixed(2) + '%) on ' + data.asOf}
      </div>
      {chart}
      <button type="button" onClick={() => { setHover(null); setBig(!big); }} style={{ fontSize: 15, padding: '7px 14px', borderRadius: 10, border: '1px solid rgba(128,128,128,.4)', background: 'transparent', color: 'inherit', cursor: 'pointer', margin: '10px 0' }}>{big ? 'Smaller chart' : 'Larger chart'}</button>
      <div className="sc-grid">
        {[['Open', opt(data.open)], ['High', opt(data.dayHigh)], ['Low', opt(data.dayLow)], ['Prev close', opt(data.prev)], ['52-wk high', opt(data.high52)], ['52-wk low', opt(data.low52)], ['Volume', data.volume ? data.volume.toLocaleString('en-US') : '-'], ['Exchange', data.exchange], ['Currency', data.currency]].map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
      </div>
      {data.inr && <p><b>In Indian rupees:</b> {data.inr}</p>}
      <dialog ref={dlg} className="sc-zoom" onClick={() => dlg.current.close()}>
        <div style={{ textAlign: 'right', fontSize: 26, cursor: 'pointer' }}>{'\u00D7'}</div>
        <img src={icon(host)} alt={co} />
        <a href={'https://' + host} target="_blank" rel="noreferrer" style={{ color: '#111' }} onClick={(e) => e.stopPropagation()}>{host} {'\u2197'}</a>
      </dialog>
      {sites.length > 0 && <div style={{ fontWeight: 700, fontSize: 18, margin: '18px 0 8px' }}>Company websites</div>}
      {sites.map(([title, text, label, url]) => (
        <div key={url} className="sc-co">
          <img src={icon(host)} alt="" onClick={() => dlg.current.showModal()} />
          <div>
            <b>{title}</b> <span style={{ fontSize: 12, padding: '2px 8px', borderRadius: 20, background: 'rgba(128,128,128,.18)' }}>{label === 'Company website' ? 'Official' : 'Investors'}</span><br />{text}<br />
            <span className="sc-link">
              <a href={url} target="_blank" rel="noreferrer">{label}</a>
              <span className="sc-pop" style={inverted ? { background: '#000', color: '#eee' } : undefined}>
                <img src={icon(host)} alt="" />
                <a href={url} target="_blank" rel="noreferrer">{url}</a>
                <button type="button" onClick={() => navigator.clipboard.writeText(url)} title="Copy link" style={{ border: 0, background: 'transparent', color: 'inherit', cursor: 'pointer', fontSize: 18 }}>{'\u29C9'}</button>
              </span>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}