import { useState, useEffect, useMemo, useRef } from 'react'
import { createPortal } from 'react-dom'

const MAX_IMAGES = 6
const LOAD_TIMEOUT_MS = 9000
const JUNK = /(logo|favicon|icon|sprite|placeholder|avatar-default|brand-mark|og-image|apple-touch)/i

const fullUrl = (img) => img.url || img.src
const thumbUrl = (img) => img.thumb || img.thumbnail || img.url || img.src
const proxied = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(String(u).replace(/^https?:\/\//, '')) + '&default=404'

function isJunk(img) {
  const s = fullUrl(img) || ''
  if (JUNK.test(s)) return true
  if (img.width && img.height && (img.width < 200 || img.height < 200)) return true
  return false
}

function Tile({ img, delay, onFail, onClick, onLoaded }) {
  const [stage, setStage] = useState('direct'); const [ar, setAr] = useState(1)
  const [ok, setOk] = useState(false)
  const base = thumbUrl(img)
  const src = stage === 'direct' ? base : proxied(base)

  useEffect(() => {
    if (ok) return
    const t = setTimeout(() => {
      if (stage === 'direct') setStage('proxy')
      else onFail()
    }, LOAD_TIMEOUT_MS)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stage, ok])

  const handleError = () => {
    if (stage === 'direct') setStage('proxy')
    else onFail()
  }
  const handleLoad = (e) => {
    const { naturalWidth, naturalHeight } = e.target
    if (naturalWidth < 120 || naturalHeight < 120) { onFail(); return }; setAr(Math.min(2.2, Math.max(0.55, naturalWidth / naturalHeight)))
    setOk(true)
    onLoaded && onLoaded()
  }

  const cap = img.title || img.alt || img.description || ''
  const from = img.source || ''; const lnk = img.page || img.sourceUrl || img.link || ''; let dom = ''; try { dom = new URL(lnk || fullUrl(img)).hostname.replace(/^www\./, '') } catch (e) {}; const label = cap || from || dom

  return (
    <div className="sg-item" style={{ flex: ar + ' 1 ' + Math.round(ar * 190) + 'px', minWidth: 0, maxWidth: Math.round(ar * 190 * 1.5) + 'px' }} onClick={() => { if (false && lnk) window.open(lnk, '_blank', 'noopener'); else if (onClick) onClick(img) }}>
      <div className={'sg-img' + (ok ? ' ok' : '')} style={{ '--d': delay + 'ms' }}>
        <img
          key={stage}
          src={src}
          alt={cap}
          referrerPolicy="no-referrer"
          loading="eager"
          onLoad={handleLoad}
          onError={handleError}
        />
      </div>
      {label && <div className="sg-hov keep-color"><img className="sg-fav" src={'https://www.google.com/s2/favicons?domain=' + dom + '&sz=64'} alt="" referrerPolicy="no-referrer" /><span>{label}</span><b>&#8599;</b></div>}
    </div>
  )
}

import ImageEditor from './ImageEditor'
import GeneratingImageCard from './GeneratingImageCard'
import GenImageCard from './GenImageCard'
import { addToLibrary } from '../lib/library'
const GEN_STEPS = ['Sketching the scene', 'Blocking in the shapes', 'Laying down color', 'Adding light and shadow', 'Painting the details', 'Final touches']
const GEN_REVEAL_MS = 6000
const REVEAL_LABELS = ['Creating your image', 'Refining the details', 'Almost done']
const genAge = (u) => { const m = /gen-(\d{10,})-/.exec(u || ''); return m ? Date.now() - Number(m[1]) : Infinity }

function GenFrame({ img, onClick }) {
  const baseUrl = img.url || img.src || ''
  const [edited, setEdited] = useState('')
  const [pending, setPending] = useState(false)
  const [editing, setEditing] = useState(false)
  const [err, setErr] = useState('')
  const url = pending ? '' : (edited || baseUrl)
  const [animate, setAnimate] = useState(!baseUrl || genAge(baseUrl) < 45000)
  const [secs, setSecs] = useState(0)
  const [step, setStep] = useState(0)
  const [loaded, setLoaded] = useState(!animate)
  const [revealed, setRevealed] = useState(!animate)
  const cvRef = useRef(null)
  const mainRef = useRef(null)
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (url) return
    const a = setInterval(() => setSecs((s) => s + 1), 1000)
    const b = setInterval(() => setStep((s) => Math.min(s + 1, GEN_STEPS.length - 2)), 2300)
    return () => { clearInterval(a); clearInterval(b) }
  }, [url])

  useEffect(() => {
    if (!url || !loaded || revealed) return
    const t = setTimeout(() => setRevealed(true), GEN_REVEAL_MS + 300)
    return () => clearTimeout(t)
  }, [url, loaded, revealed])

  const done = !!url
  useEffect(() => { if (done && revealed && /^https?:/.test(String(url))) { try { addToLibrary({ name: String(img.title || 'Generated image').slice(0, 80), kind: 'image', source: 'Stoic image generator', url: url }) } catch (e) {} } }, [done, revealed, url])
  const building = !done || (animate && !loaded)
  const reveal = done && animate && loaded && !revealed
  const showBlobs = false
  const dotsOn = animate && !revealed
  const runEdit = async (maskData, instruction) => {
    const from = edited || baseUrl
    setEditing(false); setErr(''); setSecs(0); setStep(0)
    setAnimate(true); setLoaded(false); setRevealed(false); setPending(true)
    try {
      const r = await fetch(new URL(from).origin + '/api/image-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: from, mask: maskData, prompt: instruction }),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.url) throw new Error(j.error || ('status ' + r.status))
      setEdited(j.url)
      setPending(false)
    } catch (e) {
      setPending(false); setAnimate(false); setLoaded(true); setRevealed(true)
      setErr('Could not edit: ' + (e && e.message ? e.message : 'try again'))
    }
  }

  const revRef = useRef(0)
  useEffect(() => { revRef.current = reveal ? performance.now() : 0 }, [reveal])
  useEffect(() => {
    const cv = cvRef.current
    if (!cv) return
    const W = (cv.parentElement && cv.parentElement.clientWidth) || 340
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    cv.width = W * dpr
    cv.height = W * dpr
    const ctx = cv.getContext('2d')
    ctx.scale(dpr, dpr)
    const cols = 24
    const pitch = W / cols
    const seed = []
    for (let i = 0; i < cols * cols; i++) seed.push(Math.random() * 6.28)
    const t0 = performance.now()
    let raf = 0
    const tick = (now) => {
      if (!cvRef.current) return
      const t = (now - t0) / 1000
      let fade = 1
      if (revRef.current) {
        const q = (now - revRef.current) / GEN_REVEAL_MS
        fade = Math.max(0, 1 - Math.max(0, q - 0.45) / 0.55)
      }
      ctx.clearRect(0, 0, W, W)
      if (fade > 0.01) {
        for (let r = 0; r < cols; r++) {
          for (let c = 0; c < cols; c++) {
            const b = 1 - ((c + r) / (cols * 2)) * 0.55
            const w = 0.5 + 0.5 * Math.sin(t * 1.8 - (c + r) * 0.28 + seed[r * cols + c] * 0.25)
            const a = fade * b * (0.12 + 0.88 * w * w)
            if (a < 0.04) continue
            ctx.fillStyle = 'rgba(255,244,230,' + a.toFixed(2) + ')'
            ctx.beginPath()
            ctx.arc(c * pitch + pitch / 2, r * pitch + pitch / 2, 1.2 + 0.5 * w, 0, 6.2832)
            ctx.fill()
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [dotsOn])

  if (!done) { return <GeneratingImageCard secs={secs} /> }
  if (done && revealed && !!url && !editing) { return <FitFrame><GenImageCard url={url} alt={img.title || 'Generated image'} onOpen={() => setEditing(true)} onRegenerate={window.__stoicRegenerate ? () => window.__stoicRegenerate(img) : undefined} /></FitFrame> }
  return (
    <div className="sg-item gen-item" onClick={() => { if (done && revealed && !!url) setEditing(true) }}>
      <div className={'gen-frame' + (building ? ' making' : '')}>
        {done && revealed && !!url && <button type="button" className="gen-edit" title="Edit image" onClick={(e) => { e.stopPropagation(); setEditing(true) }}>Edit</button>}
        {editing && <ImageEditor src={url} apiBase={(() => { try { return new URL(baseUrl).origin } catch (e) { return '' } })()} onClose={() => setEditing(false)} onApply={(u) => setEdited(u)} />}
        {showBlobs && (<><div className="gen-blob b1" /><div className="gen-blob b2" /><div className="gen-blob b3" /></>)}
        {done && animate && !revealed && <img className="gen-under" src={url} alt="" aria-hidden="true" />}
        {done && (
          <img
            ref={mainRef}
            className={'gen-main' + (animate && !loaded ? ' wait' : '') + (reveal ? ' dotres' : '')}
            src={url}
            alt={img.title || 'Generated image'}
            onLoad={() => setLoaded(true)}
            onError={() => { setLoaded(true); setRevealed(true) }}
          />
        )}
        {animate && !revealed && <canvas ref={cvRef} className="gen-canvas" />}
        
        {err && <div className="gen-err">{err}</div>}
        {building && (
          <>
            <div className="gen-status"><b>{done ? 'Almost there' : GEN_STEPS[step]}...</b><span>{secs}s</span></div>
            {!done && <div className="gen-bar" />}
          </>
        )}
      </div>
    </div>
  )
}

if (typeof document !== 'undefined' && !document.getElementById('sg-gen-css')) {
  const st2 = document.createElement('style')
  st2.id = 'sg-gen-css'
  st2.textContent = `
.gen-item{cursor:pointer}
.gen-edit{position:absolute;left:10px;bottom:10px;z-index:5;padding:6px 14px;border-radius:999px;border:0;background:rgba(30,30,30,.85);color:#fff;font-size:13px;font-weight:500;cursor:pointer;backdrop-filter:blur(8px)}
.gen-frame:hover .gen-edit{opacity:1}
@media (hover:none){.gen-edit{opacity:1}}
.gen-frame{position:relative;width:min(340px,78vw);aspect-ratio:1/1;border-radius:18px;overflow:hidden;background:radial-gradient(circle at 18% 14%,#5a4636 0%,#1c1612 38%,#0b0b0a 75%);isolation:isolate}
.gen-blob{position:absolute;border-radius:50%;filter:blur(38px);opacity:.75;mix-blend-mode:screen}
.gen-blob.b1{width:62%;height:62%;left:-8%;top:-6%;background:#7C83DB;animation:genF1 6s ease-in-out infinite alternate}
.gen-blob.b2{width:55%;height:55%;right:-10%;top:22%;background:#3f4f9e;animation:genF2 7.5s ease-in-out infinite alternate}
.gen-blob.b3{width:50%;height:50%;left:20%;bottom:-14%;background:#8a7f78;animation:genF3 5.5s ease-in-out infinite alternate}
@keyframes genF1{to{transform:translate(55%,40%) scale(1.15)}}
@keyframes genF2{to{transform:translate(-60%,-18%) scale(.85)}}
@keyframes genF3{to{transform:translate(45%,-45%) scale(1.2)}}
.gen-frame.making::after{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;background:linear-gradient(105deg,transparent 35%,rgba(255,255,255,.10) 50%,transparent 65%);background-size:250% 100%;animation:genSheen 2.2s linear infinite}
@keyframes genSheen{from{background-position:130% 0}to{background-position:-130% 0}}
.gen-under{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;filter:blur(60px) saturate(1.15) brightness(.5);transform:scale(1.5);animation:genUnder 1.2s ease both}
@keyframes genUnder{from{opacity:0}to{opacity:1}}
.gen-main{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;display:block}
.gen-main.wait{opacity:0}
.gen-main.reveal{animation:genClip 6.5s cubic-bezier(.45,.05,.4,1) forwards}
@keyframes genClip{from{clip-path:inset(0 0 100% 0)}to{clip-path:inset(0 0 0 0)}}
.gen-canvas{position:absolute;inset:0;width:100%;height:100%;z-index:2;pointer-events:none}
.gen-main.dotres{animation:genDotRes 6s ease-out forwards}
@keyframes genDotRes{0%{opacity:0;filter:blur(22px)}45%{opacity:0;filter:blur(22px)}100%{opacity:1;filter:blur(0)}}
.gen-edge{position:absolute;left:0;right:0;top:0;height:3px;z-index:3;background:linear-gradient(90deg,transparent,#B7BCF5,transparent);box-shadow:0 0 18px 6px rgba(124,131,219,.55);animation:genEdge 6.5s cubic-bezier(.45,.05,.4,1) forwards}
@keyframes genEdge{from{top:0}to{top:calc(100% - 3px)}}
.gen-status{position:absolute;left:0;right:0;bottom:0;z-index:3;padding:34px 14px 12px;background:linear-gradient(transparent,rgba(0,0,0,.65));display:flex;justify-content:space-between;align-items:center;font-size:12.5px}
.gen-status b{font-weight:500;background:linear-gradient(90deg,#8a8a86 30%,#fff 50%,#8a8a86 70%);background-size:220% 100%;-webkit-background-clip:text;background-clip:text;color:transparent;animation:genText 1.6s linear infinite}
.gen-status span{font-variant-numeric:tabular-nums;color:#8A8A86}
@keyframes genText{from{background-position:120% 0}to{background-position:-120% 0}}
.gen-bar{position:absolute;left:0;bottom:0;height:2px;width:0;z-index:4;background:#7C83DB;animation:genBar 16s cubic-bezier(.1,.6,.2,1) forwards}
@keyframes genBar{to{width:92%}}
`
  document.head.appendChild(st2)
}

const SE_N = 512

function SketchEditor({ url, onCancel, onSubmit }) {
  const cvRef = useRef(null)
  const strokes = useRef([])
  const cur = useRef(null)
  const [tool, setTool] = useState('pen')
  const [size, setSize] = useState(26)
  const [text, setText] = useState('')
  const [msg, setMsg] = useState('')

  const paint = (ctx, list, mode) => {
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    for (const s of list) {
      if (mode === 'mask') {
        ctx.globalCompositeOperation = 'source-over'
        ctx.strokeStyle = s.tool === 'pen' ? '#ffffff' : '#000000'
        ctx.fillStyle = ctx.strokeStyle
      } else {
        ctx.globalCompositeOperation = s.tool === 'pen' ? 'source-over' : 'destination-out'
        ctx.strokeStyle = 'rgba(255,60,60,0.6)'
        ctx.fillStyle = 'rgba(255,60,60,0.6)'
      }
      ctx.lineWidth = s.size
      const p = s.pts
      ctx.beginPath()
      if (p.length === 1) {
        ctx.arc(p[0][0], p[0][1], s.size / 2, 0, 6.2832)
        ctx.fill()
      } else {
        ctx.moveTo(p[0][0], p[0][1])
        for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0], p[i][1])
        ctx.stroke()
      }
    }
    ctx.globalCompositeOperation = 'source-over'
  }
  const redraw = () => {
    const cv = cvRef.current
    if (!cv) return
    const ctx = cv.getContext('2d')
    ctx.clearRect(0, 0, SE_N, SE_N)
    paint(ctx, cur.current ? strokes.current.concat([cur.current]) : strokes.current, 'view')
  }
  const pos = (e) => {
    const r = cvRef.current.getBoundingClientRect()
    return [((e.clientX - r.left) / r.width) * SE_N, ((e.clientY - r.top) / r.height) * SE_N]
  }
  const down = (e) => {
    e.preventDefault()
    cvRef.current.setPointerCapture(e.pointerId)
    cur.current = { tool, size, pts: [pos(e)] }
    setMsg('')
    redraw()
  }
  const move = (e) => {
    if (!cur.current) return
    cur.current.pts.push(pos(e))
    redraw()
  }
  const up = () => {
    if (!cur.current) return
    strokes.current.push(cur.current)
    cur.current = null
    redraw()
  }
  const undo = () => { strokes.current.pop(); redraw() }
  const clear = () => { strokes.current = []; redraw() }
  const send = () => {
    if (!strokes.current.some((s) => s.tool === 'pen')) { setMsg('Draw over the area you want to change first.'); return }
    if (!text.trim()) { setMsg('Type what to change, for example: remove this.'); return }
    const m = document.createElement('canvas')
    m.width = SE_N
    m.height = SE_N
    const c = m.getContext('2d')
    c.fillStyle = '#000000'
    c.fillRect(0, 0, SE_N, SE_N)
    paint(c, strokes.current, 'mask')
    onSubmit(m.toDataURL('image/png'), text.trim())
  }

  return createPortal(
    <div className="se-ov" onClick={(e) => e.stopPropagation()}>
      <div className="se-box">
        <div className="se-top"><b>Edit image</b><button className="se-x" onClick={onCancel}>Close</button></div>
        <div className="se-stage">
          <img src={url} alt="" draggable={false} />
          <canvas ref={cvRef} width={SE_N} height={SE_N} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} />
        </div>
        <div className="se-tools">
          <button className={tool === 'pen' ? 'on' : ''} onClick={() => setTool('pen')}>Pen</button>
          <button className={tool === 'eraser' ? 'on' : ''} onClick={() => setTool('eraser')}>Eraser</button>
          <input type="range" min="8" max="70" value={size} onChange={(e) => setSize(Number(e.target.value))} />
          <button onClick={undo}>Undo</button>
          <button onClick={clear}>Clear</button>
        </div>
        {msg && <div className="se-msg">{msg}</div>}
        <div className="se-ask">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send() }} placeholder="What should change? e.g. remove this" />
          <button className="se-go" onClick={send}>Edit</button>
        </div>
      </div>
    </div>,
    document.body
  )
}

if (typeof document !== 'undefined' && !document.getElementById('sg-edit-css')) {
  const st3 = document.createElement('style')
  st3.id = 'sg-edit-css'
  st3.textContent = `
.gen-edit:hover{background:rgba(70,70,66,.92)}
.gen-err{position:absolute;left:0;right:0;bottom:0;z-index:6;padding:8px 12px;font-size:12px;color:#ffb4b4;background:rgba(0,0,0,.75)}
.se-ov{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:12px}
.se-box{width:min(520px,94vw);max-height:96vh;overflow:auto;background:#161615;border:1px solid #2a2a28;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:10px;color:#eee}
.se-top{display:flex;justify-content:space-between;align-items:center;font-size:14px}
.se-x{border:none;background:#2a2a28;color:#eee;border-radius:8px;padding:5px 12px;cursor:pointer}
.se-stage{position:relative;width:100%;aspect-ratio:1/1;border-radius:12px;overflow:hidden;background:#0b0b0a}
.se-stage img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;user-select:none;pointer-events:none}
.se-stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;cursor:crosshair}
.se-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.se-tools button{border:none;background:#2a2a28;color:#eee;border-radius:8px;padding:6px 12px;cursor:pointer;font-size:13px}
.se-tools button.on{background:#7C83DB;color:#fff}
.se-tools input{flex:1;min-width:80px}
.se-msg{font-size:12px;color:#ffb4b4}
.se-ask{display:flex;gap:8px}
.se-ask input{flex:1;background:#0b0b0a;border:1px solid #2a2a28;border-radius:10px;padding:10px 12px;color:#fff;font-size:14px;outline:none}
.se-go{border:none;background:#7C83DB;color:#fff;border-radius:10px;padding:0 18px;cursor:pointer;font-size:14px}
`
  document.head.appendChild(st3)
}

export default function ImageGrid({ images = [], onImageClick }) {
  const ref = useRef(null)
  const [failed, setFailed] = useState({}); const [more, setMore] = useState(false)
  const [edge, setEdge] = useState({ l: false, r: false })

  const list = useMemo(
    () => (images || []).filter((im) => im && (im.creating || (thumbUrl(im) && !isJunk(im)))).slice(0, MAX_IMAGES),
    [images]
  )
  const allShown = list.map((im, i) => ({ im, i })).filter((x) => !failed[x.i]); const shown = more ? allShown : allShown.slice(0, 3)

  const measure = () => {
    const el = ref.current
    if (!el) return
    setEdge({ l: el.scrollLeft > 4, r: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 })
  }
  useEffect(() => { measure() }, [shown.length])

  if (shown.length === 0) return null

  const go = (d) => {
    const el = ref.current
    if (el) el.scrollBy({ left: d * Math.max(240, el.clientWidth * 0.7), behavior: 'smooth' })
  }

  return (
    <div className="sg-wrap">
      <div className="sg-row" ref={ref} onScroll={measure}>
        {shown.map(({ im, i }, n) => (im.creating || im.source === 'Stoic image generator' || /\/generated\/gen-/.test(fullUrl(im) || '')) ? (<GenFrame key={'gen-' + i} img={im} onClick={onImageClick} />) : (
          <Tile
            key={i + '-' + thumbUrl(im)}
            img={im}
            delay={Math.min(n, 5) * 100}
            onLoaded={measure}
            onClick={onImageClick}
            onFail={() => setFailed((p) => ({ ...p, [i]: true }))}
          />
        ))}
      </div>
      {allShown.length > 3 && (more ? <button className="sg-more" onClick={() => setMore(false)}>Show less</button> : <button className="sg-more" onClick={() => setMore(true)}>+{allShown.length - 3} more</button>)} {edge.l && <button className="sg-arrow l" onClick={() => go(-1)}>&#8249;</button>}
      {edge.r && <button className="sg-arrow r" onClick={() => go(1)}>&#8250;</button>}
    </div>
  )
}

if (typeof document !== 'undefined' && (() => { const x = document.getElementById('sg-css'); if (x) x.remove(); return true })()) {
  const st = document.createElement('style')
  st.id = 'sg-css'
  st.textContent = `
.sg-wrap{position:relative;margin:4px 0 16px}
.sg-row:has(.gen-item){display:flex!important;max-width:none!important}
.sg-row{display:flex;flex-wrap:wrap;gap:10px;max-width:100%;align-items:stretch}
    .sg-wrap .sg-img{height:200px !important;border-radius:12px !important}
    .sg-item{position:relative;-webkit-tap-highlight-color:transparent;touch-action:manipulation}
    .sg-item,.sg-item *{cursor:pointer !important}
    .sg-cap{display:none !important}
    .sg-item:hover .sg-img.ok img{transform:scale(1.04) !important}
    .sg-hov{position:absolute;left:0;right:0;bottom:0;height:64px;border-radius:0 0 12px 12px;display:flex;align-items:flex-end;gap:8px;padding:0 12px 11px;box-sizing:border-box;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,0));color:#fff;font-size:13px;font-weight:500;line-height:1;opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease;pointer-events:none}
    .sg-item:hover .sg-hov{opacity:1;transform:none}
    .sg-hov span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
    .sg-hov b{font-weight:400;font-size:14px}
    .sg-hov .sg-fav{width:18px;height:18px;padding:2px;box-sizing:border-box;border-radius:50%;background:#fff;object-fit:contain;filter:none !important}
    .sg-more{display:block;margin-top:8px;border:0;background:none;padding:0;font-size:12.5px;color:#8A8A86;cursor:pointer}
.sg-row::-webkit-scrollbar{display:none}
.sg-item{flex:0 0 auto;display:flex;flex-direction:column;gap:6px;cursor:pointer;scroll-snap-align:start}
.sg-img{position:relative;flex:0 0 auto;height:300px;width:100%;border-radius:14px;overflow:hidden;background:linear-gradient(100deg,#1a1a19 30%,#2a2a28 50%,#1a1a19 70%);background-size:220% 100%;animation:sgShim 1.4s linear infinite}
.sg-img.ok{min-width:0;animation:none;background:#161615}
.sg-img img{display:block;height:100%;width:100%;object-fit:cover;object-position:50% 18%;opacity:0;filter:blur(20px);transform:scale(1.06);transition:opacity .7s ease var(--d,0ms),filter .9s ease var(--d,0ms),transform .9s ease var(--d,0ms)}
.sg-img.ok img{opacity:1;filter:blur(0);transform:scale(1)}
.sg-cap{width:0;min-width:100%;font-size:11px;font-style:italic;line-height:1.35;color:#8A8A86;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.sg-arrow{position:absolute;top:43px;width:34px;height:34px;border-radius:50%;border:none;background:rgba(20,20,20,.92);color:#fff;font-size:22px;line-height:1;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.5);z-index:3}
.sg-arrow:hover{background:#2a2a28}
.sg-arrow.l{left:6px}.sg-arrow.r{right:6px}
@keyframes sgShim{from{background-position:120% 0}to{background-position:-120% 0}}
`
  document.head.appendChild(st)
}
// lets the boxes around a generated image grow to its real height
function FitFrame({ children }) {
  const ref = useRef(null)
  useEffect(() => {
    const grow = () => {
      const me = ref.current
      if (!me) return
      let n = me.parentElement
      for (let i = 0; n && i < 3; i++, n = n.parentElement) {
        if (n.offsetHeight < me.offsetHeight) Object.assign(n.style, { height: 'auto', maxHeight: 'none', aspectRatio: 'auto', gridAutoRows: 'auto', flexShrink: '0' })
      }
    }
    grow()
    const id = setInterval(grow, 500)
    return () => clearInterval(id)
  }, [])
  return <div ref={ref} style={{ display: 'flow-root', gridColumn: '1 / -1', marginBottom: 16 }}>{children}</div>
}