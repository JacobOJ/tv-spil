// Tovtrækning: to hold. Tryk i takt: når ringen rammer cirklen, trækker I hårdest.
export default {
  navn: 'Tovtrækning', ikon: '💪', farve: '#a61e4d', mod: true, hud: false, pad: { t: 'tryk', i: '✊' },
  bot(p, dt, g, game, tryk) { if (game.takt !== p.set) { p.set = game.takt; p.bt = game.T + g.rand(-.16, .2) - game.f } p.bt -= dt; if (p.bt <= 0 && p.bt > -1) { p.bt = -9; tryk(p) } },
  create(g) {
    const { W, H, ctx } = g, F = ['#ff5a5f', '#2f9bff'], T = .95; let pos = 0, v = 0, f = 0, takt = 0, sejr = [0, 0], pause = 1.5, vundet = null, t = 0; g.shuffle(g.players).forEach((p, i) => { p.hold = i % 2; p.trk = 0; p.sidste = -9; p.godt = 0 })
    return {
      get takt() { return takt }, get f() { return f }, T,
      join(p) { const n = h => g.players.filter(q => q !== p && q.hold === h).length; p.hold = n(0) <= n(1) ? 0 : 1; p.trk = p.godt = 0; p.sidste = -9; p.score = sejr[p.hold] },
      tryk(p) { if (pause > 0 || g.t - p.sidste < .3) return; const d = Math.min(f, T - f), stk = g.players.filter(q => q.hold === p.hold).length || 1; p.sidste = g.t; p.trk = 1; const k = d < .12 ? 1 : d < .24 ? .5 : .12; p.godt = k; v += (p.hold ? 1 : -1) * k * 230 / stk; if (k > .4) { g.sfx.tone(k === 1 ? 330 : 240, .12, { v: .25 }); g.buzz(p, k === 1 ? 50 : 20) } else g.sfx.tik() },
      update(dt) {
        t += dt; for (const p of g.players) p.trk = Math.max(0, p.trk - dt * 3.4); if (pause > 0) { pause -= dt; if (pause <= 0 && vundet !== null) { vundet = null; pos = v = 0; f = 0; t = 0; if (Math.max(...sejr) >= 2) { g.stemme = sejr[0] > sejr[1] ? 'roede' : 'blaa'; g.finish() } } return }
        f += dt; if (f >= T) { f -= T; takt++; g.sfx.tone(takt % 4 ? 90 : 130, .12, { type: 'sine', v: .5 }) } v *= Math.exp(-2.4 * dt); pos += v * dt * (1 + t * .012); if (Math.abs(pos) > 250) { vundet = pos > 0 ? 1 : 0; sejr[vundet]++; pause = 3; for (const p of g.players) { p.score = sejr[p.hold]; if (p.hold === vundet) g.buzz(p, 300) } g.sfx.win(); g.burst(vundet ? 950 : 330, 330, F[vundet], 60, 600) }
      },
      draw() {
        g.bg('tov', x => { g.grad(x, '#8ed1fc', '#e3f6ff'); x.fillStyle = '#7cc45a'; x.fillRect(0, 430, W, 300); x.fillStyle = '#8a5a34'; x.beginPath(); x.ellipse(W / 2, 560, 175, 58, 0, 0, 7); x.fill(); x.fillStyle = '#6b4423'; x.beginPath(); x.ellipse(W / 2, 566, 145, 42, 0, 0, 7); x.fill() }); const X = W / 2 + pos, Y = 490
        ctx.strokeStyle = '#c99a55'; ctx.lineWidth = 17; ctx.beginPath(); ctx.moveTo(X - 560, Y); ctx.lineTo(X + 560, Y); ctx.stroke(); ctx.strokeStyle = '#a87b3c'; ctx.lineWidth = 3; for (let i = -18; i < 19; i++) { ctx.beginPath(); ctx.moveTo(X + i * 30, Y - 8); ctx.lineTo(X + i * 30 + 10, Y + 8); ctx.stroke() } g.emoji('🎀', X, Y, 70)
        for (const h of [0, 1]) g.players.filter(p => p.hold === h).forEach((p, i) => { const s = h ? 1 : -1, x = X + s * (185 + i * 105) + s * p.trk * 22, m = vundet !== null && vundet !== h; g.skygge(x, Y + 62, 46); g.circle(x, Y - 6, 50, F[h]); g.token(p, x, Y - 6 - (vundet === h ? Math.abs(Math.sin(g.t * 9 + i)) * 40 : 0), 41, m ? s * -1.2 : s * (.15 + p.trk * .3)); if (p.trk > .5 && p.godt === 1) g.emoji('⭐', x, Y - 86, 46) })
        const r = 66 + (1 - f / T) * 120; g.circle(W / 2, 220, 62, '#fff', '#ffc62e', 9); g.emoji('✊', W / 2, 220, 66 + (f < .15 ? 14 : 0)); if (pause <= 0) g.circle(W / 2, 220, f < .1 ? 66 : r, null, '#ffffffd0', 9)
        for (const h of [0, 1]) for (let i = 0; i < 2; i++) g.star(W / 2 + (h ? 1 : -1) * (250 + i * 80), 80, 34, sejr[h] > i ? F[h] : '#0002')
      },
    }
  },
}
