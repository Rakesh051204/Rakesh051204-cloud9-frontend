import React, { useMemo, useState } from 'react'

const proxied = (u) => 'https://images.weserv.nl/?url=' + encodeURIComponent(String(u).replace(/^https?:\/\//, '')) + '&default=404'

const CSS = `
@keyframes psIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes psShim{from{background-position:120% 0}to{background-position:-120% 0}}
.ps-wrap{margin:6px 0 4px;max-width:860px;font-family:ui-serif,Georgia,'Times New Roman',serif}
.ps-h{font-size:19px;font-weight:600;color:#fff;margin:24px 0 10px}
.ps-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.ps-fig{margin:0;animation:psIn .55s ease both}
.ps-ph{display:block;position:relative;aspect-ratio:4/3;border-radius:16px;overflow:hidden;background:linear-gradient(100deg,#1a1a19 30%,#2a2a28 50%,#1a1a19 70%);background-size:220% 100%;animation:psShim 1.4s linear infinite}
.ps-ph.ok{animation:none;background:#161615;box-shadow:0 6px 22px rgba(0,0,0,.35)}
.ps-ph img{width:100%;height:100%;object-fit:cover;display:block;opacity:0;filter:blur(14px);transform:scale(1.05);transition:opacity .6s ease,filter .8s ease,transform .5s ease;cursor:zoom-in}
.ps-ph.ok img{opacity:1;filter:none;transform:none}
.ps-ph.ok:hover img{transform:scale(1.045)}
.ps-fig{position:relative}
.ps-cap{display:none !important}
.ps-ph,.ps-ph *{cursor:pointer !important}
.ps-hov{position:absolute;left:0;right:0;bottom:0;height:64px;border-radius:0 0 16px 16px;display:flex;align-items:flex-end;gap:8px;padding:0 12px 11px;box-sizing:border-box;background:linear-gradient(to top,rgba(0,0,0,.78),rgba(0,0,0,0));color:#fff;font-family:system-ui,Segoe UI,sans-serif;font-size:13px;font-weight:500;line-height:1;opacity:0;transform:translateY(6px);transition:opacity .18s ease,transform .18s ease;pointer-events:none}
.ps-fig:hover .ps-hov{opacity:1;transform:none}
.ps-hov span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ps-hov b{font-weight:400;font-size:14px}
.ps-hov .ps-fav{width:18px;height:18px;padding:2px;box-sizing:border-box;border-radius:50%;background:#fff;object-fit:contain}
@media (max-width:520px){.ps-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
.ps-t{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.ps-src{display:block;font-size:11px;color:#8a8a86;margin-top:2px}
.ps-more{font-weight:600;color:#fff;margin:26px 0 8px}
.ps-links{list-style:disc;padding-left:22px;margin:0}
.ps-links li{margin:7px 0;color:#bdbbb5}
.ps-links a{color:#f2f2f0;text-decoration:none;border-bottom:1px dotted rgba(255,255,255,.55);transition:color .2s,border-color .2s}
.ps-links a:hover{color:#B7BCF5;border-bottom-color:#B7BCF5}
@media (max-width:520px){.ps-grid{gap:8px}}
.ps-grid{gap:12px}
.ps-ph{border-radius:24px}
.ps-fig:first-child:nth-last-child(n+3){grid-column:span 2;grid-row:span 2;display:flex}
.ps-fig:first-child:nth-last-child(n+3) .ps-ph{flex:1;aspect-ratio:auto;min-height:0}
.ps-fig:first-child:nth-last-child(n+3) .ps-ph img{position:absolute;inset:0}
.ps-fig:only-child{grid-column:1/-1}
.ps-fig:nth-child(n+4){display:none}
.ps-fig:only-child .ps-ph{aspect-ratio:16/9}
.ps-hov .ps-fav,.ps-fig .ps-fav{display:none !important;width:0 !important;height:0 !important}
.ps-hov{pointer-events:none}
/* fav-hide */
.photoWrapFix{padding-bottom:0 !important;margin-bottom:0 !important}
.ps-wrap{margin-bottom:0 !important}
/* pad-zero */
[class^="__photo"]{min-height:0 !important;height:auto !important}
.ps-ph img{image-rendering:auto}
.ps-fig:first-child:nth-last-child(2){grid-column:span 2}
.ps-fig:first-child:nth-last-child(2) .ps-ph{aspect-ratio:16/10}
@media (max-width:520px){.ps-fig:first-child:nth-last-child(n+3){grid-row:span 1}.ps-fig:first-child:nth-last-child(n+3) .ps-ph{aspect-ratio:16/10}}
`

const FILL = `
.ps-ph{position:relative !important;overflow:hidden !important}
.ps-ph img{position:absolute !important;inset:0 !important;width:100% !important;height:100% !important;max-width:none !important;max-height:none !important;object-fit:cover !important;display:block !important}
.ps-fig:first-child:nth-last-child(n+3){align-items:stretch}
.ps-fig:first-child:nth-last-child(n+3) .ps-ph{height:auto !important;align-self:stretch}
.ps-fig:nth-child(n+2):nth-child(-n+3) .ps-ph{aspect-ratio:4/3}
.ps-hov{border-radius:0 0 24px 24px}
`
const _fillRef = (el) => {
  if (!el) return;
  const p = (k, v) => el.style.setProperty(k, v, 'important');
  p('position', 'absolute'); p('inset', '0'); p('width', '100%'); p('height', '100%');
  p('max-width', 'none'); p('max-height', 'none'); p('object-fit', 'cover'); p('display', 'block');
};
const FILL2 = `
.ps-wrap .ps-fig a.ps-ph{position:relative !important;overflow:hidden !important}
.ps-wrap .ps-fig:first-child:nth-last-child(n+3) a.ps-ph{height:auto !important;align-self:stretch !important}
.ps-wrap .ps-fig:not(:first-child:nth-last-child(n+3)) a.ps-ph{aspect-ratio:4/3 !important}
`
function Tile({ im, n }) {
  const [stage, setStage] = useState(0)
  const [ok, setOk] = useState(false)
  const [pos, setPos] = useState('50% 15%')
  const junk = /(logo|favicon|icon|sprite|placeholder|wikipedia-w|\.svg(\?|$)|\/static\/images)/i.test(String(im.src || '') + ' ' + String(im.thumb || '')) /* junk-skip */
  if (stage > 2 || junk) return null
  const full = im.src || im.thumb /* full-first */
  const small = im.thumb || im.src
  const src = stage === 0 ? full : stage === 1 ? small : proxied(full)
  return (
    <figure className="ps-fig" style={{ animationDelay: Math.min(n, 6) * 90 + 'ms' }}>
      <a className={'ps-ph' + (ok ? ' ok' : '')} href={im.page || im.src} target="_blank" rel="noreferrer">
        <img
          key={stage}
          src={src}
          alt={im.caption || ''}
          style={{ objectPosition: pos }} ref={_fillRef}
          referrerPolicy="no-referrer"
          loading="eager"
          onLoad={(e) => { if (e.target.naturalWidth < 220 || e.target.naturalHeight < 140) setStage((s) => s + 1); else { setPos(e.target.naturalHeight > e.target.naturalWidth * 1.05 ? '50% 6%' : '50% 20%'); setOk(true) } }}
          onError={() => setStage((s) => s + 1)}
        />
      </a>
      {(() => { let dm = ''; try { dm = new URL(im.page || im.src).hostname.replace(/^www\./, '') } catch (e) {} return (<div className="ps-hov keep-color"><img className="ps-fav" src={'https://www.google.com/s2/favicons?domain=' + dm + '&sz=64'} alt="" referrerPolicy="no-referrer" /><span>{im.caption || im.source || dm}</span><b>&#8599;</b></div>) })()}<figcaption className="ps-cap">
        <span className="ps-t">{im.caption}</span>
        {im.source ? <span className="ps-src">{im.source}</span> : null}
      </figcaption>
    </figure>
  )
}

function __PhotoSectionsInner({ code }) {
  const d = useMemo(() => { try { return JSON.parse(code) } catch (e) { return null } }, [code])
  if (!d || !Array.isArray(d.sections)) return null
  let n = 0
  return (
    <div className="ps-wrap">
      <style>{CSS + FILL + FILL2}</style>
      {d.sections.map((s, i) => (
        <div key={i}>
          <div className="ps-h">{s.heading}</div>
          <div className="ps-grid">
            {(s.images || []).map((im, k) => <Tile key={(im.src || '') + k} im={im} n={n++} />)}
          </div>
        </div>
      ))}
      {Array.isArray(d.links) && d.links.length ? (
        <div>
          <div className="ps-more">{d.more || 'More photos and sources:'}</div>
          <ul className="ps-links">
            {d.links.map((l, i) => <li key={i}><a href={l.url} target="_blank" rel="noreferrer">{l.label}</a>{' \u2197'}</li>)}
          </ul>
        </div>
      ) : null}
    </div>
  )
}
export default function PhotoSections(props) { return <div className='__photoWrapFix photoWrapFix' style={{ maxWidth: '100%', width: '100%', overflowX: 'auto', paddingBottom: 6, boxSizing: 'border-box' }}><__PhotoSectionsInner {...props} /></div>; }
