// Spillemaskinen på tv'et: menu, spillere, lyd, resultat. Hvert spil er en fil i games/ (se games/LAESMIG.md).
const W = 1280, H = 720, TAU = Math.PI * 2
const cv = document.getElementById('c'), ctx = cv.getContext('2d', { alpha: false })
const qs = new URLSearchParams(location.search)
const FONT = '"Baloo 2",Nunito,Roboto,system-ui,sans-serif'
// \uE001 og \uE002 er vores egne billeder i dyr/ (enhjørning med lyserødt og med lilla hår)
const BILLED = { '\uE001': 'enh1', '\uE002': 'enh2' }, billeder = {}
export const DYR = [
  ['enhjorning', '\uE001', '#b8d420', 'Enhjørningen'], ['enhlilla', '\uE002', '#4fd8c0', 'Enhjørningen'],
  ['hund', '🐶', '#ff5a5f', 'Hunden'], ['kat', '🐱', '#2f9bff', 'Katten'], ['kanin', '🐰', '#ff7ac8', 'Kaninen'], ['fro', '🐸', '#2fc85a', 'Frøen'],
  ['love', '🦁', '#ffb400', 'Løven'], ['panda', '🐼', '#9b5cff', 'Pandaen'], ['raev', '🦊', '#ff7a1a', 'Ræven'], ['gris', '🐷', '#e0559b', 'Grisen'],
  ['abe', '🐵', '#a8703a', 'Aben'], ['pingvin', '🐧', '#17b8c4', 'Pingvinen'], ['ko', '🐮', '#7d8aa5', 'Koen'],
].map(([id, e, c, n]) => ({ id, e, c, n }))
const ROBOT = { id: 'robot', e: '🤖', c: '#8d99ae', n: 'Robotten' }
const rand = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a)
const pick = a => a[Math.random() * a.length | 0]
const clamp = (v, a, b) => v < a ? a : v > b ? b : v
const shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]] } return a }

// ---------- lyd ----------
const AC = new (window.AudioContext || window.webkitAudioContext)()
const master = AC.createDynamicsCompressor(); master.connect(AC.destination)
const wake = () => AC.state !== 'running' && AC.resume().catch(() => {}); addEventListener('keydown', wake); addEventListener('pointerdown', wake); wake()
function tone(f, d = .15, { type = 'triangle', v = .25, to, at = 0 } = {}) {
  const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d)
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02); return o
}
let nb; function noise(d = .2, v = .2, f = 1200, at = 0) {
  if (!nb) { nb = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 }
  const t = AC.currentTime + at, s = AC.createBufferSource(), b = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = nb; b.type = 'bandpass'; b.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(b).connect(g).connect(master); s.start(t, Math.random() * .5, d + .02)
}
const last = {}; const lim = (k, ms, fn) => (...a) => { const n = performance.now(); if (n - (last[k] || -1e9) < ms) return; last[k] = n; fn(...a) }
const sfx = {
  tone, noise,
  blip: lim('blip', 40, (f = 660) => tone(f, .09)), hop: lim('hop', 50, () => tone(300, .18, { to: 720, v: .18 })), pop: lim('pop', 40, () => { tone(900, .09, { to: 200, v: .3 }); noise(.06, .25, 2500) }),
  ding: lim('ding', 50, () => { tone(880, .2); tone(1320, .3, { at: .07 }) }), oev: lim('oev', 150, () => tone(260, .3, { to: 130, v: .2 })), bang: lim('bang', 80, () => { noise(.4, .5, 300); tone(120, .35, { to: 40, v: .4 }) }),
  skub: lim('skub', 70, () => tone(160, .12, { to: 90, v: .3 })), tik: lim('tik', 40, () => tone(1200, .04, { v: .12 })), whoosh: lim('whoosh', 100, () => noise(.25, .2, 900)),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i === 5 ? .5 : .16, { at: i * .12, v: .28 })),
}
const vo = {}; let talk
async function say(k) { try { if (!vo[k]) { const r = await fetch(`/voice/${k}.mp3`); if (!r.ok) return 0; vo[k] = await AC.decodeAudioData(await r.arrayBuffer()) } try { talk && talk.stop() } catch {} talk = AC.createBufferSource(); talk.buffer = vo[k]; const g = AC.createGain(); g.gain.value = 1.6; talk.connect(g).connect(master); talk.start(); return vo[k].duration } catch { return 0 } }
// Lille melodi i ring. tempo i slag pr. minut.
const music = { on: false, start(bpm = 120, vol = .09) { this.stop(); this.on = true; const mel = [0, 4, 7, 4, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, 7], bas = [0, 0, -3, -3, 5, 5, 7, 7]; let i = 0, t = AC.currentTime + .05; const st = 60 / bpm / 2, os = this.os = new Set()
  const run = () => { if (!this.on) return; while (t < AC.currentTime + .25) { const at = Math.max(0, t - AC.currentTime); const a = [tone(523 * 2 ** (mel[i % 16] / 12), st * .9, { at, v: vol })]; if (i % 2 === 0) a.push(tone(131 * 2 ** (bas[(i >> 1) % 8] / 12), st * 1.6, { at, v: vol * 1.5 })); a.forEach(o => { os.add(o); o.onended = () => os.delete(o) }); i++; t += st } this.ti = setTimeout(run, 80) }; run() },
  stop() { this.on = false; clearTimeout(this.ti); this.os && this.os.forEach(o => { try { o.stop() } catch {} }) } }

