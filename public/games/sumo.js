// Sumo: skub de andre ud i vandet. Man kommer op igen med det samme.
export default {
  navn: 'Skub i vandet', ikon: '🏝️', farve: '#1c9cc9', mod: true, tid: 75, pad: { t: 'pind', b: '💨' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 0) - dt; if (p.bt > 0) return; p.bt = g.rand(.25, .6); const m = g.players.filter(q => q !== p && !q.vaad).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0], cx = 640 - p.x, cy = 385 - p.y, c = Math.hypot(cx, cy); let dx = m ? m.x - p.x : cx, dy = m ? m.y - p.y : cy; if (c > game.R * .7) { dx = cx; dy = cy } const d = Math.hypot(dx, dy) || 1; p.inp.x = dx / d * .75; p.inp.y = dy / d * .75; if (m && d < 170 && c < game.R * .6 && Math.random() < .3) tryk(p) },
  create(g) {
    const { W, H, ctx } = g, X = W / 2, Y = 385, SY = .8; let R = 330
    const ny = (p, i) => { const a = i / g.players.length * g.TAU; p.x = X + Math.cos(a) * 190; p.y = Y + Math.sin(a) * 150; p.vx = p.vy = 0; p.vaad = 0; p.dash = 0; p.fri = 1.5; p.af = null; p.afT = 0 }; g.players.forEach(ny); g.music.start(134, .05)
    return {
      get R() { return R }, join: p => ny(p, 0),
      tryk(p) { if (p.dash > 0 || p.vaad) return; p.dash = 1.1; const l = Math.hypot(p.inp.x, p.inp.y); let a = l > .2 ? [p.inp.x / l, p.inp.y / l] : [p.vx, p.vy].map(v => v / (Math.hypot(p.vx, p.vy) || 1)); p.vx += a[0] * 620; p.vy += a[1] * 620; g.sfx.whoosh() },
      update(dt) {
        R = 330 - Math.min(70, g.t * .9) + Math.sin(g.t * 1.2) * 8
        for (const p of g.players) { p.dash -= dt; p.fri -= dt; p.afT -= dt; if (p.vaad) { p.vaad -= dt; if (p.vaad <= 0) { const s = p.score; ny(p, 0); p.x = X; p.y = Y; p.score = s } continue } g.gaa(p, dt, 300, 3.2)
          if (Math.hypot(p.x - X, (p.y - Y) / SY) > R + 8 && p.fri < 0) { p.vaad = 1.8; g.sfx.noise(.5, .4, 700); g.burst(p.x, p.y, ['#fff', '#9be7ff'], 30); g.buzz(p, 200); if (p.af && p.afT > 0 && g.players.includes(p.af)) { p.af.score++; g.float('+1', p.af.x, p.af.y - 60, '#ffe14d', 60); g.sfx.ding() } } }
        const L = g.players.filter(p => !p.vaad); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const p = L[i], q = L[j], dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 92) { const ax = dx / d, ay = dy / d, h = (92 - d) / 2; p.x += ax * h; p.y += ay * h; q.x -= ax * h; q.y -= ay * h; const v = (p.vx - q.vx) * ax + (p.vy - q.vy) * ay; if (v < 0) { const k = -v * .95 + 70; p.vx += ax * k; p.vy += ay * k; q.vx -= ax * k; q.vy -= ay * k; p.af = q; q.af = p; p.afT = q.afT = 3; g.sfx.skub(); g.burst((p.x + q.x) / 2, (p.y + q.y) / 2, '#fff', 5, 180) } } }
      },
      draw() {
        g.bg('sumo', x => { g.grad(x, '#29b6e8', '#0d7bb5'); x.fillStyle = '#ffffff28'; for (let i = 0; i < 34; i++) x.fillRect((i * 263) % W, (i * 97) % H, 60, 6) })
        const el = (r, c, dy = 0) => { ctx.fillStyle = c; ctx.beginPath(); ctx.ellipse(X, Y + dy, r, r * SY, 0, 0, 7); ctx.fill() }; el(R + 42 + Math.sin(g.t * 2) * 6, '#7fdcf5'); el(R + 18, '#c99a55', 14); el(R + 18, '#f3d58e'); el(R - 40, '#8ed06a'); el(90, '#9fdc7c'); g.emoji('🌴', X - R * .1, Y - R * SY + 14, 120)
        for (const p of [...g.players].sort((a, b) => a.y - b.y)) { if (p.vaad) { g.emoji('🌊', p.x, p.y + 22, 80); g.token(p, p.x, p.y + Math.sin(g.t * 9) * 8, 28, Math.sin(g.t * 6) * .4); continue } g.skygge(p.x, p.y + 42, 44); if (p.dash > .8) g.emoji('💨', p.x - p.vx * .09, p.y - p.vy * .09, 50); ctx.globalAlpha = p.fri > 0 && Math.sin(g.t * 24) > .3 ? .5 : 1; g.token(p, p.x, p.y, 45, g.clamp(p.vx / 1400, -.3, .3)); ctx.globalAlpha = 1 }
      },
    }
  },
}
