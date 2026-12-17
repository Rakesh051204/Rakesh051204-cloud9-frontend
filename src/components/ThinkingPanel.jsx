import { useState, useRef, useEffect, memo } from 'react'
import { ChevronRight, Check, Search } from 'lucide-react'

export const OrbitLoader = memo(function OrbitLoader({ size = 22 }) {
  const groupRef = useRef(null)
  const rafRef = useRef(null)
  const angleRef = useRef(0)
  const lastTsRef = useRef(null)
  useEffect(() => {
    const DEGREES_PER_SEC = 360 / 2.2
    function tick(ts) {
      if (lastTsRef.current === null) lastTsRef.current = ts
      const dt = (ts - lastTsRef.current) / 1000
      lastTsRef.current = ts
      angleRef.current = (angleRef.current + DEGREES_PER_SEC * dt) % 360
      if (groupRef.current) groupRef.current.setAttribute('transform', `rotate(${angleRef.current} 50 50)`)
      rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); lastTsRef.current = null }
  }, [])
  return (
    <div style={{ width: size, height: size, flexShrink: 0 }}>
      <svg viewBox="0 0 100 100" width={size} height={size} style={{ overflow: 'visible' }}>
        <circle cx="50" cy="50" r="38" fill="none" stroke="rgba(255,255,255,0.25)" strokeWidth="7" />
        <g ref={groupRef}>
          <circle cx="50" cy="12" r="9" fill="#ffffff" style={{ filter: 'drop-shadow(0 0 4px #fff) drop-shadow(0 0 8px #fff)' }} />
        </g>
      </svg>
    </div>
  )
})

function MorphingStatusLine({ text }) {
  const [displayText, setDisplayText] = useState(text)
  const [fading, setFading] = useState(false)
  const prevTextRef = useRef(text)
  useEffect(() => {
    if (text === prevTextRef.current) return
    prevTextRef.current = text
    setFading(true)
    const t = setTimeout(() => { setDisplayText(text); setFading(false) }, 220)
    return () => clearTimeout(t)
  }, [text])
  return (
    <span style={{ fontSize: 13.5, color: '#8A8A86', fontStyle: 'italic', lineHeight: 1.5, display: 'inline-block', opacity: fading ? 0 : 1, transform: fading ? 'translateY(-4px)' : 'translateY(0)', transition: 'opacity 220ms ease, transform 220ms ease' }}>
      {displayText}
    </span>
  )
}

function useTyped(text) {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    if (!text) return
    const id = setInterval(() => {
      setN((v) => { if (v >= text.length) { clearInterval(id); return v } return v + 3 })
    }, 16)
    return () => clearInterval(id)
  }, [text])
  return text ? text.slice(0, n) : ''
}

// Reveals sources one at a time while live, so tabs/cards appear like a real browsing session.
function useReveal(total, live) {
  const [n, setN] = useState(live ? 0 : total)
  useEffect(() => {
    if (!live) { setN(total); return }
    if (n >= total) return
    const gap = Math.max(260, Math.min(520, 2800 / Math.max(total, 1)))
    const t = setTimeout(() => setN((v) => Math.min(v + 1, total)), gap)
    return () => clearTimeout(t)
  }, [total, live, n])
  return live ? Math.min(n, total) : total
}

