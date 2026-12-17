import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Image as ImageIcon, ChevronDown, ChevronLeft, ChevronRight, Download, X, ExternalLink, Check } from 'lucide-react'

const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, '') } catch (e) { return '' } }
const prox = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(String(u).replace(/^https?:\/\//, '')) + '&default=404'
const ZOOMS = [25, 50, 100, 150, 200]

function Lightbox() {
  const [d, setD] = useState(null)
  const [st, setSt] = useState(0)
  const [zoom, setZoom] = useState('fit')
  const [menu, setMenu] = useState('')
  const [nat, setNat] = useState({ w: 0, h: 0 })
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight })

  useEffect(() => {
    const on = (e) => {
      const x = e.detail
      setD(x && x.images && x.images.length ? { images: x.images, i: Math.max(0, x.index || 0) } : null)
    }
    const vid = (e) => { if (e.detail && e.detail.id) setD(null) }
    const key = (e) => {
      setD((cur) => {
        if (!cur) return cur
        if (e.key === 'Escape') return null
        if (e.key === 'ArrowRight') return { images: cur.images, i: (cur.i + 1) % cur.images.length }
        if (e.key === 'ArrowLeft') return { images: cur.images, i: (cur.i - 1 + cur.images.length) % cur.images.length }
        return cur
      })
    }
    const rs = () => setVp({ w: window.innerWidth, h: window.innerHeight })
    window.addEventListener('stoic-image', on)
    window.addEventListener('stoic-video', vid)
    window.addEventListener('keydown', key)
    window.addEventListener('resize', rs)
    return () => { window.removeEventListener('stoic-image', on); window.removeEventListener('stoic-video', vid); window.removeEventListener('keydown', key); window.removeEventListener('resize', rs) }
  }, [])

  useEffect(() => { setSt(0); setZoom('fit'); setMenu(''); setNat({ w: 0, h: 0 }) }, [d ? d.i : -1])
  useEffect(() => {
    if (!d) return undefined
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [!!d])

  if (!d) return null
  const n = d.images.length
  const cur = d.images[d.i] || {}
  const cand = [cur.src, cur.src ? prox(cur.src) : '', cur.thumb]
  const srcs = cand.filter((s, k) => s && cand.indexOf(s) === k)
  const bad = st >= srcs.length
  const host = hostOf(cur.link) || hostOf(cur.src)
  const go = (k) => setD({ images: d.images, i: (d.i + k + n) % n })
  const close = () => setD(null)

  const areaW = Math.max(200, vp.w - 150)
  const areaH = Math.max(200, vp.h - 64 - 76)
  const ready = nat.w > 0 && nat.h > 0
  const fitPct = ready ? Math.min(100, Math.min(areaW / nat.w, areaH / nat.h) * 100) : 100
  const pct = zoom === 'fit' ? fitPct : zoom

  const download = async () => {
    try {
      const r = await fetch(prox(cur.src))
      const b = await r.blob()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(b)
      a.download = (String(cur.title || 'image').replace(/[^\w\- ]/g, '').trim().slice(0, 50) || 'image') + '.jpg'
      document.body.appendChild(a)
      a.click()
      a.remove()
      setTimeout(() => URL.revokeObjectURL(a.href), 3000)
    } catch (e) { window.open(cur.src, '_blank') }
  }

  const pill = { display: 'inline-flex', alignItems: 'center', gap: 6, border: '1px solid rgba(255,255,255,0.14)', background: 'rgba(28,28,28,0.78)', color: '#fff', borderRadius: 999, padding: '7px 13px', fontSize: 13, cursor: 'pointer', textDecoration: 'none' }
  const round = { ...pill, padding: 0, width: 36, height: 36, justifyContent: 'center' }
  const pop = { position: 'absolute', top: 44, background: '#1c1c1c', border: '1px solid rgba(255,255,255,0.14)', borderRadius: 12, padding: 6, boxShadow: '0 16px 50px rgba(0,0,0,0.6)', zIndex: 3 }
  const item = { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, width: '100%', textAlign: 'left', background: 'transparent', border: 'none', color: '#fff', fontSize: 13.5, padding: '8px 12px', borderRadius: 8, cursor: 'pointer', textDecoration: 'none' }
  const arrow = { position: 'absolute', top: '50%', transform: 'translateY(-50%)', width: 42, height: 42, borderRadius: '50%', border: '1px solid rgba(255,255,255,0.18)', background: 'rgba(28,28,28,0.78)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }
  const imgStyle = ready
    ? { width: (nat.w * pct / 100) + 'px', height: (nat.h * pct / 100) + 'px', maxWidth: 'none', margin: 'auto', flex: '0 0 auto', borderRadius: 6, boxShadow: '0 20px 60px rgba(0,0,0,0.55)', cursor: zoom === 'fit' ? 'zoom-in' : 'zoom-out', animation: 'lbFade .2s ease both' }
    : { position: 'absolute', opacity: 0, pointerEvents: 'none', maxWidth: '90vw' }
  const blur = 'blur(22px) saturate(1.1)'

  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) { if (menu) setMenu(''); else close() } }} style={{ position: 'fixed', top: 0, right: 0, bottom: 0, left: 0, zIndex: 9990, background: 'rgba(0,0,0,0.58)', backdropFilter: blur, WebkitBackdropFilter: blur, animation: 'lbFade .18s ease both' }}>
      <style>{'@keyframes lbFade{from{opacity:0}to{opacity:1}}'}</style>

      <div style={{ position: 'absolute', top: 14, left: 16, zIndex: 3 }}>
        <button type="button" style={pill} onClick={() => setMenu(menu === 'title' ? '' : 'title')}>
          <ImageIcon size={15} /> Image <ChevronDown size={14} />
        </button>
        {menu === 'title' ? (
          <div style={{ ...pop, left: 0, width: 300 }}>
            <div style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, lineHeight: 1.4, padding: '8px 12px' }}>{cur.title || 'Image'}</div>
            {cur.link ? <a href={cur.link} target="_blank" rel="noreferrer" style={item}>Open source <ExternalLink size={14} /></a> : null}
            <a href={cur.src} target="_blank" rel="noreferrer" style={item}>Open image <ExternalLink size={14} /></a>
          </div>
        ) : null}
      </div>

      <div style={{ position: 'absolute', top: 14, right: 16, display: 'flex', gap: 8, alignItems: 'flex-start', zIndex: 3 }}>
        <div style={{ position: 'relative' }}>
          <button type="button" style={pill} onClick={() => setMenu(menu === 'zoom' ? '' : 'zoom')}>
            {Math.round(pct)}% <ChevronDown size={14} />
          </button>
          {menu === 'zoom' ? (
            <div style={{ ...pop, right: 0, width: 160 }}>
              {ZOOMS.map((z) => (
                <button key={z} type="button" style={item} onClick={() => { setZoom(z); setMenu('') }}>{z}%{zoom === z ? <Check size={14} /> : null}</button>
              ))}
              <div style={{ height: 1, background: 'rgba(255,255,255,0.12)', margin: '4px 0' }} />
              <button type="button" style={item} onClick={() => { setZoom('fit'); setMenu('') }}>Zoom to fit{zoom === 'fit' ? <Check size={14} /> : null}</button>
            </div>
          ) : null}
        </div>
        <button type="button" style={round} title="Download" onClick={download}><Download size={16} /></button>
        <button type="button" style={round} title="Close" onClick={close}><X size={17} /></button>
      </div>

      <div onClick={(e) => { if (e.target === e.currentTarget) close() }} style={{ position: 'absolute', top: 64, bottom: 76, left: 0, right: 0, overflow: 'auto', display: 'flex' }}>
        {bad
          ? <div style={{ margin: 'auto', color: 'rgba(255,255,255,0.55)', fontSize: 14 }}>This image could not load. Use Open source in the menu.</div>
          : <img key={srcs[st]} src={srcs[st]} alt="" referrerPolicy="no-referrer" onLoad={(e) => setNat({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })} onError={() => setSt((v) => v + 1)} onDoubleClick={() => setZoom(zoom === 'fit' ? 100 : 'fit')} style={imgStyle} />}
      </div>

      {n > 1 ? <button type="button" style={{ ...arrow, left: 16 }} onClick={() => go(-1)}><ChevronLeft size={20} /></button> : null}
      {n > 1 ? <button type="button" style={{ ...arrow, right: 16 }} onClick={() => go(1)}><ChevronRight size={20} /></button> : null}

      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 22, display: 'flex', justifyContent: 'center', padding: '0 70px', pointerEvents: 'none' }}>
        <a href={cur.link || cur.src} target="_blank" rel="noreferrer" style={{ pointerEvents: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8, color: 'rgba(255,255,255,0.88)', fontSize: 13, textDecoration: 'none', maxWidth: '100%' }}>
          {host ? <img src={'https://icons.duckduckgo.com/ip3/' + host + '.ico'} alt="" width="16" height="16" style={{ borderRadius: 3, flex: '0 0 auto' }} onError={(e) => { e.currentTarget.style.display = 'none' }} /> : null}
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{host}{cur.title ? ' \u00b7 ' + cur.title : ''}{n > 1 ? '  (' + (d.i + 1) + '/' + n + ')' : ''}</span>
          <ExternalLink size={13} style={{ flex: '0 0 auto' }} />
        </a>
      </div>
    </div>
  )
}
if (typeof window !== 'undefined' && !window.__stoicImageSide) {
  window.__stoicImageSide = true
  const host = document.createElement('div')
  host.id = 'stoic-image-side'
  document.body.appendChild(host)
  createRoot(host).render(<Lightbox />)
  const good = (im) => {
    if (!im || im.closest('[data-stoic-thinking]') || im.closest('#stoic-image-side') || im.closest('#stoic-video-side') || im.closest('.sg-item') || im.closest('.irx-tile')) return false
    const s = String(im.currentSrc || im.src || '')
    if (!s || /favicons|\.svg(\?|$)/i.test(s)) return false
    return im.clientWidth >= 70 && im.clientHeight >= 50
  }
  document.addEventListener('click', (e) => {
    try {
      const t = e.target
      if (!t || t.tagName !== 'IMG' || !good(t)) return
      const msg = t.closest('[data-role="assistant"]')
      if (!msg) return
      const seen = {}
      const list = []
      Array.from(msg.querySelectorAll('img')).filter(good).forEach((im) => {
        const src = String(im.currentSrc || im.src)
        if (seen[src]) return
        seen[src] = 1
        const a = im.closest('a')
        const pt = im.parentElement ? String(im.parentElement.innerText || '').trim().replace(/\s+/g, ' ') : ''
        const cap = (im.alt || (pt.length < 160 ? pt : '')).slice(0, 140)
        list.push({ src: src, title: cap, link: a ? a.href : '' })
      })
      const ts = String(t.currentSrc || t.src)
      const idx = Math.max(0, list.findIndex((x) => x.src === ts))
      e.preventDefault()
      e.stopPropagation()
      window.dispatchEvent(new CustomEvent('stoic-video', { detail: null }))
      window.dispatchEvent(new CustomEvent('stoic-image', { detail: { images: list, index: idx } }))
    } catch (err) {}
  }, true)
}

export default function ImageSide() { return null }