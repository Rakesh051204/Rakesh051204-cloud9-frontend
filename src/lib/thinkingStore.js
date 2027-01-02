// Keeps each answer's thinking panel (steps, sources, screenshots, images) in the browser (IndexedDB)
// and puts it back when a chat is reopened. Matched by the question that was asked.
const DB_NAME = 'stoic_thinking'
const STORE = 'rec'
const MEM = new Map()
const SIG = new Map()
let dbp = null

function openDb() {
  if (dbp) return dbp
  dbp = new Promise(function (resolve, reject) {
    try {
      const r = indexedDB.open(DB_NAME, 1)
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE) }
      r.onsuccess = function () { resolve(r.result) }
      r.onerror = function () { reject(r.error) }
    } catch (e) { reject(e) }
  })
  return dbp
}

const norm = function (s) { return String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim().slice(0, 160) }
function fp(text) {
  const s = String(text || '').replace(/\s+/g, ' ').trim()
  return s.length + ':' + s.slice(0, 80) + ':' + s.slice(-80)
}
function qOf(list, i) {
  for (let j = i - 1; j >= 0; j--) {
    const u = list[j]
    if (u && u.role === 'user') return norm(u.content || u.text || '')
  }
  return ''
}

if (typeof indexedDB !== 'undefined') {
  openDb().then(function (db) {
    const rq = db.transaction(STORE, 'readonly').objectStore(STORE).openCursor()
    rq.onsuccess = function () {
      const c = rq.result
      if (c) { MEM.set(c.key, c.value); c.continue() }
    }
  }).catch(function () {})
}

function put(key, val) {
  MEM.set(key, val)
  openDb().then(function (db) { db.transaction(STORE, 'readwrite').objectStore(STORE).put(val, key) }).catch(function () {})
}

function prune() {
  if (MEM.size <= 400) return
  const all = Array.from(MEM.entries()).sort(function (a, b) { return (a[1].t || 0) - (b[1].t || 0) })
  const drop = all.slice(0, all.length - 300).map(function (e) { return e[0] })
  drop.forEach(function (k) { MEM.delete(k); SIG.delete(k) })
  openDb().then(function (db) {
    const os = db.transaction(STORE, 'readwrite').objectStore(STORE)
    drop.forEach(function (k) { os.delete(k) })
  }).catch(function () {})
}

export function saveThinking(sid, messages) {
  if (!sid || !Array.isArray(messages)) return
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i]
    if (!m || m.role !== 'assistant' || m.streaming || !Array.isArray(m.steps) || !m.steps.length) continue
    const q = qOf(messages, i)
    if (!q) continue
    const sig = m.steps.length + ':' + (m.sources ? m.sources.length : 0) + ':' + (m.images ? m.images.length : 0) + ':' + String(m.content || '').length
    const kq = sid + '|q|' + q
    if (SIG.get(kq) === sig) continue
    const rec = {
      t: Date.now(),
      steps: m.steps,
      sources: m.sources || [],
      images: (m.images || []).filter(function (im) { return !(im && im.creating) })
    }
    put(kq, rec)
    SIG.set(kq, sig)
  }
  prune()
}

export function rehydrate(sid, list) {
  if (!sid || !Array.isArray(list)) return list
  return list.map(function (m, i) {
    if (!m || m.role !== 'assistant') return m
    if (Array.isArray(m.steps) && m.steps.length) return m
    const rec = MEM.get(sid + '|q|' + qOf(list, i)) || MEM.get(sid + '|f|' + fp(m.content))
    if (!rec || !Array.isArray(rec.steps) || !rec.steps.length) return m
    return Object.assign({}, m, {
      steps: rec.steps,
      sources: (m.sources && m.sources.length) ? m.sources : (rec.sources || []),
      images: (m.images && m.images.length) ? m.images : (rec.images || [])
    })
  })
}