function normSource(s) {
  const url = s.url || s.link || ''
  let domain = s.domain || ''
  if (!domain && url) { try { domain = new URL(url).hostname.replace(/^www\./, '') } catch (e) { domain = '' } }
  const favicon = s.favicon || (domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=32` : '')
  return { url, domain, favicon, title: s.title || domain, snippet: s.snippet || '' }
}

function collectSources(steps, extra) {
  const seen = new Map()
  const add = (s) => {
    const n = normSource(s)
    const key = n.domain || n.url
    if (!key) return
    if (!seen.has(key)) seen.set(key, n)
    else if (!seen.get(key).snippet && n.snippet) seen.set(key, n)
  }
  for (const step of steps) for (const s of step.sources || []) add(s)
  for (const s of extra || []) add(s)
  return Array.from(seen.values())
}

const prettyStep = (t) => { const s = (t || '').replace(/^Searching:\s*/i, 'Searching '); return s.length > 40 ? s.slice(0, 40).trim() + '…' : s }
const isSourceSummary = (t) => /^Found \d+ sources:/i.test(t || '')
const KEYFRAMES = `
@keyframes thinkingPillIn { from { opacity: 0; transform: translateY(3px) scale(0.96); } to { opacity: 1; transform: translateY(0) scale(1); } }
@keyframes thinkingTabIn { from { opacity: 0; transform: translateY(5px) scale(0.94); } to { opacity: 1; transform: none; } }
@keyframes thinkingBar { from { transform: translateX(-100%); } to { transform: translateX(260%); } }
@keyframes thinkingCaret { 50% { opacity: 0; } }
@keyframes thinkingDots { 50% { opacity: 0.2; } }
`

function Favicon({ src, domain, size = 14 }) {
  const list = [src, domain ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : '', domain ? `https://icons.duckduckgo.com/ip3/${domain}.ico` : '', domain ? `https://${domain}/favicon.ico` : ''].filter((v, i, a) => v && a.indexOf(v) === i)
  const [i, setI] = useState(0)
  useEffect(() => { setI(0) }, [src, domain])
  if (i >= list.length) {
    const letter = (domain || '?').charAt(0).toUpperCase()
    return <div style={{ width: size, height: size, borderRadius: 3, flexShrink: 0, background: '#7C83DB', color: '#fff', fontSize: Math.max(8, size - 5), fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', lineHeight: 1 }}>{letter}</div>
  }
  return <img key={list[i]} src={list[i]} alt="" referrerPolicy="no-referrer" onLoad={(e) => { if (e.currentTarget.naturalWidth < 2) setI((v) => v + 1) }} onError={() => setI((v) => v + 1)} style={{ width: size, height: size, borderRadius: 3, flexShrink: 0 }} />
}

function FaviconPill({ source }) {
  const style = { display: 'inline-flex', alignItems: 'center', gap: 5, padding: '3px 9px 3px 5px', borderRadius: 999, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 12, color: '#B8B8B4', whiteSpace: 'nowrap', textDecoration: 'none', animation: 'thinkingPillIn 260ms ease' }
  const inner = (<><Favicon src={source.favicon} domain={source.domain} />{source.domain}</>)
  return source.url ? <a href={source.url} target="_blank" rel="noreferrer" style={style}>{inner}</a> : <div style={style}>{inner}</div>
}

const MAX_PILLS = 12
function PillRow({ sources, indent = 0 }) {
  const [all, setAll] = useState(false)
  if (!sources.length) return null
  const shown = all ? sources : sources.slice(0, MAX_PILLS)
  const hidden = sources.length - shown.length
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 8, paddingLeft: indent }}>
      {shown.map((s, i) => <FaviconPill key={s.domain || s.url || i} source={s} />)}
      {hidden > 0 && (
        <button onClick={() => setAll(true)} style={{ padding: '3px 10px', borderRadius: 999, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)', fontSize: 12, color: '#B8B8B4', cursor: 'pointer' }}>+{hidden} more</button>
      )}
    </div>
  )
}

// Source card: favicon + title + domain + the relevant snippet
function SourceCard({ source }) {
  return (
    <a href={source.url || undefined} target="_blank" rel="noreferrer" style={{ display: 'block', textDecoration: 'none', padding: '8px 10px', borderRadius: 10, background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)', animation: 'thinkingPillIn 260ms ease' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <Favicon src={source.favicon} domain={source.domain} />
        <span style={{ fontSize: 12.5, color: '#EDEDEC', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>{source.title}</span>
        <span style={{ fontSize: 11.5, color: '#8A8A86', flexShrink: 0 }}>{source.domain}</span>
      </div>
      {source.snippet && (
        <div style={{ fontSize: 12, color: '#9a9a96', marginTop: 4, lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{source.snippet}</div>
      )}
    </a>
  )
}

function CardList({ sources, max = 4 }) {
  if (!sources.length) return null
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
      {sources.slice(0, max).map((s, i) => <SourceCard key={s.domain || s.url || i} source={normSource(s)} />)}
    </div>
  )
}

function Note({ text, typed }) {
  const shown = useTyped(typed ? text : '')
  const body = typed ? shown : text
  if (!body) return null
  return <div style={{ fontSize: 13, color: '#9a9a96', lineHeight: 1.55, marginTop: 6, fontStyle: 'italic', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{body}</div>
}

// ---------- browser-style search strip ----------
function queriesFromSteps(steps) {
  const out = []
  for (const s of steps) {
    const t = s.text || ''
    if (!/^Searching/i.test(t)) continue
    const q = t.replace(/^Searching:?\s*/i, '').replace(/^the web for\s*/i, '').replace(/^["']|["']$/g, '').trim()
    if (q && !out.includes(q)) out.push(q)
  }
  return out.slice(-4)
}

function BrowserStrip({ sources, shownCount, live, queries }) {
  const revealed = sources.slice(0, shownCount)
  const current = revealed[revealed.length - 1]
  const rawUrl = current ? String(current.url || current.domain).replace(/^https?:\/\/(www\.)?/, '') : ''
  const urlText = useTyped(rawUrl.length > 72 ? rawUrl.slice(0, 72) + '…' : rawUrl)
  const tabs = revealed.slice(-4)
  const hidden = revealed.length - tabs.length
  const activeKey = live && current ? (current.domain || current.url) : null

  if (!sources.length && !queries.length && !live) return null

  return (
    <div style={{ marginTop: 8 }}>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: 6, padding: 0 }}>
        
        <div style={{ display: 'flex', gap: 4, marginLeft: 0, overflow: 'hidden', flex: 1, minWidth: 0 }}>
          {tabs.map((s) => {
            const key = s.domain || s.url
            const on = key === activeKey
            return (
              <div key={key} style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '7px 11px', fontSize: 12, borderRadius: '9px 9px 0 0', whiteSpace: 'nowrap', background: on ? '#0d0d0c' : 'transparent', color: on ? '#fff' : '#8A8A86', boxShadow: on ? 'inset 0 2px 0 #7C83DB' : 'none', animation: 'thinkingTabIn 300ms ease both', maxWidth: 150, minWidth: 0 }}>
                <Favicon src={s.favicon} domain={s.domain} />
                <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{s.domain}</span>
              </div>
            )
          })}
          {hidden > 0 && <div style={{ padding: '7px 8px', fontSize: 11.5, color: '#8A8A86', whiteSpace: 'nowrap' }}>+{hidden}</div>}
        </div>
      </div>

    </div>
  )
}

export default function ThinkingPanel({ steps, streaming, sources }) {
  steps = steps || []
  streaming = !!streaming
  const [expanded, setExpanded] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const startRef = useRef(null)
  const finalElapsedRef = useRef(null)

  useEffect(() => {
    if (streaming) {
      if (startRef.current === null) startRef.current = Date.now()
      finalElapsedRef.current = null
      const interval = setInterval(() => setElapsed(Math.max(1, Math.round((Date.now() - startRef.current) / 1000))), 1000)
      return () => clearInterval(interval)
    } else if (startRef.current !== null && finalElapsedRef.current === null) {
      finalElapsedRef.current = Math.max(1, Math.round((Date.now() - startRef.current) / 1000))
      setElapsed(finalElapsedRef.current)
      startRef.current = null
    }
  }, [streaming])

  const allSources = collectSources(steps, sources)
  const shownCount = useReveal(allSources.length, streaming)

  if (!streaming && steps.length === 0 && !(sources && sources.length)) return null

  const visible = steps.filter((s) => !isSourceSummary(s.text) && !/^Searching/i.test(s.text || ''))
  const _st = steps.filter((s) => !isSourceSummary(s.text)); const currentText = _st.length ? prettyStep(_st[_st.length - 1].text) : null
  const lastNote = [...steps].reverse().find((s) => s.detail)
  const queries = queriesFromSteps(steps)

  if (!streaming) return null
  if (!streaming) {
    return (
      <div style={{ marginBottom: 10, userSelect: 'none' }}>
        <style>{KEYFRAMES}</style>
        {steps.length > 0 && (
          <button onClick={() => setExpanded((v) => !v)} style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'none', border: 'none', color: '#8A8A86', fontSize: 13, cursor: 'pointer', padding: 0 }}>
            <span>{expanded ? 'Hide thinking' : 'Show thinking'}</span>
            <ChevronRight size={13} style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 160ms ease' }} />
          </button>
        )}
        {expanded ? (
          <div style={{ marginTop: 8, paddingLeft: 4, display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div>
              <BrowserStrip sources={allSources} shownCount={allSources.length} live={false} queries={queries} />
              
            </div>
            {visible.map((s, i) => (
              <div key={i}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  
                  <span style={{ fontSize: 13, color: '#B8B8B4', lineHeight: 1.5 }}>{prettyStep(s.text)}</span>
                </div>
                {s.detail && <div style={{ paddingLeft: 20 }}><Note text={s.detail} /></div>}
                {s.sources && s.sources.length > 0 && <div style={{ paddingLeft: 20 }}><PillRow sources={collectSources([s], [])} /></div>}
              </div>
            ))}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              
              <span style={{ fontSize: 13, color: '#8A8A86' }}>Finished</span>
            </div>
          </div>
        ) : (
          null
        )}
      </div>
    )
  }

  const liveCards = allSources.slice(0, shownCount).filter((s) => s.snippet)

  return (
    <div style={{ marginBottom: 10, userSelect: 'none' }}>
      <style>{KEYFRAMES}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
        <Search size={14} style={{ color: '#8A8A86', flexShrink: 0 }} />
        <MorphingStatusLine text={currentText || (elapsed > 0 ? `Thinking for ${elapsed}s` : 'Thinking...')} />
      </div>
      <div style={{ paddingLeft: 22 }}><PillRow sources={allSources.slice(0, Math.min(shownCount, 12))} /></div>
    </div>
  )
}