// ---------- tegning ----------
const ec = new Map()
function sprite(e, size) { const b = size <= 40 ? 40 : size <= 72 ? 72 : size <= 130 ? 130 : 260, k = e + b; let s = ec.get(k); if (!s) { s = document.createElement('canvas'); s.width = s.height = Math.ceil(b * 1.3); const x = s.getContext('2d'); x.font = `${b}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; if (billeder[e]) x.drawImage(billeder[e], 0, 0, s.width, s.height); else x.fillText(e, s.width / 2, s.height / 2 + b * .06); s.b = b; ec.set(k, s) } return s }
function emoji(e, x, y, size, rot = 0, flip = 1, sy = 1) { const s = sprite(e, size), w = s.width * size / s.b; if (!rot && flip === 1 && sy === 1) { ctx.drawImage(s, x - w / 2, y - w / 2, w, w); return } ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(flip, sy); ctx.drawImage(s, -w / 2, -w / 2, w, w); ctx.restore() }
function circle(x, y, r, c, line, lw = 5) { ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); if (c) { ctx.fillStyle = c; ctx.fill() } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke() } }
function rrect(x, y, w, h, r, c, line, lw = 5) { r = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); if (c) { ctx.fillStyle = c; ctx.fill() } if (line) { ctx.strokeStyle = line; ctx.lineWidth = lw; ctx.stroke() } }
function text(t, x, y, size, c = '#fff', align = 'center', line) { ctx.font = `800 ${size}px ${FONT}`; ctx.textAlign = align; ctx.textBaseline = 'middle'; if (line) { ctx.lineJoin = 'round'; ctx.strokeStyle = line; ctx.lineWidth = size * .2; ctx.strokeText(t, x, y) } ctx.fillStyle = c; ctx.fillText(t, x, y) }
function token(p, x, y, r = 34, rot = 0) { circle(x, y, r, p.c, '#fff', Math.max(3, r * .12)); emoji(p.e, x, y, r * 1.35, rot) }
function star(x, y, r, c, rot = 0) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = rot - Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .48 : r; ctx.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q) } ctx.closePath(); ctx.fillStyle = c; ctx.fill() }
const bgs = new Map()
function bg(key, fn) { let c = bgs.get(key); if (!c) { c = document.createElement('canvas'); c.width = W; c.height = H; fn(c.getContext('2d'), W, H); if (bgs.size > 6) bgs.delete(bgs.keys().next().value); bgs.set(key, c) } ctx.drawImage(c, 0, 0) }
const grad = (x, ...cs) => { const g = x.createLinearGradient(0, 0, 0, H); cs.forEach((c, i) => g.addColorStop(i / (cs.length - 1), c)); x.fillStyle = g; x.fillRect(0, 0, W, H) }
let parts = [], floats = []
function burst(x, y, c, n = 14, sp = 320) { for (let i = 0; i < n && parts.length < 160; i++) { const a = rand(TAU), v = rand(sp * .3, sp); parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80, l: rand(.4, .9), c: Array.isArray(c) ? pick(c) : c, r: rand(4, 11) }) } }
const float = (t, x, y, c = '#fff', size = 44) => floats.push({ t, x, y, c, size, l: 1 })
const KONF = ['#ff5a5f', '#ffe14d', '#2fc85a', '#2f9bff', '#ff7ac8', '#fff']
function fx(dt) { parts = parts.filter(p => (p.l -= dt) > 0); for (const p of parts) { p.vy += 600 * dt; p.x += p.vx * dt; p.y += p.vy * dt; ctx.fillStyle = p.c; const r = p.r * Math.min(1, p.l * 3); ctx.fillRect(p.x - r, p.y - r, r * 2, r * 2) }
  floats = floats.filter(f => (f.l -= dt) > 0); for (const f of floats) { ctx.globalAlpha = Math.min(1, f.l * 2); /[\u0000-\u007f]/.test(f.t[0]) ? text(f.t, f.x, f.y - (1 - f.l) * 60, f.size, f.c, 'center', '#0006') : emoji(f.t, f.x, f.y - (1 - f.l) * 60, f.size); ctx.globalAlpha = 1 } }

// ---------- spillere og forbindelse ----------
let ws, players = [], spil = [], state = 'menu', stT = 0, valgt = null, cur = null, game = null, g = null, afloest = false, nytKlar = false, result = null
const send = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)) }
const humans = () => players.filter(p => !p.bot)
let udgave = ''
let seen = []; try { seen = JSON.parse(localStorage.tvset || '[]') } catch {}
function stFor(p) {
  const o = { t: 'st', to: p.id, s: state, me: p.dyr ? { e: p.e, c: p.c } : null }
  if (!p.dyr) { o.dyr = DYR.map(d => ({ id: d.id, e: d.e, c: d.c, o: players.some(q => q !== p && q.dyr === d.id) })); return o }
  if (state === 'menu') { o.spil = spil.map(s => ({ id: s.id, n: s.navn, i: s.ikon, f: s.farve, ny: !seen.includes(s.id) })); o.valgt = valgt; o.v = udgave }
  if (state === 'intro') o.ikon = cur.ikon
  if (state === 'spil') o.pad = p.pad || cur.pad
  return o
}
const tell = p => { if (!p.bot && p.on) send(stFor(p)) }, tellAll = () => players.forEach(tell)
const lobby = [] // endnu uden dyr
function setDyr(p, id) { const d = DYR.find(d => d.id === id); if (!d || players.some(q => q !== p && q.dyr === id)) return false; const ny = !p.dyr; Object.assign(p, { dyr: id, e: d.e, c: d.c, n: d.n }); if (ny) { sfx.ding(); if (state === 'spil' && game) { reset(p); game.join && game.join(p) } } return true }
const reset = p => { p.score = 0; p.inp = { x: 0, y: 0, v: .5, a: false }; p.pad = null; p.taps = 0 }
function onMsg(m) {
  if (m.t === 'ny') { nytKlar = true; return }
  if (m.t === 'afloest') { afloest = true; music.stop(); return }
  let p = players.find(q => q.id === m.from) || lobby.find(q => q.id === m.from)
  if (m.t === 'hello') {
    if (!p) { p = { id: m.from, on: true }; reset(p); lobby.push(p) }
    p.on = true
    if (!p.dyr) { if (players.length < 12 && setDyr(p, m.animal)) flyt(p) } else tell(p)
    if (!p.dyr) tell(p)
    return
  }
  if (!p) return
  if (m.t === 'bye') { p.on = false; p.off = performance.now(); p.inp.x = p.inp.y = 0; p.inp.a = false; return }
  if (m.t === 'dyr') { if (!p.dyr && setDyr(p, m.animal)) flyt(p); else tell(p); return }
  if (!p.dyr) return
  wake()
  if (m.t === 'skift' && state === 'menu') { players.splice(players.indexOf(p), 1); p.dyr = null; lobby.push(p); tellAll(); lobby.forEach(tell); return }
  if (m.t === 'vaelg' && state === 'menu') return vaelg(m.id)
  if (m.t === 'start' && state === 'menu') return start()
  if (m.t === 'hjem' && state !== 'menu') return menu()
  if (m.t === 'igen' && state === 'slut') return start()
  if (state !== 'spil' || !game) return
  const num = v => Number.isFinite(v) ? v : 0
  if (m.t === 'p') { p.inp.x = clamp(num(m.x), -1, 1); p.inp.y = clamp(num(m.y), -1, 1) }
  else if (m.t === 'v') p.inp.v = clamp(num(m.v), 0, 1)
  else if (m.t === 'k') { if (m.d) { press(p, m.id) } else { p.inp.a = false; game.slip && game.slip(p, m.id) } }
  else if (m.t === 'streg' && Array.isArray(m.p) && m.p.length <= 2000) game.streg && game.streg(p, m.f, m.p.map(num))
}
const press = (p, id) => { p.inp.a = true; p.inp.k = id; p.taps++; game.tryk && game.tryk(p, id) }
function flyt(p) { const i = lobby.indexOf(p); if (i >= 0) lobby.splice(i, 1); players.push(p); tell(p); lobby.forEach(tell) }
function connect() { ws = new WebSocket(`ws://${location.host}/ws/tv`); ws.onmessage = e => { try { onMsg(JSON.parse(e.data)) } catch (x) { fejl(x) } }; ws.onclose = () => { for (const p of [...humans(), ...lobby]) { p.on = false; p.off = performance.now() } if (!afloest) setTimeout(connect, 1000) } }
const fejl = x => { console.error(x); send({ t: 'log', m: 'FEJL ' + (x && x.stack || x) }) }
addEventListener('error', e => fejl(e.error || e.message)); addEventListener('unhandledrejection', e => fejl(e.reason))
setInterval(() => { const n = performance.now(), ud = q => !q.on && !q.bot && n - q.off > (state === 'menu' ? 4000 : 20000); for (const p of players.filter(ud)) { players.splice(players.indexOf(p), 1); if (state === 'spil' && game && game.leave) game.leave(p) } for (const p of lobby.filter(ud)) lobby.splice(lobby.indexOf(p), 1) }, 1000)

// ---------- tilstande ----------
const go = s => { state = s; stT = 0 }
function vaelg(id) { const s = spil.find(s => s.id === id); if (!s) return; valgt = id; sfx.blip(); say(id + '-navn'); tellAll() }
function menu() { music.stop(); game = null; players = humans(); players.forEach(reset); parts = []; floats = []; go('menu'); tellAll() }
function start() {
  cur = spil.find(s => s.id === valgt); if (!cur) return
  players = humans()
  const bots = +(qs.get('bots') || 0) || (cur.mod && players.length < 2 ? 1 : 0)
  for (let i = 0; i < bots; i++) { const d = i ? DYR[DYR.length - i] : ROBOT; players.push({ id: 'bot' + i, bot: true, on: true, dyr: d.id, e: d.e, c: d.c, n: d.n }) }
  players.forEach(reset); parts = []; floats = []
  if (!seen.includes(cur.id)) { seen.push(cur.id); try { localStorage.tvset = JSON.stringify(seen) } catch {} }
  go('intro'); tellAll(); introEnd = 4; say(cur.id).then(d => { introEnd = Math.max(3, Math.min(9, d + .6)) }); sfx.whoosh()
}
let introEnd = 4, cnt = 0
function begin() {
  g = { W, H, ctx, players, t: 0, left: cur.tid || 0, progress: 0, stars: 1, emoji, circle, rrect, text, token, star, bg, grad, burst, float, rand, pick, clamp, shuffle, sfx, say, music, KONF, TAU, finish,
    // Styr en spiller ovenfra, og hold spillerne fra hinanden
    gaa(p, dt, fart, k = 9) { const q = Math.min(1, dt * k); p.vx += (p.inp.x * fart - p.vx) * q; p.vy += (p.inp.y * fart - p.vy) * q; p.x += p.vx * dt; p.y += p.vy * dt },
    skil(r, ps = players) { for (const p of ps) for (const q of ps) if (p !== q) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < r * 2) { const h = (r * 2 - d) / 2; p.x += dx / d * h; p.y += dy / d * h } } },
    skygge(x, y, r) { ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(x, y, r, r * .3, 0, 0, TAU); ctx.fill() },
    pad(p, spec) { p.pad = spec; tell(p) }, buzz(p, ms) { if (!p.bot) send({ t: 'bz', to: p.id, ms }) } }
  game = cur.create(g); state = 'spil'; stT = 0; fr = 0; slow = 0; tellAll()
}
let fr = 0, slow = 0
function finish() {
  if (state !== 'spil') return
  music.stop(); send({ t: 'log', m: `${cur.id} færdig: ${players.length} spillere, ${stT.toFixed(0)} s, ${(fr / stT).toFixed(1)} billeder/s, ${slow} langsomme` })
  const ps = [...players]
  if (cur.mod) { ps.sort((a, b) => b.score - a.score); const top = ps[0] ? ps[0].score : 0; result = { ps: ps.map(p => ({ p, plads: 1 + ps.filter(q => q.score > p.score).length })), stars: 0 }; const v = ps.filter(p => p.score === top); const sg = g.stemme; setTimeout(() => say(sg ? sg : v.length > 1 ? 'uafgjort' : v[0] ? 'vandt-' + v[0].dyr : 'godt'), 900) }
  else { result = { ps: ps.map(p => ({ p, plads: 1 })), stars: clamp(Math.round(g.stars), 1, 3) }; setTimeout(() => say('godt'), 900) }
  sfx.win(); game = null; go('slut'); tellAll()
}

