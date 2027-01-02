import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, MessageSquare, Eraser, Crop, ImageOff, Pencil, Undo2, Redo2, Download, ArrowUp, Check, Sparkles, Plus, Trash2, Copy, Upload } from 'lucide-react'

const COLORS = ['#e5222d', '#ff7a1a', '#ffd60a', '#22c55e', '#14b8a6', '#38bdf8', '#3b82f6', '#a855f7', '#ec4899', '#ffffff', '#9ca3af', '#111111']
const RATIOS = [['Original', 0], ['1:1', 1], ['4:3', 4 / 3], ['3:4', 3 / 4], ['16:9', 16 / 9], ['9:16', 9 / 16]]
const ZOOMS = [1, 1.5, 2]
const MN = 512
const CW = 1000
const PEN_CUR = "url(\"data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24'%3E%3Cpath d='M3 21l3.5-1 12-12-2.5-2.5-12 12z' fill='white' stroke='black' stroke-width='1.2'/%3E%3C/svg%3E\") 2 22, crosshair"
const FONTS = [['Sans', 'sans-serif'], ['Serif', 'Georgia, serif'], ['Mono', 'monospace'], ['Script', '"Brush Script MT", cursive'], ['Impact', 'Impact, "Arial Black", sans-serif']]
const SHAPES = [
  ['star', 'M50 5 L61 38 L96 38 L68 59 L79 93 L50 72 L21 93 L32 59 L4 38 L39 38 Z'],
  ['heart', 'M50 88 C10 58 5 30 25 17 C38 9 48 17 50 25 C52 17 62 9 75 17 C95 30 90 58 50 88 Z'],
  ['arrow', 'M5 40 H60 V20 L95 50 L60 80 V60 H5 Z'],
  ['bubble', 'M10 12 H90 Q96 12 96 18 V62 Q96 68 90 68 H45 L25 90 L28 68 H10 Q4 68 4 62 V18 Q4 12 10 12 Z'],
  ['bolt', 'M58 2 L15 56 H45 L38 98 L85 40 H55 Z'],
  ['circle', 'M50 5 A45 45 0 1 1 49.99 5 Z'],
  ['rect', 'M8 18 H92 V82 H8 Z'],
  ['frame', 'M2 2 H98 V98 H2 Z M10 10 V90 H90 V10 Z'],
]
const EMOJI = ['1F600', '1F602', '1F60D', '1F60E', '1F973', '1F62D', '1F621', '1F92F', '1F44D', '1F44F', '1F64F', '1F4AA', '2764-FE0F', '1F525', '2B50', '2728', '1F4AF', '1F389', '1F381', '1F388', '1F451', '1F48E', '1F308', '2600-FE0F', '1F319', '26A1', '1F338', '1F355', '1F354', '1F42F', '1F981', '1F436', '1F431', '1F680', '2705', '274C', '2757', '2753', '1F4A1', '1F4CD'].map((h) => h.split('-').map((x) => String.fromCodePoint(parseInt(x, 16))).join(''))

const loadLib = () => {
  try {
    return JSON.parse(localStorage.getItem('awry_library') || '[]').filter((i) => i && i.url && (i.kind === 'image' || i.type || /\.(png|jpe?g|gif|webp|svg)(\?|$)/i.test(String(i.url) + String(i.name || ''))))
  } catch (e) { return [] }
}

const Ic = ({ children }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">{children}</svg>
)
const ICONS = {
  pen: <Ic><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 013 3L7 19l-4 1 1-4z" /></Ic>,
  hl: <Ic><path d="M9 11l-6 6v3h9l3-3" /><path d="M22 12l-4.6 4.6a2 2 0 01-2.8 0l-5.2-5.2a2 2 0 010-2.8L14 4" /></Ic>,
  line: <Ic><path d="M5 19L19 5" /></Ic>,
  arrow: <Ic><path d="M5 19L19 5" /><path d="M9 5h10v10" /></Ic>,
  darrow: <Ic><path d="M5 19L19 5" /><path d="M9 5h10v10" /><path d="M15 19H5V9" /></Ic>,
  rect: <Ic><rect x="4" y="6" width="16" height="12" rx="1" /></Ic>,
  circle: <Ic><circle cx="12" cy="12" r="8" /></Ic>,
  text: <Ic><path d="M5 6V4h14v2" /><path d="M12 4v16" /><path d="M9 20h6" /></Ic>,
  eraser: <Ic><path d="M20 20H9l-5-5a2 2 0 010-2.8l8.2-8.2a2 2 0 012.8 0l5 5a2 2 0 010 2.8L13 20" /><path d="M8 11l6 6" /></Ic>,
}
const TOOLS = [['pen', 'Pen'], ['hl', 'Highlighter'], ['line', 'Line'], ['arrow', 'Arrow'], ['darrow', 'Double arrow'], ['rect', 'Rectangle'], ['circle', 'Circle'], ['text', 'Text'], ['eraser', 'Eraser']]

function head(ctx, x, y, ang, hl) {
  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.lineTo(x - hl * Math.cos(ang - 0.45), y - hl * Math.sin(ang - 0.45))
  ctx.moveTo(x, y)
  ctx.lineTo(x - hl * Math.cos(ang + 0.45), y - hl * Math.sin(ang + 0.45))
  ctx.stroke()
}

function drawItems(ctx, W, H, items) {
  for (const s of items) {
    ctx.save()
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.textBaseline = 'top'
    ctx.strokeStyle = s.color
    ctx.fillStyle = s.color
    let lw = s.size * W
    if (s.t === 'hl') { ctx.globalAlpha = 0.38; lw = lw * 2.6 }
    if (s.t === 'rub') { ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = '#000'; ctx.fillStyle = '#000'; lw = lw * 1.8 }
    ctx.lineWidth = lw
    if (s.pts) {
      const p = s.pts
      ctx.beginPath()
      if (p.length === 1) {
        ctx.arc(p[0][0] * W, p[0][1] * H, lw / 2, 0, 6.2832)
        ctx.fill()
      } else {
        ctx.moveTo(p[0][0] * W, p[0][1] * H)
        for (let i = 1; i < p.length; i++) ctx.lineTo(p[i][0] * W, p[i][1] * H)
        ctx.stroke()
      }
    } else if (s.t === 'text') {
      ctx.font = '600 ' + Math.max(16, s.size * W * 3) + 'px sans-serif'
      ctx.fillText(s.text, s.x * W, s.y * H)
    } else if (s.a && s.b) {
      const ax = s.a[0] * W, ay = s.a[1] * H, bx = s.b[0] * W, by = s.b[1] * H
      if (s.t === 'rect') {
        ctx.strokeRect(Math.min(ax, bx), Math.min(ay, by), Math.abs(bx - ax), Math.abs(by - ay))
      } else if (s.t === 'circle') {
        ctx.beginPath()
        ctx.ellipse((ax + bx) / 2, (ay + by) / 2, Math.abs(bx - ax) / 2, Math.abs(by - ay) / 2, 0, 0, 6.2832)
        ctx.stroke()
      } else {
        ctx.beginPath()
        ctx.moveTo(ax, ay)
        ctx.lineTo(bx, by)
        ctx.stroke()
        const ang = Math.atan2(by - ay, bx - ax)
        const hl = Math.max(14, lw * 4)
        if (s.t === 'arrow' || s.t === 'darrow') head(ctx, bx, by, ang, hl)
        if (s.t === 'darrow') head(ctx, ax, ay, ang + Math.PI, hl)
      }
    }
    ctx.restore()
  }
}

