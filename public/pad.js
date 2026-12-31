// Telefon/tablet: vælg dyr, vælg spil, og vær controller.
const $ = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; const b = { '\uE001': 'enh1', '\uE002': 'enh2' }[txt]; if (b) { const i = new Image(); i.src = `/dyr/${b}.png`; i.className = 'billed'; i.draggable = false; i.alt = ''; e.append(i) } else if (txt != null) e.textContent = txt; return e }
const app = document.getElementById('app')
// Almindelige klik udebliver i Chrome lige efter, at en finger har været på tegnefladen eller styrepinden.
// Derfor reagerer alle knapper på, at fingeren slipper (elementets 'trykket').
const knapUnder = e => { let q = e.target; while (q && !q.trykket) q = q.parentElement; return q }; let nede = null
addEventListener('pointerdown', e => { const k = knapUnder(e); if (k) nede = { k, id: e.pointerId, x: e.clientX, y: e.clientY } })
addEventListener('pointercancel', () => { nede = null })
addEventListener('pointerup', e => { const n = nede; if (!n || n.id !== e.pointerId) return; nede = null; if (!n.k.disabled && Math.hypot(e.clientX - n.x, e.clientY - n.y) < 30) n.k.trykket() })
let store = {}; try { store = JSON.parse(localStorage.tvspil || '{}') } catch {}
const save = () => { try { localStorage.tvspil = JSON.stringify(store) } catch {} }
if (!store.id) { store.id = Array.from({ length: 12 }, () => 'abcdefghijkmnpqrstuvwxyz23456789'[Math.random() * 32 | 0]).join(''); save() }

let papir = null, ws, st = null, intetTv = false, venterNy = false, sidst = ''
const send = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)) }
function connect() {
  ws = new WebSocket(`ws://${location.host}/ws/pad`)
  ws.onopen = () => send({ t: 'hello', id: store.id, animal: store.animal })
  ws.onmessage = e => {
    const m = JSON.parse(e.data)
    if (m.t === 'ny') { venterNy = true; maybeReload() }
    else if (m.t === 'intettv') { intetTv = true; st = null; draw() }
    else if (m.t === 'st') { intetTv = false; if (m.s !== 'spil') papir = null; st = m; maybeReload(); draw() }
    else if (m.t === 'bz') { try { navigator.vibrate && navigator.vibrate(m.ms || 40) } catch {} }
  }
  ws.onclose = () => { st = null; draw(); setTimeout(connect, 1000) }
}
// Hent den nye udgave, men aldrig midt i et spil
function maybeReload() { if (venterNy && (!st || st.s === 'menu')) location.reload() }

// Hold skærmen tændt: en lille usynlig video (http-sider må ikke bruge wakeLock)
let vaagen = false
addEventListener('pointerdown', () => {
  if (vaagen) return; vaagen = true
  try {
    if (navigator.wakeLock) { navigator.wakeLock.request('screen').catch(() => {}); return }
    const c = $('canvas'); c.width = c.height = 2; const x = c.getContext('2d'); setInterval(() => { x.fillStyle = Math.random() > .5 ? '#000' : '#111'; x.fillRect(0, 0, 2, 2) }, 1000)
    const v = $('video'); v.muted = true; v.setAttribute('playsinline', ''); v.srcObject = c.captureStream(1)
    v.style.cssText = 'position:fixed;width:1px;height:1px;opacity:.01;pointer-events:none'; document.body.append(v); v.play().catch(() => {})
  } catch {}
})
addEventListener('contextmenu', e => e.preventDefault())
document.addEventListener('gesturestart', e => e.preventDefault())

