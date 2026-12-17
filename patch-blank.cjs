const fs = require('fs'), path = require('path')
const fe = process.argv[2]
const f = path.join(fe, 'src/components/SearchCanvas.jsx')
let t = fs.readFileSync(f, 'utf8')
function count(s) { return t.split(s).length - 1 }
if (t.indexOf('useGoodFrames') >= 0) { console.log('canvas: already patched') }
else if (t.indexOf('sc-tabs') < 0) { console.log('canvas: still the old design (run the live-page block first), skipped') }
else {
  const a1 = 'import ZoomImg from "./ZoomImg.jsx";'
  const a2 = 'const frames = cur ? cur.frames : [];'
  if (count(a1) !== 1 || count(a2) !== 1) console.log('ANCHOR PROBLEM canvas (' + count(a1) + ',' + count(a2) + ')')
  else {
    fs.copyFileSync(f, f + '.bak-blank')
    t = t.split(a1).join(a1 + '\nimport { useGoodFrames } from "./ShotView.jsx";')
    t = t.split(a2).join('const frames = useGoodFrames(cur ? cur.frames : []);')
    fs.writeFileSync(f, t)
    console.log('canvas: patched ok')
  }
}