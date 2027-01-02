import { useState } from 'react'
import TrailerModal from './TrailerModal'

const CSS = `
.fl{margin:14px 0;max-width:760px;color:#ececec}
.fl-h{font-size:19px;font-weight:700;color:#fff;margin:20px 0 14px}
.fl-r{display:flex;gap:16px;margin:0 0 20px;align-items:flex-start;animation:flIn .5s ease both}
@keyframes flIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
.fl-p{width:104px;min-width:104px;height:156px;border-radius:14px;overflow:hidden;position:relative;background:#141413;border:1px solid rgba(255,255,255,.08)}
.fl-p img{width:100%;height:100%;object-fit:cover;display:block}
.fl-t{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:44px;font-weight:800;color:rgba(255,255,255,.35)}
.fl-b{min-width:0;flex:1}
.fl-n{font-size:16.5px;font-weight:650;color:#fff;margin:0 0 6px;line-height:1.25}
.fl-badge{display:inline-block;font-size:12.5px;padding:2px 10px;border-radius:7px;margin-bottom:8px;background:rgba(34,197,94,.16);color:#4ade80;border:1px solid rgba(34,197,94,.28)}
.fl-badge.up{background:rgba(124,131,219,.16);color:#b9bdf2;border-color:rgba(124,131,219,.35)}
.fl-l{font-size:14.5px;line-height:1.5;color:#d4d4d8}
.fl-l.dim{color:#9a9aa2;font-size:13.5px}
.fl-btn{margin-top:8px;font-size:12.5px;padding:5px 12px;border-radius:999px;border:1px solid rgba(255,255,255,.16);background:transparent;color:#ddd;cursor:pointer;text-decoration:none;display:inline-block}
.fl-btn:hover{background:rgba(255,255,255,.07)}
.fl-v{margin-top:10px;aspect-ratio:16/9;max-width:480px;border-radius:12px;overflow:hidden;background:#000}
.fl-v iframe{width:100%;height:100%;border:0}
.fl-s{font-size:12.5px;color:#8b8b93;margin-top:4px}
.fl-s a{color:#a7abe8}
`

const proxied = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(String(u).replace(/^https?:\/\//, '')) + '&w=320&default=404'
const ytThumb = (embed) => { const m = String(embed || '').match(/\/embed\/([^?/]+)/); return m ? 'https://i.ytimg.com/vi/' + m[1] + '/hqdefault.jpg' : '' }
function hue(s) { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 360; return h }

function Poster({ f }) {
  const list = [f.poster, f.poster ? proxied(f.poster) : '', ytThumb(f.embed)].filter(Boolean)
  const [n, setN] = useState(0)
  const h = hue(f.title || '')
  if (n < list.length) {
    return <img key={n} src={list[n]} alt={f.title} referrerPolicy="no-referrer" onError={() => setN(n + 1)} onLoad={(e) => { if (e.target.naturalWidth < 40) setN(n + 1) }} />
  }
  return (
    <div className="fl-t" style={{ background: 'linear-gradient(145deg,hsl(' + h + ',50%,28%),hsl(' + ((h + 50) % 360) + ',55%,12%))' }}>
      {String(f.title || '?').replace(/^(the|a|an)\s+/i, '').charAt(0).toUpperCase()}
    </div>
  )
}

export default function FilmList({ data, code }) {
  const [open, setOpen] = useState('')
  let d = data
  if (!d && code) { try { d = JSON.parse(code) } catch (e) { d = null } }
  if (!d || !Array.isArray(d.groups)) return null
  let k = 0
  return (
    <div className="fl">
      <style>{CSS}</style>
      {d.groups.map((g, gi) => (g.items && g.items.length ? (
        <div key={gi}>
          <div className="fl-h">{g.label}</div>
          {g.items.map((f, i) => {
            const id = gi + '-' + i
            const delay = (k++ * 0.12) + 's'
            return (
              <div className="fl-r" key={id} style={{ animationDelay: delay }}>
                <div className="fl-p"><Poster f={f} /></div>
                <div className="fl-b">
                  <div className="fl-n">{i + 1}. {f.title}</div>
                  <div className={'fl-badge' + (f.upcoming ? ' up' : '')}>{f.badge}</div>
                  {f.cast ? <div className="fl-l">{f.cast}</div> : null}
                  {f.director ? <div className="fl-l dim">Directed by {f.director}</div> : null}
                  {f.genre ? <div className="fl-l dim">{f.genre}</div> : null}
                  {f.embed ? (
                    <button type="button" className="fl-btn" onClick={() => setOpen(id)}>{'\u25B6 Trailer'}</button>
                  ) : (
                    <a className="fl-btn" href={'https://www.youtube.com/results?search_query=' + encodeURIComponent(f.title + ' official trailer')} target="_blank" rel="noopener noreferrer">Search trailer</a>
                  )}
                  {open === id && f.embed ? (
                    <TrailerModal embed={f.embed} title={f.title} onClose={() => setOpen('')} />
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>
      ) : null))}
      {d.source ? <div className="fl-s">Source: <a href={d.source.url} target="_blank" rel="noopener noreferrer">{d.source.title}</a></div> : null}
    </div>
  )
}