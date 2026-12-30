// Over vejen: ét tryk er ét hop frem. Vent på et hul i trafikken, og få alle æg hjem til reden.
export default {
  navn: 'Over vejen', ikon: '🐔', farve: '#5f9e1a', tid: 90, pad: { t: 'tryk', i: '⬆️' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || .5) - dt; if (p.bt > 0 || p.hop < 1 || p.ramt > 0) return; p.bt = .18; const b = game.baner[p.r + 1]; if (!b || !b.biler.some(c => { const d = (p.x - c.x) * Math.sign(b.v), t = d / Math.abs(b.v); return Math.abs(d) < 105 || (t > 0 && t < .75) })) { tryk(p); p.bt = g.rand(.2, .5) } },
  create(g) {
    const { W, H, ctx } = g, R = 7, y = r => H - 52 - r * 92, FART = [0, 120, -165, 0, 200, -140, 0], BIL = [['🚗', 78], ['🚕', 78], ['🚙', 80], ['🚌', 96], ['🚜', 84], ['🚚', 92]], baner = FART.map((v, r) => ({ v, biler: v ? Array.from({ length: 3 }, (_, i) => ({ x: i * 480 + g.rand(150), k: g.pick(BIL) })) : [] })); let hjem = 0; const maal = 6 + 5 * g.players.length
    const plads = () => g.players.forEach((p, i) => { p.x = W * (i + 1) / (g.players.length + 1) }), ny = p => { p.r = 0; p.fra = 0; p.hop = 1; p.ramt = 0; p.vent = 0 }; g.players.forEach(ny); plads(); g.music.start(126, .045)
    return {
      baner, join(p) { ny(p); plads() }, leave: plads,
      tryk(p) { if (p.hop < 1 || p.ramt > 0 || p.vent > 0) return; p.fra = p.r; p.r++; p.hop = 0; g.sfx.hop() },
      update(dt) {
        for (const b of baner) for (const c of b.biler) { c.x += b.v * (1 + g.t * .004) * dt; if (b.v > 0 && c.x > W + 90) { c.x -= 1440 + 0; c.k = g.pick(BIL) } if (b.v < 0 && c.x < -90) { c.x += 1440; c.k = g.pick(BIL) } }
        for (const p of g.players) { if (p.ramt > 0) { p.ramt -= dt; if (p.ramt <= 0) ny(p); continue } if (p.vent > 0) { p.vent -= dt; if (p.vent <= 0) ny(p); continue } p.hop = Math.min(1, p.hop + dt * 5.5)
          if (p.r >= R && p.hop >= 1) { hjem++; p.vent = .9; g.sfx.ding(); g.burst(p.x, 60, ['#ffe14d', '#fff'], 20); g.buzz(p, 70); continue } const r = p.hop > .5 ? p.r : p.fra, b = baner[r]; if (b) for (const c of b.biler) if (Math.abs(c.x - p.x) < 74 && p.hop > .4) { p.ramt = 1; p.rr = r; g.sfx.skub(); g.sfx.tone(420, .25, { type: 'square', v: .15 }); g.burst(p.x, y(r), '#fff', 20); g.buzz(p, 250); break } }
        g.progress = hjem / maal; g.stars = Math.floor(g.progress * 3 + .01); if (hjem >= maal) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('vej', x => { x.fillStyle = '#7cc45a'; x.fillRect(0, 0, W, H); for (let r = 0; r < R; r++) if (FART[r]) { x.fillStyle = '#50555f'; x.fillRect(0, y(r) - 46, W, 92) } x.fillStyle = '#ffffff90'; for (const r of [1, 4]) for (let i = 0; i < 16; i++) x.fillRect(i * 90 + 10, y(r) - 49, 50, 6); x.font = '56px sans-serif'; x.textAlign = 'center'; for (const [e, a, r] of [['🌻', 60, 3], ['🌳', 1220, 3], ['🌼', 640, 3], ['🌳', 40, 0], ['🌻', 1240, 0], ['🌳', 60, 6], ['🌳', 1225, 6]]) x.fillText(e, a, y(r) + 20); x.fillStyle = '#ffe9a8'; x.fillRect(0, 0, W, 72) })
        for (const p of g.players) { g.emoji('🏠', p.x + 62, 96, 64) } for (const b of baner) for (const c of b.biler) { const r = baner.indexOf(b); g.skygge(c.x, y(r) + 32, 48); g.emoji(c.k[0], c.x, y(r), c.k[1], 0, b.v > 0 ? -1 : 1) }
        for (const p of g.players) { if (p.ramt > 0) { g.token(p, p.x, y(p.rr) - Math.sin(p.ramt * 3.1) * 60, 34, p.ramt * 9); g.emoji('💫', p.x, y(p.rr) - 80, 44, g.t * 6); continue } if (p.vent > 0) { g.token(p, p.x, 60 - Math.abs(Math.sin(g.t * 9)) * 14, 32); g.emoji('❤️', p.x - 50, 50, 36); continue } const yy = y(p.fra) + (y(p.r) - y(p.fra)) * p.hop, h = Math.sin(p.hop * Math.PI) * 26; g.skygge(p.x, yy + 32, 30); g.token(p, p.x, yy - h, 34) }
      },
    }
  },
}