function draw() {
  const key = JSON.stringify([st, intetTv]); if (key === sidst) return; sidst = key
  const oldScroll = app.querySelector('.scroll')?.scrollTop || 0
  app.replaceChildren(); app.style.background = ''
  if (!st) { const m = $('div', 'midt'); m.append($('div', '', '📺')); m.append($('p', '', intetTv ? 'Åbn Spil på fjernsynet' : 'Forbinder …')); app.append(m); return }
  if (!st.me) return vaelgDyr()
  const top = $('div', 'top'), mig = $('button', 'mig', st.me.e); mig.style.background = st.me.c
  top.append(mig, $('div', 'flex')); app.append(top)
  if (st.s === 'menu') {
    mig.trykket = () => { send({ t: 'skift' }) }; if (st.v) top.append($('small', 'udgave', 'v' + st.v))
    const sc = $('div', 'scroll'), g = $('div', 'grid')
    for (const s of st.spil) {
      const b = $('button', 'spil' + (s.id === st.valgt ? ' valgt' : '')); b.style.background = s.f
      b.append($('b', '', s.i), $('span', '', s.n)); if (s.ny) b.append($('i', '', '✨'))
      b.trykket = () => send({ t: 'vaelg', id: s.id }); g.append(b)
    }
    sc.append(g); const go = $('button', 'start', '▶'); go.disabled = !st.valgt; go.trykket = () => send({ t: 'start' })
    app.append(sc, go); sc.scrollTop = oldScroll; return
  }
  const h = $('button', 'hjem', '🏠')
  h.trykket = () => {
    const o = $('div', 'spoerg'), ja = $('button', 'kaempe', '🏠'), nej = $('button', 'kaempe', '▶️'); ja.style.background = '#e8590c'; nej.style.background = '#19c37d'
    ja.trykket = () => { o.remove(); send({ t: 'hjem' }) }; nej.trykket = () => o.remove(); o.append(ja, nej); app.append(o)
  }
  top.append(h)
  if (st.s === 'slut') {
    const d = $('div', 'igen'), a = $('button', 'kaempe', '🔁'), b = $('button', 'kaempe', '🏠'); a.style.background = '#19c37d'; b.style.background = '#4a35a8'
    a.trykket = () => send({ t: 'igen' }); b.trykket = () => send({ t: 'hjem' }); d.append(a, b); app.append(d); return
  }
  if (st.s === 'intro') { const m = $('div', 'midt'); m.append($('div', '', st.ikon)); app.append(m); return }
  pad(st.pad || { t: 'ingen' })
}
function vaelgDyr() {
  const sc = $('div', 'scroll'), g = $('div', 'grid')
  for (const d of st.dyr) { const b = $('button', 'dyr' + (d.o ? ' optaget' : ''), d.e); b.style.background = d.c; b.disabled = d.o; b.trykket = () => { store.animal = d.id; save(); send({ t: 'dyr', animal: d.id }) }; g.append(b) }
  sc.append(g); app.append(sc)
}
function knap(icon, color, id) {
  const b = $('button', 'kaempe', icon); b.style.background = color
  b.onpointerdown = e => { e.preventDefault(); b.classList.add('ned'); send({ t: 'k', id, d: 1 }) }
  b.onpointerup = b.onpointercancel = b.onpointerleave = () => { if (b.classList.contains('ned')) { b.classList.remove('ned'); send({ t: 'k', id, d: 0 }) } }
  return b
}
function drosl(fn, ms = 33) { let t = 0, ti = 0, a; return v => { a = v; const n = performance.now(); clearTimeout(ti); if (n - t >= ms) { t = n; fn(a) } else ti = setTimeout(() => { t = performance.now(); fn(a) }, ms - (n - t)) } }
function pad(s) {
  const c = st.me.c
  if (s.t === 'tryk') return app.append(knap(s.i, c, 'a'))
  if (s.t === 'knapper') {
    const g = $('div', 'knapper'), n = s.k.length, bred = innerWidth > innerHeight; const kol = s.kol || (bred ? Math.min(n, n > 4 ? Math.ceil(n / 2) : n) : n > 3 ? 2 : 1)
    g.style.gridTemplateColumns = `repeat(${kol},minmax(0,1fr))`; for (const k of s.k) { const b = knap(k.b ? '' : k.i, k.c || c, k.id); if (k.b && k.b.startsWith('data:image/')) { const im = new Image(); im.src = k.b; im.className = 'brik'; im.draggable = false; b.append(im) } if (k.p) b.append($('div', 'prikker', '●'.repeat(k.p))); g.append(b) } return app.append(g)
  }
  if (s.t === 'pind') {
    const d = $('div', 'deling'), f = $('div', 'felt'); f.append($('div', 'hint', '👆')); d.append(f); if (s.b) d.append(knap(s.b, c, 'a')); app.append(d)
    const ring = $('div', 'ring'), kn = $('div', 'knop'); kn.style.background = c; let pid = null, ox, oy
    const ud = drosl(v => send({ t: 'p', x: v[0], y: v[1] }))
    f.onpointerdown = e => { if (pid !== null) return; pid = e.pointerId; try { f.setPointerCapture(pid) } catch {} const r = f.getBoundingClientRect(); ox = e.clientX - r.left; oy = e.clientY - r.top; f.append(ring, kn); ring.style.left = kn.style.left = ox + 'px'; ring.style.top = kn.style.top = oy + 'px' }
    f.onpointermove = e => { if (e.pointerId !== pid) return; const r = f.getBoundingClientRect(); let x = e.clientX - r.left - ox, y = e.clientY - r.top - oy; const l = Math.hypot(x, y), R = 62
      if (l > R) { const k = (l - R) / l; if (l > R * 1.5) { ox += x * (l - R * 1.5) / l; oy += y * (l - R * 1.5) / l; ring.style.left = ox + 'px'; ring.style.top = oy + 'px' } x *= 1 - k; y *= 1 - k }
      kn.style.left = ox + x + 'px'; kn.style.top = oy + y + 'px'; ud([+(x / R).toFixed(2), +(y / R).toFixed(2)]) }
    f.onpointerup = f.onpointercancel = e => { if (e.pointerId !== pid) return; pid = null; ring.remove(); kn.remove(); ud([0, 0]) }
    return
  }
  if (s.t === 'traek') {
    const f = $('div', 'felt'); f.append($('div', 'hint', '👈 👉')); const kn = $('div', 'knop'); kn.style.background = c; kn.style.top = '50%'; kn.style.left = '50%'; f.append(kn); app.append(f)
    const ud = drosl(v => send({ t: 'v', v })); const mv = e => { const r = f.getBoundingClientRect(), m = Math.min(60, r.width * .12), v = Math.max(0, Math.min(1, (e.clientX - r.left - m) / (r.width - 2 * m))); kn.style.left = m + v * (r.width - 2 * m) + 'px'; ud(+v.toFixed(3)) }
    f.onpointerdown = e => { try { f.setPointerCapture(e.pointerId) } catch {} mv(e) }; f.onpointermove = e => { if (e.buttons) mv(e) }
    return
  }
  if (s.t === 'tegn') {
    // Papiret er kvadratisk og ens på alle skærme. Det bliver liggende, selvom skærmen vendes.
    const f = $('div', 'felt'), row = $('div', 'farver'), S = 900; f.style.background = 'none'
    if (!papir) { papir = $('canvas', 'tegn'); papir.width = papir.height = S; papir.farve = s.f[0] }
    const cv = papir, x = cv.getContext('2d'); x.lineCap = x.lineJoin = 'round'; f.append(cv); app.append(f, row)
    const bs = s.f.map(k => { const b = $('button', k === papir.farve ? 'valgt' : '', k === 'visk' ? '🧽' : ''); b.style.background = k === 'visk' ? '#8a7fc0' : k; b.onpointerdown = () => { papir.farve = k; bs.forEach(q => q.classList.toggle('valgt', q === b)) }; row.append(b); return b })
    const v = $('button', 'visning'); v.innerHTML = '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="2.4"><rect x="3" y="3" width="12" height="12" rx="2"/><rect x="9" y="9" width="12" height="12" rx="2" fill="#fff6"/></svg>'
    v.trykket = () => send({ t: 'k', id: 'vis', d: 1 }); app.querySelector('.top').insertBefore(v, app.querySelector('.hjem'))
    let sidste = null, pid = null, buf = []
    const flush = () => { if (buf.length) { send({ t: 'streg', f: papir.farve, p: buf }); buf = buf.slice(-2) } }
    const tid = setInterval(() => { if (!f.isConnected) return clearInterval(tid); if (buf.length > 2) flush() }, 50)
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height] }
    const line = (a, b) => { const vi = papir.farve === 'visk'; x.globalCompositeOperation = vi ? 'destination-out' : 'source-over'; x.strokeStyle = vi ? '#000' : papir.farve; x.lineWidth = S * (vi ? .09 : .028); x.beginPath(); x.moveTo(a[0] * S, a[1] * S); x.lineTo(b[0] * S + .1, b[1] * S); x.stroke() }
    const slip = () => { flush(); pid = null; sidste = null; buf = [] }
    cv.onpointerdown = e => { e.preventDefault(); if (pid !== null) slip(); pid = e.pointerId; try { cv.setPointerCapture(pid) } catch {} sidste = pt(e); buf = sidste.map(q => +q.toFixed(4)); line(sidste, sidste); buf.push(...buf); flush() }
    cv.onpointermove = e => { if (e.pointerId !== pid) return; for (const q of (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).concat(e)) { const p = pt(q); if (Math.hypot(p[0] - sidste[0], p[1] - sidste[1]) < .002) continue; line(sidste, p); sidste = p; buf.push(+p[0].toFixed(4), +p[1].toFixed(4)) } }
    cv.onpointerup = cv.onpointercancel = e => { if (e.pointerId === pid) slip() }
    return
  }
  const m = $('div', 'midt'); m.append($('div', '', s.i || '👀')); app.append(m)
}
let rz; addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { sidst = ''; draw() }, 200) })
connect(); draw()
