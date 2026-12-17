import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import OldPreview from './AttachmentPreviewOld'

const IMG_EXT = /\.(png|jpe?g|gif|webp|bmp|svg|avif)$/i
const isBlob = (x) => typeof Blob !== 'undefined' && x instanceof Blob

function pick(file) {
  if (!file) return null
  if (typeof file === 'string') return file
  if (isBlob(file)) return file
  if (isBlob(file.file)) return file.file
  const keys = ['url', 'previewUrl', 'preview', 'dataUrl', 'dataURL', 'src', 'thumbnail', 'thumb', 'blobUrl', 'objectUrl', 'imageUrl', 'image']
  for (const k of keys) {
    const v = file[k]
    if (typeof v === 'string' && v) return v
  }
  return null
}

function isImage(file, src) {
  const meta = file && typeof file === 'object' && !isBlob(file) ? file : {}
  const type = String(meta.type || meta.mime || meta.mimeType || meta.mimetype || '')
  const name = String(meta.name || meta.filename || '')
  if (/^image/i.test(type)) return true
  if (IMG_EXT.test(name)) return true
  if (typeof src === 'string' && (/^data:image\//i.test(src) || /\/api\/files\//.test(src) || IMG_EXT.test(src.split('?')[0]))) return true
  return false
}

const bs = { width: 36, height: 36, borderRadius: 18, border: 'none', background: 'transparent', color: '#ececea', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', fontSize: 20, lineHeight: 1, padding: 0, flexShrink: 0 }

function ImageViewer({ src, name, onClose }) {
  const [url, setUrl] = useState(typeof src === 'string' ? src : '')
  const [scale, setScale] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [bad, setBad] = useState(false)
  const drag = useRef(null)
  const moved = useRef(false)

  useEffect(() => {
    if (typeof src === 'string') { setUrl(src); return undefined }
    const u = URL.createObjectURL(src)
    setUrl(u)
    return () => { try { URL.revokeObjectURL(u) } catch (e) {} }
  }, [src])
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape' && onClose) onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const zoom = (d) => setScale((s) => { const n = Math.min(5, Math.max(1, +(s + d).toFixed(2))); if (n === 1) setPos({ x: 0, y: 0 }); return n })
  const reset = () => { setScale(1); setPos({ x: 0, y: 0 }) }
  const download = async (e) => {
    e.stopPropagation()
    const fname = name || 'image.png'
    try {
      const b = await (await fetch(url)).blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(b); a.download = fname
      document.body.appendChild(a); a.click(); a.remove()
    } catch (err) { window.open(url, '_blank') }
  }
  const down = (e) => { if (scale <= 1) return; drag.current = { x: e.clientX - pos.x, y: e.clientY - pos.y }; moved.current = false; e.currentTarget.setPointerCapture(e.pointerId) }
  const move = (e) => { if (!drag.current) return; moved.current = true; setPos({ x: e.clientX - drag.current.x, y: e.clientY - drag.current.y }) }
  const up = () => { drag.current = null }

  return createPortal(
    <div onClick={() => { if (!moved.current && onClose) onClose(); moved.current = false }} onWheel={(e) => zoom(e.deltaY < 0 ? 0.25 : -0.25)} style={{ position: 'fixed', inset: 0, zIndex: 10000, background: 'rgba(0,0,0,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
      <div onClick={(e) => e.stopPropagation()} style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 2, padding: 4, borderRadius: 999, background: '#141413', border: '1px solid #2a2a28', zIndex: 2 }}>
        <button title="Zoom out" onClick={() => zoom(-0.5)} style={bs}>{'\u2212'}</button>
        <button title="Reset zoom" onClick={reset} style={{ ...bs, width: 56, fontSize: 13, fontVariantNumeric: 'tabular-nums' }}>{Math.round(scale * 100) + '%'}</button>
        <button title="Zoom in" onClick={() => zoom(0.5)} style={bs}>+</button>
        <button title="Download" onClick={download} style={bs}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 4v11M7 11l5 5 5-5M5 20h14" /></svg>
        </button>
        <button title="Close" onClick={(e) => { e.stopPropagation(); if (onClose) onClose() }} style={bs}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      </div>
      {bad ? (
        <div onClick={(e) => e.stopPropagation()} style={{ color: '#bbb', fontSize: 14 }}>Preview not available. Attach this image again.</div>
      ) : url ? (
        <img src={url} alt={name || ''} draggable={false} onError={() => setBad(true)} onClick={(e) => e.stopPropagation()} onPointerDown={down} onPointerMove={move} onPointerUp={up}
          style={{ maxWidth: '92vw', maxHeight: '78vh', marginTop: 56, objectFit: 'contain', borderRadius: 10, boxShadow: '0 20px 60px rgba(0,0,0,.6)', transform: 'translate(' + pos.x + 'px,' + pos.y + 'px) scale(' + scale + ')', transition: drag.current ? 'none' : 'transform .15s ease', cursor: scale > 1 ? 'grab' : 'default', userSelect: 'none', touchAction: 'none' }} />
      ) : null}
    </div>,
    document.body
  )
}

export default function AttachmentPreview(props) {
  const src = pick(props.file)
  if (src && isImage(props.file, src)) return <ImageViewer src={src} name={props.file && (props.file.name || props.file.originalName)} onClose={props.onClose} />
  return createPortal(<OldPreview {...props} />, document.body)
}