// Tegn sammen: hver har sit eget papir. En knap på telefonen lægger alle tegningerne oven på hinanden på tv'et.
const FARVER = ['#e03131', '#ff922b', '#fcc419', '#37b24d', '#339af0', '#7048e8', '#f06595', '#8a5a34', '#212529', 'visk'], PAPIR = '#fffdf5', S = 720, TID = 300
const IDE = ['☀️', '🏠', '🌳', '🌻', '🐱', '🚗', '🌈', '🐟', '⛄', '🚀', '🦋', '🍦', '👑', '❤️', '🎈', '🏰']
export default {
  navn: 'Tegn sammen', ikon: '🖍️', farve: '#f59f00', hud: false, pad: { t: 'tegn', f: FARVER },
  bot(p, dt, g, game) { p.a = (p.a || g.rand(6)) + dt * 2.2; p.cx = p.cx || g.rand(.3, .7); p.cy = p.cy || g.rand(.3, .7); p.f = p.f || g.pick(FARVER.slice(0, 9)); const q = a => [p.cx + Math.cos(a) * .17 * (1 + .4 * Math.sin(a * 5)), p.cy + Math.sin(a) * .17 * (1 + .4 * Math.sin(a * 5))]; game.streg(p, p.f, [...q(p.a - dt * 2.2), ...q(p.a)]) },
  create(g) {
    const { W, H, ctx } = g, ideer = g.shuffle(IDE); let samlet = false, slut = 0, k = 0
    // Et ark hører til spilleren og overlever, at telefonen mister forbindelsen kortvarigt
    const ark = [], nyt = p => { let a = ark.find(a => a.id === p.id); if (!a) { const cv = document.createElement('canvas'); cv.width = cv.height = S; const x = cv.getContext('2d'); x.lineCap = x.lineJoin = 'round'; a = { id: p.id, cv, x }; ark.push(a) } a.p = p; a.t = -9; return a }; g.players.forEach(nyt)
    const papir = (x, y, s, c) => { g.rrect(x - s / 2 - 8, y - s / 2 - 4, s + 16, s + 16, 18, '#0004'); g.rrect(x - s / 2 - 7, y - s / 2 - 7, s + 14, s + 14, 18, c); ctx.fillStyle = PAPIR; ctx.fillRect(x - s / 2, y - s / 2, s, s) }
    const sted = i => { const n = ark.length; let b = [1, 0]; for (let q = 1; q <= n; q++) { const s = Math.min(1060 / q, 690 / Math.ceil(n / q)); if (s > b[1]) b = [q, s] } const [q, s] = b, r = Math.ceil(n / q), y = i / q | 0, iR = y === r - 1 ? n - q * (r - 1) : q; return [W / 2 + (i % q - (iR - 1) / 2) * s, H / 2 + (y - (r - 1) / 2) * s, s - 26] }
    return {
      join: nyt, leave(p) { const a = ark.find(a => a.p === p); if (a && a.t < 0) ark.splice(ark.indexOf(a), 1) },
      tryk(p, id) { if (id === 'vis' && !slut) { samlet = !samlet; g.sfx.blip(samlet ? 700 : 500) } },
      streg(p, f, q) { const a = ark.find(a => a.p === p); if (slut || !a || !FARVER.includes(f) || q.length < 2) return; const x = a.x, v = f === 'visk'; x.globalCompositeOperation = v ? 'destination-out' : 'source-over'; x.strokeStyle = v ? '#000' : f; x.lineWidth = S * (v ? .09 : .028); x.beginPath(); x.moveTo(q[0] * S, q[1] * S); for (let i = 0; i + 1 < q.length; i += 2) x.lineTo(q[i] * S + .1, q[i + 1] * S); x.stroke(); a.hx = q[q.length - 2]; a.hy = q[q.length - 1]; a.t = g.t; a.f = f },
      update(dt) { if (slut) { slut += dt; samlet = slut > 5 && ark.length > 1; if (Math.random() < dt * 3) g.burst(g.rand(100, W - 100), g.rand(50, 300), g.KONF, 14); if (slut > 11) { g.stars = 3; g.finish() } } else if (g.t > TID) { slut = .01; samlet = false; g.sfx.win(); for (const p of g.players) g.pad(p, { t: 'ingen', i: '🖼️' }) } k += ((samlet ? 1 : 0) - k) * Math.min(1, dt * 7) },
      draw() {
        g.bg('tegn', x => { g.grad(x, '#f6c667', '#ee9b57') })
        const st = ark.map((a, i) => { const [x, y, s] = sted(i); return [x + (W / 2 - x) * k, y + (H / 2 - y) * k, s + (664 - s) * k] })
        if (k > .97) { papir(W / 2, H / 2, 664, '#fff'); ark.forEach(a => ctx.drawImage(a.cv, W / 2 - 332, H / 2 - 332, 664, 664)) }
        else ark.forEach((a, i) => { const [x, y, s] = st[i]; papir(x, y, s, a.p.c); ctx.drawImage(a.cv, x - s / 2, y - s / 2, s, s) })
        ark.forEach((a, i) => { const [x, y, s] = st[i]; if (k < .5) g.token(a.p, x - s / 2 + 16, y - s / 2 + 16, 27); if (g.t - a.t < 1.5 && !slut) { const px = x + (a.hx - .5) * s, py = y + (a.hy - .5) * s; g.circle(px, py, 9, a.f === 'visk' ? '#fff' : a.f, '#0004', 3); if (k > .5) g.token(a.p, px + 24, py - 28, 19) } })
        if (slut) return; const i = Math.floor(g.t / 30) % ideer.length; g.rrect(W - 104, 16, 88, 88, 24, '#fff', '#ffc94d', 6); g.emoji(ideer[i], W - 60, 60, 56); g.emoji('💡', W - 100, 22, 32)
        ctx.beginPath(); ctx.moveTo(46, 46); ctx.arc(46, 46, 28, -Math.PI / 2, -Math.PI / 2 + g.TAU * Math.max(0, 1 - g.t / TID)); ctx.fillStyle = '#fff'; ctx.fill(); g.circle(46, 46, 28, null, '#0003', 4)
      },
    }
  },
}