// ---------- billedet ----------
const BG = x => { grad(x, '#3a2391', '#6b3fc4', '#c05bb8'); x.fillStyle = '#ffffff14'; for (let i = 0; i < 26; i++) { x.beginPath(); x.arc((i * 211) % W, (i * 137) % H, 18 + i * 5 % 60, 0, TAU); x.fill() } }
let rul = 0
const KOL = () => spil.length > 15 ? 6 : 5
const qr = new Image(); qr.src = '/qr.svg'
function drawMenu() {
  bg('menu', BG)
  const mange = spil.length > 15, kol = KOL(), cw = mange ? 143 : 172, ch = mange ? 121 : 206, x0 = 34, y0 = mange ? 30 : 34, ih = mange ? 64 : 96, iy = mange ? -17 : -22, ty = mange ? 40 : 66, tz = mange ? 18 : 23
  const rk = Math.ceil(spil.length / kol), rh = ch + (mange ? 13 : 14), vr = Math.floor(Math.max(0, spil.findIndex(s => s.id === valgt)) / kol); rul += (clamp(vr - 2, 0, Math.max(0, rk - 5)) * rh - rul) * .18
  spil.forEach((s, i) => { const x = x0 + (i % kol) * (cw + 10), y = y0 + (i / kol | 0) * rh - (mange ? rul : 0); if (y < -ch - 20 || y > H + 20) return; const v = s.id === valgt, k = v ? 1 + Math.sin(stT * 5) * .03 : 1
    ctx.save(); ctx.translate(x + cw / 2, y + ch / 2); ctx.scale(k, k); rrect(-cw / 2, -ch / 2 + 6, cw, ch, 28, '#0004'); rrect(-cw / 2, -ch / 2, cw, ch, 28, s.farve, v ? '#ffe14d' : '#ffffff40', v ? 9 : 3)
    emoji(s.ikon, 0, iy, ih); text(s.navn, 0, ty, tz); if (!seen.includes(s.id) && mange) { star(cw / 2 - 12, -ch / 2 + 12, 19, '#ffe14d', Math.sin(stT * 3) * .2) } else if (!seen.includes(s.id)) { rrect(cw / 2 - 66, -ch / 2 - 8, 70, 32, 16, '#ffe14d'); text('NYT', cw / 2 - 31, -ch / 2 + 9, 21, '#5a2a00') } ctx.restore() })
  if (mange && rk > 5) { rrect(941, 34, 8, 652, 4, '#0004'); rrect(941, 34 + 652 * rul / (rk * rh), 8, 652 * 5 / rk, 4, '#ffffffa0') }
  rrect(958, 34, 290, 652, 34, '#0004'); rrect(983, 58, 240, 240, 22, '#fff'); if (qr.complete && qr.naturalWidth) ctx.drawImage(qr, 988, 63, 230, 230)
  emoji('📱', 1060, 336, 46, Math.sin(stT * 3) * .15); text('➜', 1104, 336, 34); emoji('📺', 1150, 336, 46); text(location.host, 1103, 382, 23, '#ffffffcc')
  const hs = humans(); hs.forEach((p, i) => { ctx.globalAlpha = p.on ? 1 : .4; const r = hs.length > 6 ? 30 : 38; token(p, 1010 + (i % 3) * 93, 450 + (i / 3 | 0) * (hs.length > 6 ? 68 : 92) + Math.sin(stT * 4 + i) * 5, r); ctx.globalAlpha = 1 })
  if (hs.length && valgt) { const k = 1 + Math.sin(stT * 6) * .05; rrect(1103 - 60 * k, 628 - 34 * k, 120 * k, 68 * k, 34, '#19c37d', '#fff', 4); text('▶', 1106, 630, 38) }
  if (udgave) text('v' + udgave, 1103, 674, 16, '#ffffffa0')
}
function drawIntro() { bg('menu', BG); const k = Math.min(1, stT * 3); emoji(cur.ikon, W / 2, 270 + Math.sin(stT * 4) * 14, 240 * k + 1); text(cur.navn, W / 2, 470, 72, '#fff', 'center', '#0005')
  players.forEach((p, i) => token(p, W / 2 + (i - (players.length - 1) / 2) * 100, 600 + Math.abs(Math.sin(stT * 5 + i)) * -18, 40)) }
