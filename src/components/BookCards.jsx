import React from 'react'
export default function BookCards({ code }) {
  let d = null
  try { d = JSON.parse(code) } catch (e) { d = null }
  const books = (d && d.books) || []
  if (!books.length) return <div className="animate-pulse" style={{ height: 200, borderRadius: 18, background: 'rgba(128,128,128,0.14)', margin: '14px 0' }} />
  const money = (b) => (b.price ? (b.currency === 'INR' ? '\u20B9' : (b.currency ? b.currency + ' ' : '')) + Math.round(b.price) : '')
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 12, margin: '14px 0', maxWidth: 760 }}>
      {books.map((b, i) => (
        <a key={i} href={b.buy || b.link} target="_blank" rel="noreferrer" style={{ display: 'flex', gap: 14, padding: 14, borderRadius: 20, background: 'rgba(128,128,128,0.13)', textDecoration: 'none', color: 'inherit' }}>
          <img src={b.cover} alt="" loading="lazy" referrerPolicy="no-referrer" style={{ width: 72, height: 108, objectFit: 'cover', borderRadius: 10, flexShrink: 0, boxShadow: '0 2px 8px rgba(0,0,0,.25)' }} />
          <div style={{ minWidth: 0, display: 'flex', flexDirection: 'column', gap: 4 }}>
            <div style={{ fontWeight: 600, fontSize: 15, lineHeight: 1.3 }}>{b.title}</div>
            {b.author ? <div style={{ fontSize: 13, opacity: 0.7 }}>{b.author}</div> : null}
            <div style={{ fontSize: 13, display: 'flex', gap: 10, alignItems: 'center' }}>
              {money(b) ? <span style={{ fontWeight: 700 }}>{money(b)}</span> : null}
              {b.rating ? <span style={{ opacity: 0.85 }}>{'\u2605'} {b.rating}{b.ratings ? ' (' + b.ratings + ')' : ''}</span> : null}
            </div>
            {b.desc ? <div style={{ fontSize: 12.5, opacity: 0.7, lineHeight: 1.45, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{b.desc}</div> : null}
          </div>
        </a>
      ))}
    </div>
  )
}