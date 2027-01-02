const fs = require('fs'), path = require('path')
const fe = process.argv[2]
const src = path.join(fe, 'src')
const lib = path.join(src, 'lib', 'thinkingStore.js')
function count(t, s) { return t.split(s).length - 1 }
function walk(d, out) {
  fs.readdirSync(d).forEach(function (n) {
    const p = path.join(d, n)
    const st = fs.statSync(p)
    if (st.isDirectory()) { if (n !== 'node_modules') walk(p, out) }
    else if (n === 'Home.jsx') out.push(p)
  })
  return out
}
const homes = walk(src, [])
let ok = 0
homes.forEach(function (f) {
  let t = fs.readFileSync(f, 'utf8')
  if (t.indexOf('thinkingStore') >= 0) { console.log('already patched: ' + f); ok++; return }
  const a1 = 'const loadSeq = useRef(0)'
  const a2 = 'setMessages(list.length ? list : ['
  const a3 = 'if (hit) setMessages(hit)'
  const n1 = count(t, a1), n2 = count(t, a2), n3 = count(t, a3)
  const hasEffect = /import\s+(?:React\s*,\s*)?\{[^}]*\buseEffect\b[^}]*\}\s*from\s*['"]react['"]/.test(t)
  const hasSid = /\[currentSessionId,\s*setCurrentSessionId\]/.test(t)
  if (n1 !== 1 || n2 !== 1 || n3 !== 1 || !hasEffect || !hasSid) {
    console.log('skipped (older copy or different code): ' + f + '  [loadSeq=' + n1 + ' list=' + n2 + ' hit=' + n3 + ' useEffect=' + hasEffect + ' sessionState=' + hasSid + ']')
    return
  }
  let rel = path.relative(path.dirname(f), lib).split(path.sep).join('/')
  if (rel.charAt(0) !== '.') rel = './' + rel
  fs.copyFileSync(f, f + '.bak-persist')
  t = t.split(a1).join(a1 + '\n  useEffect(() => { try { saveThinking(currentSessionId, messages) } catch (e) {} }, [messages, currentSessionId])')
  t = t.split(a2).join('setMessages(list.length ? rehydrate(id, list) : [')
  t = t.split(a3).join('if (hit) setMessages(rehydrate(id, hit))')
  t = "import { saveThinking, rehydrate } from '" + rel + "';\n" + t
  fs.writeFileSync(f, t)
  console.log('patched ok: ' + f)
  ok++
})
if (!ok) console.log('PROBLEM: no active Home.jsx was patched, send me the lines printed above')