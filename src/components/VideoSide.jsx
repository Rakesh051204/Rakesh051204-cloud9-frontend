import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'

function Panel() {
  const [v, setV] = useState(null)
  useEffect(() => {
    const on = (e) => setV(e.detail || null)
    const key = (e) => { if (e.key === 'Escape') setV(null) }
    window.addEventListener('stoic-video', on)
    window.addEventListener('keydown', key)
    return () => { window.removeEventListener('stoic-video', on); window.removeEventListener('keydown', key) }
  }, [])
  useEffect(() => { try { window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: !!v })) } catch (e) {} }, [v])
  if (!v || !v.id) return null
  const btn = { border: '1px solid rgba(255,255,255,0.16)', background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.85)', borderRadius: 999, padding: '5px 12px', fontSize: 12.5, cursor: 'pointer', textDecoration: 'none', display: 'inline-flex', alignItems: 'center' }
  return (
    <div style={{ position: 'fixed', top: 10, right: 10, bottom: 10, borderRadius: 16, clipPath: 'inset(0 round 16px)', width: 'min(460px, 100vw)', zIndex: 9990, background: '#0d0d0c', border: '1px solid rgba(255,255,255,0.12)', boxShadow: '-12px 0 40px rgba(0,0,0,0.5)', display: 'flex', flexDirection: 'column', animation: 'svIn .22s ease both' }}>
      <style>{'@keyframes svIn{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}@media (min-width:900px){#root{width:calc(100vw - 460px)!important;max-width:calc(100vw - 460px)!important;overflow:hidden!important;transform:translateZ(0)!important}}'}</style>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '14px 14px 10px' }}>
        <div style={{ flex: 1, minWidth: 0, color: '#fff', fontSize: 14, lineHeight: 1.35, fontWeight: 500, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{v.title || 'Video'}</div>
        <button type="button" onClick={() => setV(null)} title="Close" style={{ ...btn, padding: '4px 10px', fontSize: 16, lineHeight: 1 }}>{'\u00d7'}</button>
      </div>
      <div style={{ padding: '0 14px' }}>
        <div style={{ position: 'relative', width: '100%', aspectRatio: '16 / 9', borderRadius: 12, overflow: 'hidden', background: '#000', border: '1px solid rgba(255,255,255,0.12)' }}>
          <iframe key={v.id} title="video" src={'https://www.youtube-nocookie.com/embed/' + v.id + '?autoplay=1&rel=0'} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, alignItems: 'center', padding: '12px 14px' }}>
        <a href={v.url || ('https://www.youtube.com/watch?v=' + v.id)} target="_blank" rel="noreferrer" style={btn}>{'Open on YouTube \u2197'}</a>
        <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 11.5 }}>If it will not play, open it on YouTube.</span>
      </div>
    </div>
  )
}

if (typeof window !== 'undefined' && !window.__stoicVideoSide) {
  window.__stoicVideoSide = true
  const host = document.createElement('div')
  host.id = 'stoic-video-side'
  document.body.appendChild(host)
  createRoot(host).render(<Panel />)
}

export default function VideoSide() { return null }