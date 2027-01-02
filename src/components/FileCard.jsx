import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'

const INK = '#ececea'
const DIM = '#8a8a86'
const LINE = '#2a2a28'
const iconBtn = { background: 'transparent', border: '1px solid ' + LINE, color: INK, borderRadius: 8, width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0 }
const P = {
  code: 'M16 18l6-6-6-6M8 6l-6 6 6 6',
  down: 'M12 3v12m0 0l-4-4m4 4l4-4M4 21h16',
  ext: 'M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5',
  full: 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5',
  x: 'M6 6l12 12M18 6L6 18',
  copy: 'M9 9h10v10H9zM5 15V5h10',
}
const Icon = ({ d }) => (
  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
)

export default function FileCard({ game }) {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('preview')
  const [wide, setWide] = useState(false)
  const [code, setCode] = useState('')
  const file = (game && game.file) || 'app.html'
  const url = game && game.url

  useEffect(() => {
    if (!open || tab !== 'code' || code || !url) return
    fetch(url).then((r) => r.text()).then(setCode).catch(() => setCode('Could not load the code.'))
  }, [open, tab, code, url])

  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const download = async () => {
    try {
      const txt = code || await (await fetch(url)).text()
      const a = document.createElement('a')
      a.href = URL.createObjectURL(new Blob([txt], { type: 'text/html' }))
      a.download = file
      document.body.appendChild(a)
      a.click()
      a.remove()
    } catch (e) { window.open(url, '_blank') }
  }
  const copy = () => { try { navigator.clipboard.writeText(code) } catch (e) {} }
  const tabBtn = (id, label) => (
    <button onClick={() => setTab(id)} style={{ background: tab === id ? '#1d1d1b' : 'transparent', color: tab === id ? INK : DIM, border: '1px solid ' + (tab === id ? LINE : 'transparent'), borderRadius: 8, padding: '5px 12px', fontSize: 13, cursor: 'pointer' }}>{label}</button>
  )

  const panel = (
    <div style={{ position: 'fixed', top: 10, right: 10, bottom: 10, borderRadius: 16, clipPath: 'inset(0 round 16px)', width: wide ? 'calc(100vw - 72px)' : 'min(640px, 52vw)', zIndex: 9999, background: '#0d0d0c', border: '1px solid rgba(255,255,255,0.12)', display: 'flex', flexDirection: 'column', boxShadow: '-12px 0 40px rgba(0,0,0,.5)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 12px', borderBottom: '1px solid ' + LINE }}>
        <div style={{ color: INK, fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '30%' }}>{file}</div>
        <div style={{ display: 'flex', gap: 4, marginLeft: 6 }}>{tabBtn('preview', 'Preview')}{tabBtn('code', 'Code')}</div>
        <div style={{ flex: 1 }} />
        {tab === 'code' && <button title="Copy code" style={iconBtn} onClick={copy}><Icon d={P.copy} /></button>}
        <button title="Download" style={iconBtn} onClick={download}><Icon d={P.down} /></button>
        <button title="Open in new tab" style={iconBtn} onClick={() => window.open(url, '_blank')}><Icon d={P.ext} /></button>
        <button title="Expand" style={iconBtn} onClick={() => setWide(!wide)}><Icon d={P.full} /></button>
        <button title="Close" style={iconBtn} onClick={() => setOpen(false)}><Icon d={P.x} /></button>
      </div>
      <div style={{ flex: 1, minHeight: 0 }}>
        {tab === 'preview'
          ? <iframe title={file} src={url} sandbox="allow-scripts allow-forms allow-modals allow-popups allow-same-origin" style={{ width: '100%', height: '100%', border: 0, background: '#fff' }} />
          : <pre style={{ margin: 0, padding: 14, height: '100%', overflow: 'auto', color: INK, fontSize: 12, lineHeight: 1.55, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{code || 'Loading...'}</pre>}
      </div>
    </div>
  )

  return (
    <>
      <div onClick={() => setOpen(true)} style={{ display: 'flex', alignItems: 'center', gap: 12, maxWidth: 420, margin: '12px 0', padding: '10px 12px', border: '1px solid ' + LINE, borderRadius: 14, background: '#141413', cursor: 'pointer' }}>
        <div style={{ width: 38, height: 38, borderRadius: 10, background: '#1d1d1b', border: '1px solid ' + LINE, display: 'flex', alignItems: 'center', justifyContent: 'center', color: INK }}><Icon d={P.code} /></div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: INK, fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file}</div>
          <div style={{ color: DIM, fontSize: 12 }}>HTML - Open file</div>
        </div>
        <button title="Download" style={iconBtn} onClick={(e) => { e.stopPropagation(); download() }}><Icon d={P.down} /></button>
      </div>
      {open && createPortal(panel, document.body)}
    </>
  )
}