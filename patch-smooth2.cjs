const fs = require('fs'), path = require('path')
const fe = process.argv[2]
const log = []
function count(t, s) { return t.split(s).length - 1 }

;(function () {
  const pt = path.join(fe, 'src/components/PerplexityThinking.jsx')
  let t = fs.readFileSync(pt, 'utf8')
  if (t.indexOf('data-stoic-live') >= 0) { log.push('panel: live flag already there'); return }
  const pairs = [
    ['<div style={{ margin: "2px 0 12px", fontSize: 13 }}>', '<div data-stoic-thinking="1" style={{ margin: "2px 0 12px", fontSize: 13, animation: "pxFade .4s ease both" }}>'],
    ['const [openStep, setOpenStep] = useState({});', 'const [openStep, setOpenStep] = useState({});\n  useEffect(() => { if (!streaming) return undefined; document.documentElement.setAttribute("data-stoic-live", "1"); return () => document.documentElement.setAttribute("data-stoic-live", "0"); }, [streaming]);']
  ]
  const bad = []
  pairs.forEach(function (p, i) { const n = count(t, p[0]); if (n !== 1) bad.push('#' + (i + 1) + ' x' + n) })
  if (bad.length) { log.push('ANCHOR PROBLEM panel: ' + bad.join(', ')); return }
  fs.copyFileSync(pt, pt + '.bak-smooth3')
  pairs.forEach(function (p) { t = t.split(p[0]).join(p[1]) })
  fs.writeFileSync(pt, t)
  log.push('panel: live flag added')
})()

;(function () {
  const cands = ['src/main.jsx', 'src/main.js', 'src/index.jsx', 'src/main.tsx', 'src/components/PerplexityThinking.jsx']
  const rx = /import "\.\/((?:components\/)?)globalImageZoom\.js";/
  for (let i = 0; i < cands.length; i++) {
    const f = path.join(fe, cands[i])
    if (!fs.existsSync(f)) continue
    let t = fs.readFileSync(f, 'utf8')
    if (t.indexOf('smoothChat') >= 0) { log.push('smooth import: already in ' + cands[i]); return }
    const m = rx.exec(t)
    if (!m) continue
    fs.copyFileSync(f, f + '.bak-smooth4')
    t = t.replace(rx, function (all, pre) { return all + '\nimport "./' + pre + 'smoothChat.js";' })
    fs.writeFileSync(f, t)
    log.push('smooth import added in ' + cands[i])
    return
  }
  log.push('PROBLEM: could not find where globalImageZoom is imported')
})()

console.log(log.join('\n'))