function drawSlut(dt) {
  bg('menu', BG); if (Math.random() < dt * 7 && stT < 8) burst(rand(100, W - 100), rand(60, 300), KONF, 16)
  const n = result.ps.length
  if (result.stars) for (let i = 0; i < 3; i++) { const on = i < result.stars && stT > .4 + i * .4, k = on ? Math.min(1, (stT - .4 - i * .4) * 5) : 1; star(W / 2 + (i - 1) * 220, 230 - (i === 1 ? 30 : 0), on ? 60 + 45 * k : 95, on ? '#ffe14d' : '#ffffff25', Math.sin(stT * 2 + i) * .1) }
  const bw = Math.min(180, 1100 / Math.max(1, n))
  result.ps.forEach(({ p, plads }, i) => { let x = W / 2 + (i - (n - 1) / 2) * bw; if (!result.stars) { const o = (i % 2 ? -1 : 1) * Math.ceil(i / 2); x = W / 2 + (o + (n % 2 ? 0 : .5)) * bw }
    const h = (result.stars ? 110 : Math.max(90, 380 - (plads - 1) * 75)) * Math.min(1, stT * 1.6), y = H - h
    rrect(x - bw / 2 + 5, y, bw - 10, h + 40, 18, p.c, '#ffffff70', 4); if (!result.stars && plads <= 3) emoji(['🥇', '🥈', '🥉'][plads - 1], x, y + 46, 58)
    const ty = y - 60 - Math.abs(Math.sin(stT * (plads === 1 ? 6 : 4) + i)) * (plads === 1 ? 40 : 16); token(p, x, ty, Math.min(52, bw * .4), Math.sin(stT * 8 + i) * .15); if (plads === 1 && !result.stars) emoji('👑', x, ty - 72, 58) })
}
function hud() {
  if (cur.hud === false) return
  if (g.left > 0) { const w = 360, k = g.left / cur.tid; rrect(W / 2 - w / 2, 14, w, 22, 11, '#0005'); if (k > .03) rrect(W / 2 - w / 2 + 3, 17, (w - 6) * k, 16, 8, k < .2 ? '#ff5a5f' : '#ffe14d') }
  if (cur.mod) players.forEach((p, i) => { const l = i % 2 === 0, x = l ? 40 : W - 40, y = 44 + (i / 2 | 0) * 70; rrect(l ? x - 28 : x - 86, y - 25, 114, 50, 25, '#0006'); token(p, x, y, 25); text(p.score, l ? x + 56 : x - 56, y + 1, 32) })
  else if (g.progress !== null) { const w = 460, y = g.left > 0 ? 48 : 16; rrect(W / 2 - w / 2, y, w, 30, 15, '#0005'); if (g.progress > .04) rrect(W / 2 - w / 2 + 4, y + 4, (w - 8) * Math.min(1, g.progress), 22, 11, '#4be38a'); for (let i = 0; i < 3; i++) star(W / 2 - w / 2 + w * (i + 1) / 3 - 12, y + 15, 20, g.progress >= (i + 1) / 3 - .001 ? '#ffe14d' : '#ffffff70') }
}
let pt = performance.now()
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.05, (now - pt) / 1000); pt = now; stT += dt
  try { step(dt) } catch (x) { fejl(x); if (state === 'spil') menu() }
}
function step(dt) {
  if (afloest) { bg('menu', BG); emoji('😴', W / 2, H / 2, 200); return }
  if (state === 'menu') { if (nytKlar && !document.hidden) { nytKlar = false; if (qs.get('auto') === null) return location.reload() } drawMenu() }
  else if (state === 'intro') { drawIntro(); const rest = introEnd - stT; if (rest <= 0) begin() }
  else if (state === 'spil') {
    fr++; if (dt > .034) slow++
    g.t += dt; for (const p of players) if (p.bot) cur.bot && cur.bot(p, dt, g, game, press)
    game.update && game.update(dt); if (!game) return drawSlut(0)
    game.draw(dt); fx(dt); hud()
    if (g.left > 0) { const f = Math.ceil(g.left); g.left -= dt; if (g.left < 5 && Math.ceil(g.left) !== f) sfx.tik(); if (g.left <= 0) finish() }
    return
  } else drawSlut(dt)
  fx(dt)
}
// Fjernbetjening: pile, OK og tilbage
addEventListener('keydown', e => {
  const i = spil.findIndex(s => s.id === valgt), d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: KOL(), ArrowUp: -KOL() }[e.key]
  if (state === 'menu') { if (d && spil.length) vaelg(spil[clamp(i < 0 ? 0 : i + d, 0, spil.length - 1)].id); else if (e.key === 'Enter') start() }
  else if (state === 'slut' && e.key === 'Enter') start()
})
window.tvTilbage = () => { if (state === 'menu') return false; menu(); return true }
window.__tv = { get state() { return state }, get players() { return players }, get g() { return g }, get game() { return game }, start: id => { valgt = id; start() }, menu, finish, get spil() { return spil } }

