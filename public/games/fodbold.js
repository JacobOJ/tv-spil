// Fodbold: to hold. Løb ind i bolden, så triller den. Knappen skyder.
export default {
  navn: 'Fodbold', ikon: '⚽', farve: '#2f9e44', mod: true, tid: 100, hud: false, pad: { t: 'pind', b: '⚽' },
  bot(p, dt, g, game, tryk) { const b = game.bold, d = p.hold ? -1 : 1, tx = b.x - d * 55, ty = b.y, dx = tx - p.x, dy = ty - p.y, l = Math.hypot(dx, dy) || 1, k = .72; p.inp.x = dx / l * k; p.inp.y = dy / l * k; p.bt = (p.bt || 0) - dt; if (p.bt <= 0 && Math.hypot(b.x - p.x, b.y - p.y) < 95 && (b.x - p.x) * d > 0) { p.bt = 1.4; tryk(p) } },
  create(g) {
    const { W, H, ctx } = g, X0 = 80, X1 = W - 80, Y0 = 90, Y1 = H - 30, M = 145, CY = (Y0 + Y1) / 2, bold = { x: W / 2, y: CY, vx: 0, vy: 0, r: 34, rot: 0 }, maal = [0, 0]; let pause = 1.2, jub = null
    const pladser = () => { for (const h of [0, 1]) { const ps = g.players.filter(p => p.hold === h); ps.forEach((p, i) => { p.x = h ? W - 330 : 330; p.y = CY + (i - (ps.length - 1) / 2) * 130; p.vx = p.vy = 0 }) } }
    g.shuffle(g.players).forEach((p, i) => { p.hold = i % 2; p.spark = 0 }); pladser(); const farve = ['#ff5a5f', '#2f9bff']
    return {
      bold, join(p) { const a = g.players.filter(q => q !== p && q.hold === 0).length, b = g.players.filter(q => q !== p && q.hold === 1).length; p.hold = a <= b ? 0 : 1; p.x = p.hold ? W - 330 : 330; p.y = CY; p.vx = p.vy = p.spark = 0; p.score = maal[p.hold] },
      tryk(p) { if (p.spark > 0) return; p.spark = .35; const dx = bold.x - p.x, dy = bold.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 110 && !pause) { const s = 900; bold.vx = dx / d * s + (p.hold ? -1 : 1) * 180; bold.vy = dy / d * s; g.sfx.bang(); g.burst(bold.x, bold.y, '#fff', 8) } else g.sfx.whoosh() },
      update(dt) {
        if (pause) { pause = Math.max(0, pause - dt); if (!pause && jub !== null) { jub = null; bold.x = W / 2; bold.y = CY; bold.vx = bold.vy = 0; pladser() } }
        for (const p of g.players) { p.spark = Math.max(0, p.spark - dt); const k = Math.min(1, dt * 8), s = 350; p.vx += (p.inp.x * s - p.vx) * k; p.vy += (p.inp.y * s - p.vy) * k; p.x = g.clamp(p.x + p.vx * dt, X0 - 20, X1 + 20); p.y = g.clamp(p.y + p.vy * dt, Y0 + 20, Y1 - 20)
          for (const q of g.players) if (q !== p) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 74) { p.x += dx / d * (74 - d) / 2; p.y += dy / d * (74 - d) / 2 } }
          const dx = bold.x - p.x, dy = bold.y - p.y, d = Math.hypot(dx, dy) || 1, m = 38 + bold.r; if (d < m && jub === null) { bold.x = p.x + dx / d * m; bold.y = p.y + dy / d * m; const rel = (p.vx - bold.vx) * dx / d + (p.vy - bold.vy) * dy / d; if (rel > 0) { bold.vx += dx / d * rel * 1.35; bold.vy += dy / d * rel * 1.35; if (rel > 90) g.sfx.skub() } } }
        const f = Math.exp(-.75 * dt); bold.vx *= f; bold.vy *= f; const v = Math.hypot(bold.vx, bold.vy); if (v > 1000) { bold.vx *= 1000 / v; bold.vy *= 1000 / v } bold.x += bold.vx * dt; bold.y += bold.vy * dt; bold.rot += bold.vx * dt / bold.r
        const iM = Math.abs(bold.y - CY) < M - 12
        if (bold.y < Y0 + bold.r) { bold.y = Y0 + bold.r; bold.vy = Math.abs(bold.vy) * .8 } if (bold.y > Y1 - bold.r) { bold.y = Y1 - bold.r; bold.vy = -Math.abs(bold.vy) * .8 }
        if (!iM && jub === null) { if (bold.x < X0 + bold.r) { bold.x = X0 + bold.r; bold.vx = Math.abs(bold.vx) * .8 + 40 } if (bold.x > X1 - bold.r) { bold.x = X1 - bold.r; bold.vx = -Math.abs(bold.vx) * .8 - 40 } }
        else if (jub === null && (bold.x < X0 - 12 || bold.x > X1 + 12)) { jub = bold.x < W / 2 ? 1 : 0; maal[jub]++; pause = 2.4; g.sfx.win(); g.burst(bold.x, bold.y, farve[jub], 50, 600); g.burst(W / 2, 200, g.KONF, 40, 500); for (const p of g.players) { p.score = maal[p.hold]; g.stemme = maal[0] === maal[1] ? 'uafgjort' : maal[0] > maal[1] ? 'roede' : 'blaa'; if (p.hold === jub) g.buzz(p, 300) } }
        if (jub !== null) { bold.x = g.clamp(bold.x, 25, W - 25); bold.y = g.clamp(bold.y, CY - M + 30, CY + M - 30) }
      },
      draw() {
        g.bg('bane', x => { for (let i = 0; i < 10; i++) { x.fillStyle = i % 2 ? '#43a84f' : '#4cb558'; x.fillRect(i * 128, 0, 128, H) } x.strokeStyle = '#ffffffd0'; x.lineWidth = 6; x.strokeRect(X0, Y0, X1 - X0, Y1 - Y0); x.beginPath(); x.moveTo(W / 2, Y0); x.lineTo(W / 2, Y1); x.stroke(); x.beginPath(); x.arc(W / 2, CY, 95, 0, 7); x.stroke(); for (const [a, c] of [[0, '#ff5a5f'], [W - X0, '#2f9bff']]) { x.fillStyle = c; x.fillRect(a, CY - M, X0, M * 2); x.strokeStyle = '#ffffff70'; x.lineWidth = 3; for (let i = 0; i <= 80; i += 16) { x.beginPath(); x.moveTo(a + i, CY - M); x.lineTo(a + i, CY + M); x.stroke() } for (let i = 0; i <= M * 2; i += 18) { x.beginPath(); x.moveTo(a, CY - M + i); x.lineTo(a + X0, CY - M + i); x.stroke() } x.fillStyle = '#fff'; x.fillRect(a ? a - 5 : a + X0 - 5, CY - M - 8, 10, 10 + M * 2) } })
        g.rrect(W / 2 - 190, 8, 380, 72, 36, '#0007'); g.circle(W / 2 - 150, 44, 24, farve[0], '#fff', 4); g.circle(W / 2 + 150, 44, 24, farve[1], '#fff', 4); g.text(maal[0], W / 2 - 88, 46, 54); g.text(maal[1], W / 2 + 88, 46, 54); const k = Math.max(0, g.left / 100); g.circle(W / 2, 44, 25, '#fff3'); ctx.beginPath(); ctx.moveTo(W / 2, 44); ctx.arc(W / 2, 44, 25, -Math.PI / 2, -Math.PI / 2 + k * g.TAU); ctx.fillStyle = k < .15 ? '#ff5a5f' : '#ffe14d'; ctx.fill()
        for (const p of g.players) { ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 36, 38, 12, 0, 0, 7); ctx.fill(); g.circle(p.x, p.y, 46 + (p.spark ? 14 * p.spark / .35 : 0), farve[p.hold]); g.token(p, p.x, p.y - (jub === p.hold ? Math.abs(Math.sin(g.t * 9)) * 26 : 0), 36, Math.sin((p.x + p.y) / 22) * .12) }
        ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(bold.x + 4, bold.y + 30, 34, 10, 0, 0, 7); ctx.fill(); g.emoji('⚽', bold.x, bold.y, 70, bold.rot); if (jub !== null) { g.emoji('⚽', W / 2 - 250, 330, 130, g.t * 3); g.text('MÅL!', W / 2 + 40, 330, 170, farve[jub], 'center', '#fff') }
      },
    }
  },
}