function drawObjs(ctx, W, H, items, els) {
  for (const it of items) {
    ctx.save()
    ctx.globalAlpha = it.op == null ? 1 : it.op
    ctx.translate(it.x * W, it.y * H)
    ctx.rotate(((it.rot || 0) * Math.PI) / 180)
    if (it.k === 'text') {
      const fs = it.size * W
      ctx.font = (it.bold ? '700 ' : '400 ') + fs + 'px ' + it.font
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = it.color
      if (it.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = fs * 0.12; ctx.shadowOffsetY = fs * 0.04 }
      ctx.fillText(it.text, 0, 0)
    } else if (it.k === 'shape') {
      const s = (it.w * W) / 100
      ctx.scale(s, s)
      ctx.translate(-50, -50)
      ctx.fillStyle = it.color
      ctx.fill(new Path2D(it.d), 'evenodd')
    } else if (it.k === 'img') {
      const el = els && els[it.id]
      if (el && el.complete && el.naturalWidth) {
        const wp = it.w * W
        const hp = wp / (it.ar || 1)
        ctx.drawImage(el, -wp / 2, -hp / 2, wp, hp)
      }
    }
    ctx.restore()
  }
}

export default function ImageEditor({ src, apiBase, onClose, onApply }) {
  const [cur, setCur] = useState(src)
  const [mode, setMode] = useState('home')
  const [tool, setTool] = useState('pen')
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(0.014)
  const [zoom, setZoom] = useState(1)
  const [side, setSide] = useState(false)
  const [ratio, setRatio] = useState(0)
  const [nat, setNat] = useState({ w: 1, h: 1 })
  const [cors, setCors] = useState(true)
  const [busy, setBusy] = useState('')
  const [err, setErr] = useState('')
  const [prompt, setPrompt] = useState('')
  const [pins, setPins] = useState([])
  const [tbox, setTbox] = useState(null)
  const [ver, setVer] = useState(0)
  const [items, setItems] = useState([])
  const [sel, setSel] = useState(null)
  const [itab, setItab] = useState('library')
  const [lib, setLib] = useState([])
  const [ttext, setTtext] = useState('Your text')
  const [tdef, setTdef] = useState({ font: FONTS[0][1], bold: true, shadow: false })
  const [sw, setSw] = useState(400)
  const [ring, setRing] = useState(null)
  const cv = useRef(null)
  const img = useRef(null)
  const stageRef = useRef(null)
  const marks = useRef([])
  const undoS = useRef([])
  const redoS = useRef([])
  const erases = useRef([])
  const live = useRef(null)
  const itemsRef = useRef([])
  const itemHist = useRef([])
  const itemRedo = useRef([])
  const idn = useRef(1)
  const imgEls = useRef({})
  const fnRef = useRef({})
  itemsRef.current = items
  const bump = () => setVer((v) => v + 1)
  const sideW = Math.min(560, Math.round((typeof window !== 'undefined' ? window.innerWidth : 1200) * 0.46))
  const selIt = items.find((i) => i.id === sel) || null

  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { onClose && onClose(); return }
      const tag = e.target && e.target.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const f = fnRef.current
      const ctrl = e.ctrlKey || e.metaKey
      if (ctrl && (e.key === 'z' || e.key === 'Z')) { e.preventDefault(); f.undo && f.undo() }
      else if (ctrl && (e.key === 'y' || e.key === 'Y')) { e.preventDefault(); f.redo && f.redo() }
      else if (e.key === 'Delete' || e.key === 'Backspace') { f.del && f.del() }
    }
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [])

  useEffect(() => {
    const root = document.getElementById('root')
    if (!root || !side) return
    const prevW = root.style.width
    const prevT = root.style.transition
    root.style.transition = 'width .25s ease'
    root.style.width = 'calc(100% - ' + sideW + 'px)'
    return () => { root.style.width = prevW; root.style.transition = prevT }
  }, [side])

  useEffect(() => {
    const el = stageRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(() => setSw(el.clientWidth || 400))
    ro.observe(el)
    setSw(el.clientWidth || 400)
    return () => ro.disconnect()
  }, [])

  const cropRect = () => {
    const r = RATIOS[ratio][1]
    if (!r) return { x: 0, y: 0, w: 1, h: 1 }
    const ir = nat.w / nat.h
    let w = 1, h = 1
    if (r > ir) h = ir / r
    else w = r / ir
    return { x: (1 - w) / 2, y: (1 - h) / 2, w, h }
  }

  const draw = () => {
    const c = cv.current
    if (!c) return
    const ctx = c.getContext('2d')
    const W = c.width, H = c.height
    ctx.clearRect(0, 0, W, H)
    const im = img.current
    ctx.imageSmoothingQuality = 'high'
    if (im && im.complete && im.naturalWidth) ctx.drawImage(im, 0, 0, W, H)
    const L = live.current
    drawItems(ctx, W, H, L && L.t ? marks.current.concat([L]) : marks.current)
    const E = L && L.k === 'e' ? erases.current.concat([L]) : erases.current
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.strokeStyle = 'rgba(255,70,70,0.55)'
    ctx.fillStyle = 'rgba(255,70,70,0.55)'
    for (const s of E) {
      ctx.lineWidth = s.size * W
      ctx.beginPath()
      if (s.pts.length === 1) {
        ctx.arc(s.pts[0][0] * W, s.pts[0][1] * H, (s.size * W) / 2, 0, 6.2832)
        ctx.fill()
      } else {
        ctx.moveTo(s.pts[0][0] * W, s.pts[0][1] * H)
        for (let i = 1; i < s.pts.length; i++) ctx.lineTo(s.pts[i][0] * W, s.pts[i][1] * H)
        ctx.stroke()
      }
    }
    if (mode === 'resize' && ratio) {
      const r = cropRect()
      const x = r.x * W, y = r.y * H, w = r.w * W, h = r.h * H
      ctx.fillStyle = 'rgba(0,0,0,0.62)'
      ctx.fillRect(0, 0, W, y)
      ctx.fillRect(0, y + h, W, H - y - h)
      ctx.fillRect(0, y, x, h)
      ctx.fillRect(x + w, y, W - x - w, h)
      ctx.strokeStyle = '#fff'
      ctx.lineWidth = 2
      ctx.strokeRect(x, y, w, h)
    }
  }
  useEffect(draw, [ver, mode, ratio, nat, cur, zoom])

  const pt = (e) => {
    const r = cv.current.getBoundingClientRect()
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
  }
  const rubbing = mode === 'rub' || (mode === 'markup' && tool === 'eraser')

  const down = (e) => {
    if (busy) return
    const p = pt(e)
    if (mode === 'insert') { setSel(null); return }
    if (mode === 'comment') { setPins((a) => a.concat([{ x: p[0], y: p[1], text: '' }])); return }
    if (mode === 'erase') {
      cv.current.setPointerCapture(e.pointerId)
      live.current = { k: 'e', size, pts: [p] }
      draw()
      return
    }
    if (mode !== 'markup' && mode !== 'rub') return
    if (mode === 'markup' && tool === 'text') { setTbox({ x: p[0], y: p[1], v: '' }); return }
    cv.current.setPointerCapture(e.pointerId)
    const tl = mode === 'rub' ? 'eraser' : tool
    if (tl === 'pen' || tl === 'hl') live.current = { t: tl, color, size, pts: [p] }
    else if (tl === 'eraser') live.current = { t: 'rub', color: '#000', size, pts: [p] }
    else live.current = { t: tl, color, size, a: p, b: p }
    draw()
  }
  const move = (e) => {
    if (rubbing) {
      const r = cv.current.getBoundingClientRect()
      setRing([e.clientX - r.left, e.clientY - r.top])
    }
    const L = live.current
    if (!L) return
    const p = pt(e)
    if (L.pts) L.pts.push(p)
    else L.b = p
    draw()
  }
  const up = () => {
    const L = live.current
    if (!L) return
    live.current = null
    if (L.k === 'e') { erases.current.push(L); bump(); return }
    if (L.a && Math.hypot(L.b[0] - L.a[0], L.b[1] - L.a[1]) < 0.005) { bump(); return }
    undoS.current.push(marks.current)
    redoS.current = []
    marks.current = marks.current.concat([L])
    bump()
  }
  const commitText = () => {
    if (tbox && tbox.v.trim()) {
      undoS.current.push(marks.current)
      redoS.current = []
      marks.current = marks.current.concat([{ t: 'text', color, size, x: tbox.x, y: tbox.y, text: tbox.v.trim() }])
    }
    setTbox(null)
    bump()
  }

  const patch = (id, o) => setItems((a) => a.map((i) => (i.id === id ? { ...i, ...o } : i)))
  const snap = () => { itemHist.current.push(itemsRef.current); itemRedo.current = [] }
  const addItem = (o) => {
    snap()
    const id = idn.current++
    setItems((a) => a.concat([{ id: id, x: 0.5, y: 0.5, rot: 0, op: 1, ...o }]))
    setSel(id)
  }
  const addText = () => addItem({ k: 'text', text: ttext.trim() || 'Your text', size: 0.08, color: color, font: tdef.font, bold: tdef.bold, shadow: tdef.shadow })
  const addEmoji = (em) => addItem({ k: 'text', text: em, size: 0.14, color: '#ffffff', font: 'sans-serif', bold: false, shadow: false })
  const addShape = (s) => addItem({ k: 'shape', shape: s[0], d: s[1], color: color, w: 0.3, ar: 1 })
  const addImg = (u) => addItem({ k: 'img', src: u, w: 0.4, ar: 1 })
  const delSel = () => {
    if (mode !== 'insert' || sel == null) return
    snap()
    setItems((a) => a.filter((i) => i.id !== sel))
    setSel(null)
  }
  const dupSel = () => {
    if (!selIt) return
    snap()
    const id = idn.current++
    setItems((a) => a.concat([{ ...selIt, id: id, x: Math.min(0.95, selIt.x + 0.04), y: Math.min(0.95, selIt.y + 0.04) }]))
    setSel(id)
  }
  const frontSel = () => {
    if (!selIt) return
    snap()
    setItems((a) => a.filter((i) => i.id !== selIt.id).concat([selIt]))
  }
  const setCol = (c) => {
    setColor(c)
    if (mode === 'insert' && selIt && (selIt.k === 'text' || selIt.k === 'shape')) patch(selIt.id, { color: c })
  }
  const setT = (o) => {
    setTdef((d) => ({ ...d, ...o }))
    if (mode === 'insert' && selIt && selIt.k === 'text') patch(selIt.id, o)
  }
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
  const grab = (e, id, kind) => {
    e.stopPropagation()
    e.preventDefault()
    setSel(id)
    const it = itemsRef.current.find((i) => i.id === id)
    if (!it || !cv.current) return
    const r = cv.current.getBoundingClientRect()
    const cx = r.left + it.x * r.width
    const cy = r.top + it.y * r.height
    const d0 = Math.hypot(e.clientX - cx, e.clientY - cy) || 1
    const s0 = it.k === 'text' ? it.size : it.w
    const o = { x: e.clientX, y: e.clientY, ix: it.x, iy: it.y }
    let moved = false
    const mv = (ev) => {
      if (!moved) { snap(); moved = true }
      if (kind === 'move') {
        patch(id, { x: clamp(o.ix + (ev.clientX - o.x) / r.width, 0, 1), y: clamp(o.iy + (ev.clientY - o.y) / r.height, 0, 1) })
      } else if (kind === 'scale') {
        const k = Math.hypot(ev.clientX - cx, ev.clientY - cy) / d0
        patch(id, it.k === 'text' ? { size: clamp(s0 * k, 0.02, 0.7) } : { w: clamp(s0 * k, 0.04, 1.6) })
      } else {
        patch(id, { rot: (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI + 90 })
      }
    }
    const upf = () => {
      window.removeEventListener('pointermove', mv)
      window.removeEventListener('pointerup', upf)
    }
    window.addEventListener('pointermove', mv)
    window.addEventListener('pointerup', upf)
  }

  const undo = () => {
    if (mode === 'markup' || mode === 'rub') {
      if (undoS.current.length) { redoS.current.push(marks.current); marks.current = undoS.current.pop(); bump() }
    } else if (mode === 'insert') {
      if (itemHist.current.length) { itemRedo.current.push(itemsRef.current); setItems(itemHist.current.pop()); setSel(null) }
    } else if (mode === 'erase') { erases.current.pop(); bump() }
    else if (mode === 'comment') setPins((a) => a.slice(0, -1))
  }
  const redo = () => {
    if ((mode === 'markup' || mode === 'rub') && redoS.current.length) { undoS.current.push(marks.current); marks.current = redoS.current.pop(); bump() }
    else if (mode === 'insert' && itemRedo.current.length) { itemHist.current.push(itemsRef.current); setItems(itemRedo.current.pop()); setSel(null) }
  }
  fnRef.current = { undo: undo, redo: redo, del: delSel }

  const resetLayers = () => {
    marks.current = []
    undoS.current = []
    redoS.current = []
    erases.current = []
    live.current = null
    itemHist.current = []
    itemRedo.current = []
    setItems([])
    setSel(null)
    setRing(null)
    setPins([])
    setTbox(null)
    setRatio(0)
    setPrompt('')
    bump()
  }
  const back = () => {
    if (mode === 'rub' || mode === 'insert') resetLayers()
    setMode('home')
    setErr('')
  }
  const openInsert = () => { setLib(loadLib()); setMode('insert') }
  const onFile = (e) => {
    const f = e.target.files && e.target.files[0]
    e.target.value = ''
    if (!f) return
    const r = new FileReader()
    r.onload = () => addImg(String(r.result))
    r.readAsDataURL(f)
  }

  const buildMask = (kind) => {
    const m = document.createElement('canvas')
    m.width = MN
    m.height = MN
    const c = m.getContext('2d')
    c.fillStyle = '#000'
    c.fillRect(0, 0, MN, MN)
    c.fillStyle = '#fff'
    c.strokeStyle = '#fff'
    c.lineCap = 'round'
    c.lineJoin = 'round'
    if (kind === 'all') c.fillRect(0, 0, MN, MN)
    if (kind === 'sky') c.fillRect(0, 0, MN, MN * 0.5)
    if (kind === 'erase') {
      for (const s of erases.current) {
        c.lineWidth = s.size * MN
        c.beginPath()
        if (s.pts.length === 1) {
          c.arc(s.pts[0][0] * MN, s.pts[0][1] * MN, (s.size * MN) / 2, 0, 6.2832)
          c.fill()
        } else {
          c.moveTo(s.pts[0][0] * MN, s.pts[0][1] * MN)
          for (let i = 1; i < s.pts.length; i++) c.lineTo(s.pts[i][0] * MN, s.pts[i][1] * MN)
          c.stroke()
        }
      }
    }
    if (kind === 'pins') {
      for (const p of pins) {
        c.beginPath()
        c.arc(p.x * MN, p.y * MN, MN * 0.08, 0, 6.2832)
        c.fill()
      }
    }
    return m.toDataURL('image/png')
  }

  const base = apiBase || (() => { try { return new URL(src).origin } catch (e) { return '' } })()
  const callEdit = async (opts, q, label) => {
    setBusy(label)
    setErr('')
    try {
      const body = { prompt: q, mask: opts.mask }
      if (opts.image) body.image = opts.image
      else if (String(cur).indexOf('data:') === 0) body.image = cur
      else body.url = cur
      const r = await fetch(base + '/api/image-edit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const j = await r.json().catch(() => ({}))
      if (!r.ok || !j.url) throw new Error(j.error || 'status ' + r.status)
      setCur(j.url)
      resetLayers()
      setMode('home')
      if (onApply) onApply(j.url)
    } catch (e) {
      setErr('Could not edit: ' + (e && e.message ? e.message : 'try again'))
    }
    setBusy('')
  }

  const finish = (dataUrl) => {
    setCur(dataUrl)
    resetLayers()
    setMode('home')
    if (onApply) onApply(dataUrl)
  }
  const blocked = () => setErr('This image (or a Library image you added) blocks browser editing (CORS). Restart the backend, press Ctrl+F5, or use Magic erase or Comment.')
  const flatten = () => {
    try {
      const c = document.createElement('canvas')
      c.width = nat.w
      c.height = nat.h
      const ctx = c.getContext('2d')
      ctx.drawImage(img.current, 0, 0, nat.w, nat.h)
      drawItems(ctx, nat.w, nat.h, marks.current)
      drawObjs(ctx, nat.w, nat.h, itemsRef.current, imgEls.current)
      return c.toDataURL('image/png')
    } catch (e) { blocked(); return null }
  }
  const commit = () => {
    if (!marks.current.length && !itemsRef.current.length) { setErr(mode === 'insert' ? 'Add something to the image first.' : 'Rub out something first.'); return }
    const flat = flatten()
    if (flat) finish(flat)
  }
  const applyCrop = () => {
    if (!ratio) { setErr('Pick a size first.'); return }
    try {
      const r = cropRect()
      const c = document.createElement('canvas')
      c.width = Math.round(r.w * nat.w)
      c.height = Math.round(r.h * nat.h)
      c.getContext('2d').drawImage(img.current, r.x * nat.w, r.y * nat.h, c.width, c.height, 0, 0, c.width, c.height)
      finish(c.toDataURL('image/png'))
    } catch (e) { blocked() }
  }
  const removeBg = () => setErr('Remove BG needs a background-remover that is not set up yet. Use Magic erase to paint out objects.')
  const download = () => {
    const a = document.createElement('a')
    a.href = cur
    a.download = 'stoic-image.png'
    a.target = '_blank'
    a.click()
  }

  const send = () => {
    if (busy) return
    const q = prompt.trim()
    setErr('')
    if (mode === 'erase') {
      if (!erases.current.length) { setErr('Paint over the area to erase first.'); return }
      callEdit({ mask: buildMask('erase') }, q || 'Remove the marked object and fill the area naturally to match the surroundings', 'Erasing...')
    } else if (mode === 'comment') {
      const ok = pins.filter((p) => p.text.trim())
      if (!ok.length) { setErr('Click the image and type what to change.'); return }
      const t = pins.map((p, i) => (p.text.trim() ? 'Edit ' + (i + 1) + ': ' + p.text.trim() : '')).filter(Boolean).join('. ')
      callEdit({ mask: buildMask('pins') }, t + (q ? '. ' + q : ''), 'Applying comments...')
    } else if (mode === 'markup' || mode === 'rub' || mode === 'insert') {
      if (!marks.current.length && !itemsRef.current.length) { setErr(mode === 'insert' ? 'Add something to the image first.' : 'Draw on the image first.'); return }
      const flat = flatten()
      if (!flat) return
      finish(flat)
      if (q) setErr('Saved your changes. AI edits by instruction are not supported yet - use Magic erase or Comment.')
    } else {
      if (!q) { setErr('Type what to change, for example: add flying birds.'); return }
      const skyW = /bird|sky|cloud|sun|moon|star|plane|rain|rainbow|sunset|sunrise|fog|mist/i.test(q)
      callEdit({ mask: buildMask(skyW ? 'sky' : 'all') }, 'Keep the same scene and composition. ' + q, 'Editing...')
    }
  }

  const ar = nat.w / nat.h
  const cH = Math.round(CW / ar)
  const cursor = mode === 'comment' ? 'copy' : rubbing ? 'none' : mode === 'markup' ? (tool === 'text' ? 'text' : tool === 'pen' || tool === 'hl' ? PEN_CUR : 'crosshair') : mode === 'erase' ? 'crosshair' : 'default'

  const colorRow = (
    <div className="ie-row">
      {COLORS.map((c) => (
        <button key={c} className={'ie-sw' + (color === c ? ' on' : '')} style={{ background: c }} onClick={() => setCol(c)} />
      ))}
      <label className="ie-custom" title="Custom color"><input type="color" value={color} onChange={(e) => setCol(e.target.value)} /></label>
    </div>
  )

  return createPortal(
    <div className={'ie-ov' + (side ? ' side' : '')} style={side ? { left: 'auto', width: sideW + 'px', '--iew': (sideW - 40) + 'px' } : undefined} onClick={(e) => e.stopPropagation()}>
      <div className="ie-corner">
        <button className="ie-pillbtn" onClick={() => setSide(!side)}>{side ? 'Full screen' : 'Open in side panel'}</button>
        <button className="ie-pillbtn" onClick={() => setZoom(ZOOMS[(ZOOMS.indexOf(zoom) + 1) % ZOOMS.length])}>{Math.round(zoom * 100)}%</button>
        <button className="ie-circ" onClick={download} title="Download"><Download size={16} /></button>
        <button className="ie-circ" onClick={onClose} title="Close"><X size={16} /></button>
      </div>

      {(mode === 'markup' || mode === 'erase' || mode === 'rub') && (
        <div className="ie-vs"><input type="range" min="0.006" max="0.05" step="0.002" value={size} onChange={(e) => setSize(Number(e.target.value))} /></div>
      )}

      <div className="ie-scroll">
        <div ref={stageRef} className="ie-stage" style={{ aspectRatio: nat.w + '/' + nat.h, width: 'calc(min(var(--iew, 92vw), (100vh - 340px) * ' + ar + ') * ' + zoom + ')' }}>
          <img
            key={String(cors) + cur}
            ref={img}
            className="ie-base"
            src={cur}
            alt=""
            draggable={false}
            crossOrigin={cors ? 'anonymous' : undefined}
            onLoad={(e) => setNat({ w: e.target.naturalWidth || 1, h: e.target.naturalHeight || 1 })}
            onError={() => { if (cors) setCors(false) }}
          />
          <canvas ref={cv} width={CW} height={cH} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => setRing(null)} style={{ cursor: cursor }} />
          {rubbing && ring && (
            <div className="ie-ring" style={{ left: ring[0] + 'px', top: ring[1] + 'px', width: size * 1.8 * sw + 'px', height: size * 1.8 * sw + 'px' }} />
          )}
          {tbox && (
            <input
              className="ie-tbox"
              autoFocus
              value={tbox.v}
              style={{ left: tbox.x * 100 + '%', top: tbox.y * 100 + '%', color: color }}
              onChange={(e) => setTbox({ ...tbox, v: e.target.value })}
              onBlur={commitText}
              onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur() }}
            />
          )}
          {mode === 'comment' && pins.map((p, i) => (
            <div key={i} className="ie-pin" style={{ left: p.x * 100 + '%', top: p.y * 100 + '%' }}>
              <div className="ie-dot">{i + 1}</div>
              <input
                autoFocus={i === pins.length - 1}
                value={p.text}
                placeholder="What to change here?"
                onChange={(e) => { const v = e.target.value; setPins((a) => a.map((q, j) => (j === i ? { ...q, text: v } : q))) }}
                onKeyDown={(e) => { if (e.key === 'Enter') send() }}
              />
            </div>
          ))}
          {mode === 'insert' && (
            <div className="ie-objs">
              {items.map((it) => {
                const on = sel === it.id
                const st = { left: it.x * 100 + '%', top: it.y * 100 + '%', transform: 'translate(-50%,-50%) rotate(' + (it.rot || 0) + 'deg)', opacity: it.op == null ? 1 : it.op }
                return (
                  <div
                    key={it.id}
                    className={'ie-obj' + (on ? ' on' : '')}
                    style={st}
                    onPointerDown={(e) => grab(e, it.id, 'move')}
                    onDoubleClick={() => { if (it.k === 'text') { const v = window.prompt('Edit text', it.text); if (v != null && v.trim()) patch(it.id, { text: v }) } }}
                  >
                    {it.k === 'text' && (
                      <span style={{ display: 'block', whiteSpace: 'nowrap', lineHeight: 1, fontSize: it.size * sw + 'px', color: it.color, fontFamily: it.font, fontWeight: it.bold ? 700 : 400, textShadow: it.shadow ? '0 2px 6px rgba(0,0,0,.65)' : 'none' }}>{it.text}</span>
                    )}
                    {it.k === 'shape' && (
                      <svg width={it.w * sw} height={it.w * sw} viewBox="0 0 100 100" style={{ display: 'block' }}><path d={it.d} fill={it.color} fillRule="evenodd" /></svg>
                    )}
                    {it.k === 'img' && (
                      <img
                        key={it.taint ? 't' : 'c'}
                        ref={(el) => { if (el) imgEls.current[it.id] = el }}
                        src={it.src}
                        alt=""
                        draggable={false}
                        crossOrigin={it.taint ? undefined : 'anonymous'}
                        onLoad={(e) => { const rr = e.target.naturalWidth / (e.target.naturalHeight || 1); if (rr && Math.abs(rr - (it.ar || 1)) > 0.001) patch(it.id, { ar: rr }) }}
                        onError={() => { if (!it.taint) patch(it.id, { taint: true }) }}
                        style={{ display: 'block', width: it.w * sw + 'px', height: (it.w * sw) / (it.ar || 1) + 'px' }}
                      />
                    )}
                    {on && (
                      <>
                        <span className="ie-hd ie-hs" title="Resize" onPointerDown={(e) => grab(e, it.id, 'scale')} />
                        <span className="ie-hd ie-hr" title="Rotate" onPointerDown={(e) => grab(e, it.id, 'rot')} />
                      </>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          {busy && <div className="ie-busy"><span className="ie-spin" />{busy}</div>}
        </div>
      </div>

      {err && <div className="ie-err">{err}</div>}

      <div className="ie-dock">
        {mode === 'home' && (
          <div className="ie-row">
            <button className="ie-t" onClick={() => setMode('markup')}><Pencil size={15} /> Markup</button>
            <button className="ie-t" onClick={() => setMode('rub')}><Eraser size={15} /> Eraser</button>
            <button className="ie-t" onClick={openInsert}><Plus size={15} /> Insert</button>
            <button className="ie-t" onClick={() => setMode('comment')}><MessageSquare size={15} /> Comment</button>
            <button className="ie-t" onClick={() => setMode('erase')}><Sparkles size={15} /> Magic erase</button>
            <button className="ie-t" onClick={removeBg}><ImageOff size={15} /> Remove BG</button>
            <button className="ie-t" onClick={() => setMode('resize')}><Crop size={15} /> Resize</button>
          </div>
        )}
        {mode === 'markup' && (
          <>
            <div className="ie-row">
              {TOOLS.map((t) => (
                <button key={t[0]} title={t[1]} className={'ie-i' + (tool === t[0] ? ' on' : '')} onClick={() => setTool(t[0])}>{ICONS[t[0]]}</button>
              ))}
              <span className="ie-sep" />
              <button className="ie-i" title="Undo" onClick={undo}><Undo2 size={17} /></button>
              <button className="ie-i" title="Redo" onClick={redo}><Redo2 size={17} /></button>
              <button className="ie-apply" onClick={commit}><Check size={15} /> Done</button>
              <button className="ie-i" title="Back" onClick={back}><X size={17} /></button>
            </div>
            {colorRow}
          </>
        )}
        {mode === 'rub' && (
          <div className="ie-row">
            <span className="ie-hint">Drag on the image to rub out real pixels</span>
            <button className="ie-i" title="Undo" onClick={undo}><Undo2 size={17} /></button>
            <button className="ie-i" title="Redo" onClick={redo}><Redo2 size={17} /></button>
            <button className="ie-apply" onClick={commit}><Check size={15} /> Done</button>
            <button className="ie-i" title="Cancel" onClick={back}><X size={17} /></button>
          </div>
        )}
        {mode === 'insert' && (
          <>
            <div className="ie-row">
              {[['library', 'Library'], ['upload', 'Upload'], ['text', 'Text'], ['stickers', 'Stickers'], ['shapes', 'Shapes']].map((t) => (
                <button key={t[0]} className={'ie-chip' + (itab === t[0] ? ' on' : '')} onClick={() => { setItab(t[0]); if (t[0] === 'library') setLib(loadLib()) }}>{t[1]}</button>
              ))}
              <span className="ie-sep" />
              <button className="ie-i" title="Undo" onClick={undo}><Undo2 size={17} /></button>
              <button className="ie-i" title="Redo" onClick={redo}><Redo2 size={17} /></button>
              <button className="ie-apply" onClick={commit}><Check size={15} /> Done</button>
              <button className="ie-i" title="Cancel" onClick={back}><X size={17} /></button>
            </div>
            {itab === 'library' && (
              <div className="ie-row ie-lib">
                {lib.length ? lib.map((l, n) => (
                  <button key={(l.id || '') + n} className="ie-th" title={l.name || ''} onClick={() => addImg(l.url)}><img src={l.url} alt="" /></button>
                )) : <span className="ie-hint">No images in your Library yet. Generate one, or use Upload.</span>}
              </div>
            )}
            {itab === 'upload' && (
              <div className="ie-row">
                <label className="ie-apply ie-file"><Upload size={15} /> Choose image<input type="file" accept="image/*" onChange={onFile} /></label>
              </div>
            )}
            {itab === 'text' && (
              <>
                <div className="ie-row">
                  <input className="ie-tin" value={ttext} onChange={(e) => setTtext(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') addText() }} placeholder="Type text" />
                  <button className="ie-apply" onClick={addText}><Plus size={15} /> Add</button>
                </div>
                <div className="ie-row">
                  <select className="ie-sel" value={tdef.font} onChange={(e) => setT({ font: e.target.value })}>
                    {FONTS.map((f) => <option key={f[0]} value={f[1]}>{f[0]}</option>)}
                  </select>
                  <button className={'ie-chip' + (tdef.bold ? ' on' : '')} onClick={() => setT({ bold: !tdef.bold })}>Bold</button>
                  <button className={'ie-chip' + (tdef.shadow ? ' on' : '')} onClick={() => setT({ shadow: !tdef.shadow })}>Shadow</button>
                  <span className="ie-hint">Double-click text to edit</span>
                </div>
              </>
            )}
            {itab === 'stickers' && (
              <div className="ie-row ie-emo">
                {EMOJI.map((em, n) => <button key={n} className="ie-em" onClick={() => addEmoji(em)}>{em}</button>)}
              </div>
            )}
            {itab === 'shapes' && (
              <div className="ie-row">
                {SHAPES.map((s) => (
                  <button key={s[0]} className="ie-i" title={s[0]} onClick={() => addShape(s)}>
                    <svg width="22" height="22" viewBox="0 0 100 100"><path d={s[1]} fill="currentColor" fillRule="evenodd" /></svg>
                  </button>
                ))}
              </div>
            )}
            {(itab === 'text' || itab === 'shapes') && colorRow}
            {selIt && (
              <div className="ie-row">
                <span className="ie-hint">Selected</span>
                <input type="range" min="0.1" max="1" step="0.05" value={selIt.op == null ? 1 : selIt.op} onChange={(e) => patch(selIt.id, { op: Number(e.target.value) })} />
                <button className="ie-i" title="Duplicate" onClick={dupSel}><Copy size={16} /></button>
                <button className="ie-chip" title="Bring to front" onClick={frontSel}>Front</button>
                <button className="ie-i" title="Delete" onClick={delSel}><Trash2 size={16} /></button>
              </div>
            )}
          </>
        )}
        {mode === 'comment' && (
          <div className="ie-row">
            <span className="ie-hint">Click the image to drop a comment pin</span>
            <button className="ie-i" onClick={undo}><Undo2 size={17} /></button>
            <button className="ie-i" onClick={back}><X size={17} /></button>
          </div>
        )}
        {mode === 'erase' && (
          <div className="ie-row">
            <span className="ie-hint">Magic erase: paint over what to remove, then send</span>
            <button className="ie-i" onClick={undo}><Undo2 size={17} /></button>
            <button className="ie-i" onClick={back}><X size={17} /></button>
          </div>
        )}
        {mode === 'resize' && (
          <div className="ie-row">
            {RATIOS.map((r, i) => (
              <button key={r[0]} className={'ie-chip' + (ratio === i ? ' on' : '')} onClick={() => setRatio(i)}>{r[0]}</button>
            ))}
            <button className="ie-apply" onClick={applyCrop}><Check size={15} /> Apply</button>
            <button className="ie-i" onClick={back}><X size={17} /></button>
          </div>
        )}
      </div>

      <div className="ie-ask">
        <input
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') send() }}
          placeholder={mode === 'home' ? 'Tell Stoic what to change...' : 'Add instructions'}
        />
        <button className="ie-send" onClick={send} disabled={!!busy} title="Send"><ArrowUp size={18} /></button>
      </div>
    </div>,
    document.body
  )
}

if (typeof document !== 'undefined') {
  ;['ie-css', 'ie-css-v3', 'ie-css-v4'].forEach((id) => { const o = document.getElementById(id); if (o) o.remove() })
  const st = document.createElement('style')
  st.id = 'ie-css-v4'
  st.textContent = `
.ie-ov{position:fixed;inset:0;z-index:99999;background:rgba(8,8,8,.9);backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);color:#eee;font-family:inherit}
.ie-ov.side{background:#111;backdrop-filter:none;-webkit-backdrop-filter:none;border-left:1px solid #2a2a2a;box-shadow:-24px 0 60px rgba(0,0,0,.5)}
.ie-corner{position:absolute;top:12px;right:14px;left:14px;z-index:5;display:flex;gap:8px;align-items:center;justify-content:flex-end}
.ie-pillbtn{border:1px solid #2e2e2e;background:#1d1d1d;color:#ddd;border-radius:999px;padding:7px 14px;font-size:13px;cursor:pointer;white-space:nowrap}
.ie-circ{flex:0 0 auto;width:34px;height:34px;border-radius:50%;border:1px solid #2e2e2e;background:#1d1d1d;color:#ddd;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ie-circ:hover,.ie-pillbtn:hover{background:#2a2a2a}
.ie-scroll{position:absolute;inset:0;display:flex;overflow:auto;padding:64px 20px 300px}
.ie-ov.side .ie-scroll{padding:64px 14px 300px}
.ie-stage{position:relative;margin:auto;flex:0 0 auto;max-width:none;border-radius:6px;background-color:#1a1a1a;background-image:linear-gradient(45deg,#2c2c2c 25%,transparent 25%,transparent 75%,#2c2c2c 75%),linear-gradient(45deg,#2c2c2c 25%,transparent 25%,transparent 75%,#2c2c2c 75%);background-size:20px 20px;background-position:0 0,10px 10px}
.ie-base{position:absolute;inset:0;width:100%;height:100%;opacity:0;user-select:none;pointer-events:none}
.ie-stage canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;border-radius:6px}
.ie-ring{position:absolute;z-index:4;border:1.5px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.6);border-radius:50%;transform:translate(-50%,-50%);pointer-events:none}
.ie-objs{position:absolute;inset:0;pointer-events:none;z-index:3}
.ie-obj{position:absolute;pointer-events:auto;cursor:move;touch-action:none;user-select:none}
.ie-obj.on{outline:1.5px dashed #6aa0ff;outline-offset:4px}
.ie-obj img{pointer-events:none;user-select:none}
.ie-hd{position:absolute;width:14px;height:14px;border-radius:50%;background:#fff;border:2px solid #2f6bff;touch-action:none}
.ie-hs{right:-14px;bottom:-14px;cursor:nwse-resize}
.ie-hr{left:50%;top:-32px;margin-left:-7px;cursor:grab}
.ie-tbox{position:absolute;z-index:4;background:rgba(0,0,0,.35);border:1px dashed #888;border-radius:4px;padding:2px 6px;font-size:22px;font-weight:600;outline:none;min-width:120px}
.ie-pin{position:absolute;z-index:4;transform:translate(-50%,-50%)}
.ie-dot{width:24px;height:24px;border-radius:50%;background:#2f6bff;color:#fff;font-size:12px;font-weight:600;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 8px rgba(0,0,0,.5)}
.ie-pin input{position:absolute;top:30px;left:50%;transform:translateX(-50%);width:210px;background:#1d1d1d;border:1px solid #3a3a3a;border-radius:10px;padding:8px 10px;color:#fff;font-size:13px;outline:none}
.ie-busy{position:absolute;inset:0;z-index:6;border-radius:6px;background:rgba(10,10,10,.72);display:flex;align-items:center;justify-content:center;gap:10px;font-size:14px;color:#fff}
.ie-spin{width:16px;height:16px;border-radius:50%;border:2px solid #444;border-top-color:#2f6bff;animation:ieSpin .8s linear infinite}
@keyframes ieSpin{to{transform:rotate(360deg)}}
.ie-vs{position:absolute;left:30px;top:50%;transform:translateY(-50%);z-index:5;height:170px;display:flex;align-items:center;background:#1d1d1d;border:1px solid #2e2e2e;border-radius:999px;padding:12px 6px}
.ie-ov.side .ie-vs{left:10px}
.ie-vs input{writing-mode:vertical-lr;direction:rtl;height:146px;width:20px}
.ie-err{position:absolute;left:60px;right:60px;top:20px;z-index:6;text-align:center;font-size:12.5px;color:#ffb4b4}
.ie-dock{position:absolute;left:50%;bottom:86px;transform:translateX(-50%);z-index:5;display:flex;flex-direction:column;align-items:center;gap:6px;background:#232323;border:1px solid #333;border-radius:14px;padding:6px 8px;max-width:94vw;max-height:calc(100vh - 160px);overflow:auto}
.ie-ov.side .ie-dock{left:12px;right:12px;transform:none;max-width:none}
.ie-row{display:flex;align-items:center;justify-content:center;gap:4px;flex-wrap:wrap}
.ie-sep{width:1px;height:20px;background:#3a3a3a;margin:0 4px}
.ie-t{display:flex;align-items:center;gap:6px;border:0;background:transparent;color:#cfcfcf;padding:8px 11px;border-radius:9px;font-size:13px;cursor:pointer;white-space:nowrap}
.ie-t:hover{background:#333;color:#fff}
.ie-i{width:34px;height:32px;border:0;border-radius:9px;background:transparent;color:#cfcfcf;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ie-i:hover{background:#333}
.ie-i.on{background:#3a3a3a;color:#fff}
.ie-sw{width:20px;height:20px;border-radius:50%;border:2px solid #444;cursor:pointer;padding:0}
.ie-sw.on{border-color:#fff;box-shadow:0 0 0 2px #232323 inset}
.ie-custom{position:relative;width:22px;height:22px;border-radius:50%;overflow:hidden;border:2px solid #555;background:conic-gradient(red,yellow,lime,aqua,blue,magenta,red);cursor:pointer;display:block}
.ie-custom input{position:absolute;inset:-6px;opacity:0;cursor:pointer;width:40px;height:40px}
.ie-hint{font-size:13px;color:#9a9a9a;padding:0 8px}
.ie-chip{border:0;background:transparent;color:#cfcfcf;border-radius:9px;padding:8px 10px;font-size:13px;cursor:pointer}
.ie-chip:hover{background:#333}
.ie-chip.on{background:#3a3a3a;color:#fff}
.ie-apply{display:flex;align-items:center;gap:5px;border:0;background:#2f6bff;color:#fff;border-radius:9px;padding:8px 12px;font-size:13px;font-weight:600;cursor:pointer}
.ie-file{position:relative;overflow:hidden}
.ie-file input{position:absolute;inset:0;opacity:0;cursor:pointer;width:100%;height:100%}
.ie-tin{width:170px;background:#1a1a1a;border:1px solid #3a3a3a;border-radius:8px;padding:7px 10px;color:#fff;font-size:13px;outline:none}
.ie-sel{background:#1a1a1a;color:#ddd;border:1px solid #3a3a3a;border-radius:8px;padding:6px 8px;font-size:13px}
.ie-lib{flex-wrap:nowrap;overflow-x:auto;max-width:min(560px,86vw);justify-content:flex-start}
.ie-th{flex:0 0 auto;width:56px;height:56px;border:1px solid #3a3a3a;border-radius:8px;overflow:hidden;padding:0;background:#111;cursor:pointer}
.ie-th img{width:100%;height:100%;object-fit:cover;display:block}
.ie-emo{max-width:min(420px,86vw);max-height:92px;overflow:auto}
.ie-em{border:0;background:transparent;font-size:22px;cursor:pointer;border-radius:8px;padding:2px 5px}
.ie-em:hover{background:#333}
.ie-ask{position:absolute;left:50%;bottom:20px;transform:translateX(-50%);z-index:5;width:min(720px,92vw);display:flex;align-items:center;gap:8px;background:#1c1c1c;border:1px solid #333;border-radius:999px;padding:7px 7px 7px 20px}
.ie-ov.side .ie-ask{width:calc(100% - 24px)}
.ie-ask input{flex:1;background:transparent;border:0;outline:none;color:#fff;font-size:15px}
.ie-send{width:38px;height:38px;border-radius:50%;border:0;background:#2f6bff;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ie-send:disabled{opacity:.5}
`
  document.head.appendChild(st)
}
if (typeof document !== 'undefined') {
  const o5 = document.getElementById('ie-css-v5'); if (o5) o5.remove()
  const s5 = document.createElement('style')
  s5.id = 'ie-css-v5'
  s5.textContent = `
.ie-ov .ie-ask{background:#0d0d0c;border:1px solid #26262a;border-left:3px solid #7C83DB;border-radius:14px;padding:10px 10px 10px 14px;display:flex;flex-wrap:wrap;align-items:center;gap:8px;box-shadow:0 0 0 1px rgba(124,131,219,.08),0 18px 50px rgba(0,0,0,.6)}
.ie-ov .ie-ask input{flex:1 1 200px;min-width:0;background:transparent;border:0;outline:0;color:#f1efe9;font-size:14px;letter-spacing:.2px}
.ie-ov .ie-ask input::placeholder{color:#6b6b72}
.ie-ov .ie-ask .ie-send{background:#CC785C;color:#0d0d0c;border-radius:10px;width:36px;height:36px;border:0}
.ie-chips{flex:0 0 100%;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.ie-tag{display:inline-flex;gap:5px;align-items:center;color:#7C83DB;font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin-right:4px}
.ie-chip{background:transparent;border:1px dashed #3a3a42;color:#a8a8b0;border-radius:8px;padding:4px 10px;font-size:12px;cursor:pointer}
.ie-chip:hover{border-color:#7C83DB;color:#fff}
`
  document.head.appendChild(s5)
}
if (typeof document !== 'undefined') {
  ;['ie-css-v5','ie-css-v6'].forEach((id) => { const o = document.getElementById(id); if (o) o.remove() })
  const s6 = document.createElement('style')
  s6.id = 'ie-css-v6'
  s6.textContent = `
.ie-ov .ie-ask{display:flex!important;flex-wrap:nowrap!important;align-items:center!important;gap:10px!important;background:#0d0d0c!important;border:1.5px solid #cfcfcf!important;border-left:1.5px solid #cfcfcf!important;border-radius:18px!important;padding:7px 8px 7px 18px!important;box-shadow:none!important;min-height:0!important;box-sizing:border-box}
.ie-ov .ie-ask input{flex:1 1 auto!important;min-width:0;background:transparent!important;border:0!important;outline:0!important;color:#f1efe9!important;font-size:15px!important;height:34px}
.ie-ov .ie-ask input::placeholder{color:#7a7a80!important}
.ie-ov .ie-ask .ie-send{flex:0 0 auto;width:38px!important;height:38px!important;border-radius:50%!important;background:#ffffff!important;color:#0d0d0c!important;border:0!important;display:flex;align-items:center;justify-content:center}
.ie-ov .ie-ask .ie-send:disabled{opacity:.5}
`
  document.head.appendChild(s6)
}