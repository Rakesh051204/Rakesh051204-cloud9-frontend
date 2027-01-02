import { useEffect } from 'react'
import { createPortal } from 'react-dom'

const CSS = `
.tm-ov{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.55);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);animation:tmIn .25s ease both}
@keyframes tmIn{from{opacity:0}to{opacity:1}}
.tm-box{width:min(900px,94vw);background:#111110;border:1px solid rgba(255,255,255,.12);border-radius:18px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.6)}
.tm-top{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px;color:#eee;font-size:14px}
.tm-top b{font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.tm-act{display:flex;gap:10px;align-items:center}
.tm-act a,.tm-act button{background:none;border:0;color:#ccc;cursor:pointer;font-size:18px;line-height:1;text-decoration:none;padding:2px 6px}
.tm-act a:hover,.tm-act button:hover{color:#fff}
.tm-vid{aspect-ratio:16/9;background:#000}
.tm-vid iframe{width:100%;height:100%;border:0;display:block}
`

export default function TrailerModal({ embed, title, onClose }) {
  useEffect(() => {
    const k = (e) => { if (e.key === 'Escape' && onClose) onClose() }
    window.addEventListener('keydown', k)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { window.removeEventListener('keydown', k); document.body.style.overflow = prev }
  }, [onClose])
  if (!embed) return null
  const src = embed + (embed.indexOf('?') === -1 ? '?' : '&') + 'autoplay=1&rel=0'
  const m = String(embed).match(/\/embed\/([^?/]+)/)
  const watch = m ? 'https://www.youtube.com/watch?v=' + m[1] : embed
  return createPortal(
    <div className="tm-ov" onClick={onClose}>
      <style>{CSS}</style>
      <div className="tm-box" onClick={(e) => e.stopPropagation()}>
        <div className="tm-top">
          <b>{title || 'Trailer'}</b>
          <div className="tm-act">
            <a href={watch} target="_blank" rel="noopener noreferrer" title="Open on YouTube">&#8599;</a>
            <button type="button" onClick={onClose} title="Close">&#10005;</button>
          </div>
        </div>
        <div className="tm-vid"><iframe src={src} title={title || 'Trailer'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" /></div>
      </div>
    </div>,
    document.body
  )
}