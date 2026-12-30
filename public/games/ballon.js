// Ballonpop: flyt dit sigte, og pop balloner i din egen farve.
export default {
  navn: 'Ballonpop', ikon: '🎈', farve: '#d6336c', mod: true, tid: 60, pad: { t: 'pind', b: '📌' },
  bot(p, dt, g, game, tryk) { const b = game.b.filter(b => (b.p === p || b.alle) && b.y < 660).sort((a, c) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(c.x - p.x, c.y - p.y))[0]; p.bt = (p.bt || 0) - dt; if (!b) { p.inp.x = p.inp.y = 0; return } const dx = b.x - p.x, dy = b.y - p.y, d = Math.hypot(dx, dy) || 1; p.inp.x = dx / d * .6; p.inp.y = dy / d * .6; if (d < 40 && p.bt <= 0) { p.bt = .5; tryk(p) } },
  create(g) {
    const { W, H, ctx } = g; let b = [], nt = 0; const ny = (p, i) => { p.x = W * (i + 1) / (g.players.length + 1); p.y = H / 2; p.vx = p.vy = 0; p.stik = 0 }; g.players.forEach(ny); g.music.start(124, .05); let kø = []
    return {
      get b() { return b }, join: p => ny(p, 0), leave(p) { b = b.filter(q => q.p !== p) },
      tryk(p) { if (p.stik > 0) return; p.stik = .28; let n = null, nd = 1e9; for (const q of b) { const d = Math.hypot(q.x - p.x, q.y - p.y); if (d < q.r + 30 && d < nd && (q.p === p || q.alle || nd === 1e9)) { n = q; nd = d } }
        if (!n) return g.sfx.tik(); if (n.p === p || n.alle) { n.v = 1; const v = n.alle ? 3 : 1; p.score += v; g.sfx.pop(); g.burst(n.x, n.y, n.alle ? g.KONF : p.c, 18); g.float('+' + v, n.x, n.y, '#fff'); g.buzz(p, 40) } else { n.vx += (n.x - p.x) * 5; n.vy2 = -160; g.sfx.skub() } },
      update(dt) {
        nt -= dt; if (nt <= 0) { nt = .85 / Math.sqrt(Math.max(1, g.players.length)); if (!kø.length) kø = g.shuffle(g.players); const p = kø.pop(), alle = Math.random() < .08; if (g.players.includes(p)) b.push({ x: g.rand(90, W - 90), y: H + 70, p, alle, vx: 0, vy2: 0, vy: g.rand(85, 135) + g.t * .9, r: g.rand(46, 60), f: g.rand(6) }) }
        for (const q of b) { q.y -= (q.vy - q.vy2) * dt; q.vx *= Math.exp(-2 * dt); q.vy2 *= Math.exp(-2 * dt); q.x = g.clamp(q.x + (q.vx + Math.sin(g.t * 1.5 + q.f) * 26) * dt, 50, W - 50) } b = b.filter(q => !q.v && q.y > -90)
        for (const p of g.players) { p.stik = Math.max(0, p.stik - dt); const k = Math.min(1, dt * 10), f = 470 * Math.hypot(p.inp.x, p.inp.y); p.vx += (p.inp.x * f - p.vx) * k; p.vy += (p.inp.y * f - p.vy) * k; p.x = g.clamp(p.x + p.vx * dt, 30, W - 30); p.y = g.clamp(p.y + p.vy * dt, 40, H - 30) }
      },
      draw() {
        g.bg('ballon', x => { g.grad(x, '#5ec3ff', '#cfefff', '#fff3d6'); x.fillStyle = '#ffffffc0'; for (const [a, c, r] of [[180, 160, 50], [240, 140, 66], [310, 165, 48], [900, 250, 46], [960, 225, 64], [1030, 252, 50], [560, 400, 36], [610, 384, 48], [660, 402, 34]]) { x.beginPath(); x.arc(a, c, r, 0, 7); x.fill() } })
        for (const q of b) { const c = q.alle ? '#ffd84d' : q.p.c; ctx.strokeStyle = '#0003'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(q.x, q.y + q.r); ctx.quadraticCurveTo(q.x + 14, q.y + q.r + 34, q.x, q.y + q.r + 64); ctx.stroke(); ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(q.x, q.y, q.r * .9, q.r * 1.06, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(q.x - 10, q.y + q.r * 1.18); ctx.lineTo(q.x + 10, q.y + q.r * 1.18); ctx.lineTo(q.x, q.y + q.r); ctx.fill(); ctx.fillStyle = '#ffffff70'; ctx.beginPath(); ctx.ellipse(q.x - q.r * .34, q.y - q.r * .42, q.r * .16, q.r * .28, .5, 0, 7); ctx.fill(); g.emoji(q.alle ? '⭐' : q.p.e, q.x, q.y + 6, q.r * .95) }
        for (const p of g.players) { const k = p.stik ? .75 : 1; g.circle(p.x, p.y, 40 * k, null, '#fff', 13); g.circle(p.x, p.y, 40 * k, null, p.c, 7); ctx.fillStyle = p.c; for (let a = 0; a < 4; a++) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(a * Math.PI / 2); ctx.fillRect(-4, -60 * k, 8, 26); ctx.restore() } g.token(p, p.x + 44, p.y + 44, 20) }
      },
    }
  },
}
