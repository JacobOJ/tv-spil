// Kanonkuglen: hold for at lade, slip for at skyde. Prikkerne viser, hvor langt kuglen når.
export default {
  navn: 'Kanonkuglen', ikon: '🎯', farve: '#c92a2a', tid: 100, pad: { t: 'tryk', i: '🎯' },
  bot(p, dt, g, game, tryk) { if (p.lad === null) { p.bt = (p.bt === undefined ? 1 : p.bt) - dt; if (p.bt <= 0) { p.bv = g.pick(game.maal); if (p.bv) tryk(p) } return } const s = game.land(p, p.bv); if (!p.bv || p.bv.v || Math.abs(s) < 14 || p.lad > 4) { p.bt = g.rand(.4, 1.4); game.slip(p) } },
  create(g) {
    const { W, H, ctx } = g, G = 900, BUND = 650, kugler = [], maal = []; let ramt = 0, ny = 0; const antal = 10 + 7 * g.players.length, V = 1.02
    const plads = () => g.players.forEach((p, i) => { p.x = 70 + i * 62; p.y = BUND - 14 - (i % 2) * 70 }), kraft = p => { const q = (p.lad * .55) % 2; return 420 + 700 * (q > 1 ? 2 - q : q) }
    const bane = (p, k, t) => [p.x + Math.cos(V) * k * t, p.y - 40 - Math.sin(V) * k * t + G * t * t / 2]
    const stil = () => { for (let i = 0; i < 30; i++) { const x = g.rand(560, W - 70), y = g.pick([BUND - 34, BUND - 144, BUND - 254]); if (!maal.some(m => Math.abs(m.x - x) < 105)) { maal.push({ x, y, e: g.pick(['🐙', '👾', '🤖', '👻']), f: g.rand(6), a: 0 }); return } } }
    const ind = p => { p.lad = null; p.rek = 0; plads() }; g.players.forEach(ind); for (let i = 0; i < 4; i++) stil(); g.music.start(112, .045)
    const game = {
      maal, join: ind, leave: plads,
      // Hvor langt fra målet kuglen kommer forbi, målt på vej ned
      land(p, m) { if (!m) return 0; const k = kraft(p), vy = Math.sin(V) * k, c = m.y - p.y + 40, d = vy * vy + 2 * G * c; if (d < 0) return 999; return p.x + Math.cos(V) * k * (vy + Math.sqrt(d)) / G - m.x },
      tryk(p) { if (p.lad === null && p.rek <= 0) { p.lad = 0; g.sfx.tik() } },
      slip(p) { if (p.lad === null) return; kugler.push({ p, k: kraft(p), t: 0, x: p.x, y: p.y, x0: p.x, y0: p.y }); p.lad = null; p.rek = 1; g.sfx.bang(); g.buzz(p, 60) },
      update(dt) {
        for (const p of g.players) { if (p.lad !== null) p.lad += dt; p.rek = Math.max(0, p.rek - dt * 1.8) } for (const m of maal) m.a = Math.min(1, m.a + dt * 3)
        for (const q of kugler) { q.t += dt;[q.x, q.y] = bane({ x: q.x0, y: q.y0 }, q.k, q.t); for (const m of maal) if (!m.v && Math.hypot(q.x - m.x, q.y - m.y) < 62) { m.v = q.v = 1; ramt++; g.sfx.pop(); g.sfx.ding(); g.burst(m.x, m.y, ['#ffe14d', '#ff922b', '#fff'], 28, 420); g.buzz(q.p, 120); break } if (!q.v && (q.y > BUND || q.x > W + 60)) { q.v = 1; g.burst(q.x, BUND, '#8a6a42', 10); g.sfx.skub() } }
        for (const l of [kugler, maal]) for (let i = l.length; i--;) if (l[i].v) l.splice(i, 1); ny += dt; if (maal.length < 3 + Math.min(3, g.players.length) && ny > .5) { ny = 0; stil() } g.progress = ramt / antal; g.stars = Math.floor(g.progress * 3 + .01); if (ramt >= antal) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('kanon', x => { g.grad(x, '#ffb37a', '#ffe3b8'); x.fillStyle = '#f2955c'; for (const [a, b, r] of [[300, 700, 230], [760, 730, 300], [1190, 710, 240]]) { x.beginPath(); x.arc(a, b, r, 0, 7); x.fill() } x.fillStyle = '#7a9e4b'; x.fillRect(0, BUND, W, 80); x.fillStyle = '#6a8d3f'; x.fillRect(0, BUND, W, 10) })
        for (const m of maal) { const h = BUND - m.y - 34; if (h > 0) for (let i = 0; i < h / 55; i++) g.rrect(m.x - 34, BUND - 55 * (i + 1), 68, 53, 8, i % 2 ? '#b08968' : '#9c7350', '#7f5539', 3); g.emoji(m.e, m.x, m.y - 4 + Math.sin(g.t * 4 + m.f) * 5, 74 * m.a) }
        for (const p of g.players) { if (p.lad !== null) { const k = kraft(p); for (let i = 1; i < 22; i++) { const [x, y] = bane(p, k, i * .1); if (y > BUND) break; g.circle(x, y, 7, p.c, '#fff', 2) } } ctx.save(); ctx.translate(p.x, p.y - 20); ctx.rotate(-V); g.rrect(-24 - p.rek * 14, -19, 76, 38, 14, '#343a40', '#fff', 3); ctx.restore(); g.token(p, p.x, p.y, 27) } for (const q of kugler) g.circle(q.x, q.y, 17, '#212529', q.p.c, 6)
      },
    }; return game
  },
}
