// Store fisk, små fisk: spis dem, der er mindre, og svøm væk fra dem, der er større.
export default {
  navn: 'Store fisk, små fisk', ikon: '🦈', farve: '#1864ab', mod: true, tid: 90, pad: { t: 'pind' },
  bot(p, dt, g, game) { let ax = 0, ay = 0, b = null, bd = 1e9; for (const f of game.alle()) if (f !== p) { const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1; if (f.r > p.r * 1.12 && d < 170 + f.r) { ax -= dx / d * 3; ay -= dy / d * 3 } else if (f.r < p.r * .88 && d < bd) { bd = d; b = f } } if (b) { ax += (b.x - p.x) / bd; ay += (b.y - p.y) / bd } const l = Math.hypot(ax, ay) || 1; p.inp.x = ax / l * .85; p.inp.y = ay / l * .85 },
  create(g) {
    const { W, H, ctx } = g; let fisk = [], ny = 0; const START = 30, ind = p => { p.x = g.rand(200, W - 200); p.y = g.rand(200, H - 120); p.vx = p.vy = 0; p.r = p.r2 = START; p.fred = 2.5; p.ven = 1 }; g.players.forEach(ind); g.music.start(100, .045)
    const kom = () => { const v = Math.random() < .5 ? 1 : -1, stor = Math.random() < .13 && fisk.filter(f => f.r > 70).length < 2, r = stor ? g.rand(78, 105) : Math.random() < .65 ? g.rand(14, 25) : g.rand(30, 58); fisk.push({ x: v > 0 ? -r : W + r, y: g.rand(130, H - 60), r, v: v * g.rand(60, 130) * (stor ? .8 : 1), f: g.rand(6), e: stor ? '🦈' : g.pick(['🐟', '🐠', '🐡']) }) }; for (let i = 0; i < 12; i++) { kom(); fisk[i].x = g.rand(W); if (fisk[i].r > 50) fisk[i].r = 20, fisk[i].e = '🐟' }
    const lille = p => { p.r2 = Math.max(START, p.r2 * .65); p.fred = 2.5; g.sfx.oev(); g.buzz(p, 300); g.burst(p.x, p.y, p.c, 24) }
    return {
      alle: () => [...fisk, ...g.players.filter(p => p.fred <= 0)], join: ind,
      update(dt) {
        ny += dt; if (ny > .32 && fisk.length < 20) { ny = 0; kom() } for (const f of fisk) { f.x += f.v * dt; f.y += Math.sin(g.t * 1.5 + f.f) * 18 * dt; if (f.x < -130 || f.x > W + 130) f.v2 = 1 }
        for (const p of g.players) { p.fred -= dt; p.r += (p.r2 - p.r) * Math.min(1, dt * 5); g.gaa(p, dt, 370 - p.r * 1.3, 5); p.x = g.clamp(p.x, p.r, W - p.r); p.y = g.clamp(p.y, 90 + p.r, H - p.r); if (Math.abs(p.vx) > 20) p.ven = Math.sign(p.vx)
          for (const f of fisk) { if (f.v2 || Math.hypot(f.x - p.x, f.y - p.y) > Math.max(f.r, p.r) * .95) continue; if (f.r < p.r) { f.v2 = 1; p.score++; p.r2 = Math.min(92, p.r2 + 1 + f.r * .05); g.sfx.pop(); g.burst(f.x, f.y, '#c5f6fa', 8); g.buzz(p, 25) } else if (f.r > p.r * 1.12 && p.fred <= 0) lille(p) } }
        for (const p of g.players) for (const q of g.players) if (p !== q && p.fred <= 0 && q.fred <= 0 && p.r > q.r * 1.2 && Math.hypot(p.x - q.x, p.y - q.y) < p.r * .95) { p.score += 3; g.float('+3', p.x, p.y - p.r, '#ffe066', 50); lille(q) } fisk = fisk.filter(f => !f.v2)
      },
      draw() {
        g.bg('haps', x => { g.grad(x, '#22b8cf', '#1864ab'); x.fillStyle = '#e8c98a'; x.fillRect(0, H - 34, W, 34); x.font = '64px sans-serif'; x.textAlign = 'center'; for (const [e, a] of [['🐚', 180], ['🌿', 420], ['🌿', 900], ['🐚', 1080]]) x.fillText(e, a, H - 18); x.fillStyle = '#ffffff20'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 211) % W, (i * 137) % H, 3 + i % 8, 0, 7); x.fill() } })
        for (const f of [...fisk].sort((a, b) => a.r - b.r)) g.emoji(f.e, f.x, f.y, f.r * 2.1, 0, f.v > 0 ? -1 : 1)
        for (const p of g.players) { const r = p.r, h = Math.sin(g.t * 12) * r * .15; ctx.globalAlpha = p.fred > 0 && Math.sin(g.t * 20) > 0 ? .5 : 1; ctx.save(); ctx.translate(p.x, p.y); ctx.scale(p.ven, 1); ctx.fillStyle = p.c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-r * .8, 0); ctx.lineTo(-r * 1.65, -r * .6 + h); ctx.lineTo(-r * 1.65, r * .6 + h); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, r * 1.12, r * .92, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore(); g.token(p, p.x, p.y, r * .7); ctx.globalAlpha = 1 }
      },
    }
  },
}
