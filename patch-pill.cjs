const fs = require('fs')
const file = process.argv[2]
const log = []
function count(t, s) { return t.split(s).length - 1 }
let t = fs.readFileSync(file, 'utf8')
if (t.indexOf('data-slot') >= 0) {
  log.push('topbar: already patched')
} else {
  const pairs = [
    ['<div className="top-bar-left">', '<div className="top-bar-left" data-slot="1" style={{ flex: "1 1 auto", minWidth: 0, overflow: "hidden" }}>'],
    ['<div className="top-bar-center">', '<div className="top-bar-center" style={{ position: "static", transform: "none", left: "auto", right: "auto", marginLeft: "auto", flex: "0 0 auto", paddingLeft: 12 }}>']
  ]
  const bad = []
  pairs.forEach(function (p, i) { const n = count(t, p[0]); if (n !== 1) bad.push('#' + (i + 1) + ' x' + n) })
  if (bad.length) {
    log.push('ANCHOR PROBLEM topbar: ' + bad.join(', '))
  } else {
    fs.copyFileSync(file, file + '.bak-pill')
    pairs.forEach(function (p) { t = t.split(p[0]).join(p[1]) })
    fs.writeFileSync(file, t)
    log.push('topbar: patched ok')
  }
}
console.log(log.join('\n'))