import { useRef, useState } from 'react'
import { Download, Printer } from 'lucide-react'

const COLORS = ['#7C83DB', '#5fbb7a', '#e8a765']
const W = 640
const H = 320

function niceStep(r) {
  const p = Math.pow(10, Math.floor(Math.log10(r)))
  const f = r / p
  return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p
}

function fmt(v) {
  const a = Math.abs(v)
  if (a >= 1000000) return (Math.round(v / 100000) / 10) + 'M'
  if (a >= 10000) return (Math.round(v / 100) / 10) + 'k'
  return String(Math.round(v * 100) / 100)
}

export default function ChartCard({ code }) {
  const ref = useRef(null)
  const [big, setBig] = useState(false)
  let d = null
  try { d = JSON.parse(code) } catch (e) { d = null }
  const labels = d && Array.isArray(d.labels) ? d.labels.map((x) => String(x)).slice(0, 8) : []
  const series = d && Array.isArray(d.series)
    ? d.series.slice(0, 3).map((s) => ({ name: String((s && s.name) || '').slice(0, 24), values: (Array.isArray(s && s.values) ? s.values : []).slice(0, labels.length).map(Number) }))
    : []
  const ok = labels.length > 0 && series.length > 0 && series.every((s) => s.values.length === labels.length && s.values.every((v) => isFinite(v)))
  if (!ok) return <div className="text-[13px] text-gray-500 my-2">The chart data was incomplete, so it was skipped.</div>

  const L = 58, R = 18, T = 52, B = 54
  const pw = W - L - R
  const ph = H - T - B
  const type = d.type === 'line' ? 'line' : 'bar'
  const all = series.flatMap((s) => s.values)
  let lo = Math.min(0, ...all)
  let hi = Math.max(0, ...all)
  if (hi === lo) hi = lo + 1
  const step = niceStep((hi - lo) / 4)
  lo = Math.floor(lo / step) * step
  hi = Math.ceil(hi / step) * step
  const ticks = []
  for (let v = lo; v <= hi + step / 2; v += step) ticks.push(Math.round(v / step) * step)
  const Y = (v) => T + ((hi - v) / (hi - lo)) * ph
  const band = pw / labels.length
  const cap = Math.max(8, Math.floor(band / 7))
  const short = (s) => (s.length > cap ? s.slice(0, cap - 1) + '...' : s)
  const title = String(d.title || '').slice(0, 80)
  const unit = String(d.unit || '').slice(0, 24)
  const note = String(d.note || '').slice(0, 300)
  const gw = band * 0.72
  const bw = gw / series.length
  const showLegend = series.length > 1 || !!series[0].name

  const cloneXml = () => {
    const c = ref.current.cloneNode(true)
    c.setAttribute('width', W)
    c.setAttribute('height', H)
    return new XMLSerializer().serializeToString(c)
  }
  const savePng = () => {
    const img = new Image()
    img.onload = () => {
      const cv = document.createElement('canvas')
      cv.width = W * 2
      cv.height = H * 2
      const g = cv.getContext('2d')
      g.scale(2, 2)
      g.drawImage(img, 0, 0, W, H)
      cv.toBlob((b) => {
        if (!b) return
        const a = document.createElement('a')
        a.href = URL.createObjectURL(b)
        a.download = (title.replace(/[^\w\- ]/g, '').trim().slice(0, 40) || 'chart') + '.png'
        document.body.appendChild(a)
        a.click()
        a.remove()
        setTimeout(() => URL.revokeObjectURL(a.href), 3000)
      })
    }
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cloneXml())
  }
  const printIt = () => {
    const w = window.open('', '_blank')
    if (!w) return
    w.document.write('<html><head><title>Chart</title><style>body{margin:0;padding:24px;display:flex;justify-content:center}svg{width:100%;max-width:900px;-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>' + cloneXml() + '</body></html>')
    w.document.close()
    setTimeout(() => { w.focus(); w.print() }, 300)
  }

  const btn = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[12px] text-gray-300 hover:text-white hover:bg-white/[0.08] border border-white/[0.1] transition-colors'

  return (
    <div className="my-4 rounded-2xl border border-white/[0.08] bg-[#0d0d0c] p-3">
      <svg ref={ref} xmlns="http://www.w3.org/2000/svg" viewBox={'0 0 ' + W + ' ' + H} width="100%" style={{ display: 'block', cursor: 'zoom-in' }} onClick={() => setBig(true)} fontFamily="Arial, Helvetica, sans-serif">
        <rect x="0" y="0" width={W} height={H} rx="14" fill="#0d0d0c" />
        <text x={L} y="24" fontSize="15" fontWeight="600" fill="#ffffff">{title}</text>
        <text x={L} y="42" fontSize="11" fill="#8f8f8a">{unit}</text>
        {showLegend ? series.map((s, si) => (
          <g key={'lg' + si}>
            <rect x={W - R - (series.length - si) * 140} y="14" width="10" height="10" rx="2" fill={COLORS[si]} />
            <text x={W - R - (series.length - si) * 140 + 15} y="23" fontSize="11" fill="#c9c9c5">{s.name}</text>
          </g>
        )) : null}
        {ticks.map((t, i) => (
          <g key={'t' + i}>
            <line x1={L} x2={W - R} y1={Y(t)} y2={Y(t)} stroke={t === 0 ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.09)'} />
            <text x={L - 8} y={Y(t) + 4} textAnchor="end" fontSize="11" fill="#8f8f8a">{fmt(t)}</text>
          </g>
        ))}
        {labels.map((lb, i) => (
          <text key={'x' + i} x={L + band * i + band / 2} y={H - B + 20} textAnchor="middle" fontSize="12" fill="#c9c9c5">{short(lb)}</text>
        ))}
        {type === 'bar' ? series.map((s, si) => s.values.map((v, i) => {
          const x = L + band * i + (band - gw) / 2 + bw * si
          const y0 = Y(0)
          const y1 = Y(v)
          const top = Math.min(y0, y1)
          const h = Math.max(1, Math.abs(y1 - y0))
          return (
            <g key={'b' + si + '-' + i}>
              <rect x={x + 1} y={top} width={Math.max(2, bw - 2)} height={h} rx="3" fill={COLORS[si]} />
              <text x={x + bw / 2} y={v >= 0 ? top - 5 : top + h + 13} textAnchor="middle" fontSize="11" fill="#e5e5e2">{fmt(v)}</text>
            </g>
          )
        })) : series.map((s, si) => {
          const pts = s.values.map((v, i) => [L + band * i + band / 2, Y(v)])
          return (
            <g key={'l' + si}>
              <polyline points={pts.map((p) => p.join(',')).join(' ')} fill="none" stroke={COLORS[si]} strokeWidth="2.5" strokeLinejoin="round" />
              {pts.map((p, i) => (
                <g key={'p' + i}>
                  <circle cx={p[0]} cy={p[1]} r="4" fill={COLORS[si]} />
                  <text x={p[0]} y={p[1] - 9} textAnchor="middle" fontSize="11" fill="#e5e5e2">{fmt(s.values[i])}</text>
                </g>
              ))}
            </g>
          )
        })}
      </svg>
      {note ? <p className="text-[13.5px] text-gray-300 leading-relaxed mt-2 px-1">{note}</p> : null}
      {big ? <div onClick={() => setBig(false)} style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.82)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, cursor: 'zoom-out' }}><div style={{ width: 'min(1000px, 96vw)', background: '#0d0d0c', borderRadius: 16, padding: 16 }} dangerouslySetInnerHTML={{ __html: cloneXml().replace('<svg', '<svg style="width:100%;height:auto"') }} /></div> : null}
      <div className="flex gap-2 mt-2 px-1">
        <button type="button" onClick={savePng} className={btn}><Download size={13} /> PNG</button>
        <button type="button" onClick={printIt} className={btn}><Printer size={13} /> Print</button>
      </div>
    </div>
  )
}