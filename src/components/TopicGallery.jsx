import { useState, useEffect } from 'react'
import ImageGrid from './ImageGrid'

const cache = {}
const JUNK = /(flag|logo|icon|commons|wiki|symbol|ambox|stub|edit-|question|pictogram|medal|map_|location|olympic|rings|disambig|folder|crystal|nuvola|padlock|blank|speaker|sound|portal|ooui|red_pencil|searchtool|text_document|increase|decrease|steady|arrow)/i

export function guessTopic(content) {
  const first = String(content || '').replace(/\*\*/g, '').replace(/\[\[cite:[^\]]*\]\]/g, '').trim().slice(0, 400)
  if (!/\b(sport|game|played|play|players|rules|team)\b/i.test(first)) return ''
  let m = /^(?:The\s+)?([A-Z][A-Za-z'\u2019\- ]{2,40}?)\s+(?:is|are|was|refers|involves)\b/.exec(first)
  if (!m) m = /^(?:The\s+)?([A-Z][A-Za-z'\u2019\- ]{2,40}?)\s*[(,]/.exec(first)
  return m ? m[1].trim() : ''
}

export default function TopicGallery({ content }) {
  const topic = guessTopic(content)
  const [imgs, setImgs] = useState(cache[topic] || [])
  useEffect(() => {
    if (!topic || cache[topic]) return
    let off = false
    const u = 'https://en.wikipedia.org/w/api.php?action=query&generator=images&gimlimit=40&titles=' + encodeURIComponent(topic) + '&prop=imageinfo&iiprop=url|size&iiurlwidth=500&format=json&origin=*'
    fetch(u)
      .then((r) => r.json())
      .then((j) => {
        const pages = j && j.query && j.query.pages ? Object.values(j.query.pages) : []
        const list = pages
          .map((p) => {
            const ii = p.imageinfo && p.imageinfo[0]
            if (!ii) return null
            return {
              url: ii.thumburl || ii.url,
              thumb: ii.thumburl || ii.url,
              width: ii.thumbwidth,
              height: ii.thumbheight,
              title: String(p.title || '').replace(/^File:/, '').replace(/\.[a-z]+$/i, '').replace(/_/g, ' '),
              source: 'Wikipedia',
            }
          })
          .filter(Boolean)
          .filter((x) => !JUNK.test(x.title) && /\.(jpe?g|png|webp)/i.test(x.url))
          .slice(0, 10)
        cache[topic] = list
        if (!off) setImgs(list)
      })
      .catch(() => {})
    return () => { off = true }
  }, [topic])
  if (!topic || imgs.length < 2) return null
  return (
    <div style={{ margin: '4px 0 6px' }}>
      <div style={{ fontSize: 12, fontWeight: 600, color: '#8A8A86', letterSpacing: '0.04em', textTransform: 'uppercase', margin: '0 0 6px' }}>{topic}: equipment, field and game photos</div>
      <ImageGrid images={imgs} />
    </div>
  )
}