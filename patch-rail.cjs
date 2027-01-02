const fs = require('fs')
const nav = process.argv[2], pt = process.argv[3]
const log = []
function count(t, s) { return t.split(s).length - 1 }
function patch(file, marker, label, pairs, pre) {
  let t = fs.readFileSync(file, 'utf8')
  if (t.indexOf(marker) >= 0) { log.push(label + ': already patched'); return }
  if (pre && !pre.test(t)) { log.push('PROBLEM ' + label + ': useEffect not imported'); return }
  const bad = []
  pairs.forEach(function (p, i) { const n = count(t, p[0]); if (n !== 1) bad.push('#' + (i + 1) + ' x' + n) })
  if (bad.length) { log.push('ANCHOR PROBLEM ' + label + ': ' + bad.join(', ')); return }
  fs.copyFileSync(file, file + '.bak-rail')
  pairs.forEach(function (p) { t = t.split(p[0]).join(p[1]) })
  fs.writeFileSync(file, t)
  log.push(label + ': patched ok')
}

patch(nav, 'stoic-canvas', 'navigator', [
  ["const [hovered, setHovered] = useState(false);",
   "const [hovered, setHovered] = useState(false);\n  const [canvasOpen, setCanvasOpen] = useState(false);\n  useEffect(() => {\n    const h = (e) => setCanvasOpen(!!e.detail);\n    window.addEventListener('stoic-canvas', h);\n    return () => window.removeEventListener('stoic-canvas', h);\n  }, []);"],
  ["if (hidden) return null;", "if (hidden || canvasOpen) return null;"]
])

patch(pt, 'stoic-canvas', 'panel', [
  ["const [canvasPin, setCanvasPin] = useState(null);",
   "const [canvasPin, setCanvasPin] = useState(null);\n  useEffect(() => {\n    if (!canvas) return;\n    window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: true }));\n    return () => window.dispatchEvent(new CustomEvent('stoic-canvas', { detail: false }));\n  }, [canvas]);"]
], /import[^;\n]*useEffect/)

console.log(log.join('\n'))