async function hent() { const v = Date.now(), ids = await (await fetch('/games/index.json?' + v)).json(); for (const id of ids) try { spil.push({ ...(await import(`./games/${id}.js?${v}`)).default, id }) } catch (x) { fejl(x) } if (spil.length) valgt = (spil.find(s => !seen.includes(s.id)) || spil[0]).id }
// På en Chromecast skal siden selv sige, at den er i gang. Ellers lukker Chromecasten den efter lidt tid.
if (/CrKey/.test(navigator.userAgent)) { const s = document.createElement('script'); s.src = 'https://www.gstatic.com/cast/sdk/libs/caf_receiver/v3/cast_receiver_framework.js'; s.onload = () => { try { cast.framework.CastReceiverContext.getInstance().start({ disableIdleTimeout: true, statusText: 'Spil på tv' }); setTimeout(() => send({ t: 'log', m: 'cast: holdes åben' }), 6000) } catch (x) { fejl(x) } }; document.head.append(s) }
;(async () => {
udgave = await fetch('/udgave.json?' + Date.now()).then(r => r.json()).then(o => o.version).catch(() => '')
await Promise.all(Object.entries(BILLED).map(([k, f]) => { const i = new Image(); i.src = `/dyr/${f}.png`; return i.decode().then(() => { billeder[k] = i }).catch(fejl) }))
await hent(); connect(); requestAnimationFrame(frame)
setTimeout(() => send({ t: 'log', m: `åben: ${navigator.userAgent} ${innerWidth}x${innerHeight}@${devicePixelRatio}` }), 3000)
tellAll()
})()
