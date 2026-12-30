// Rødt lys, grønt lys: hold knappen nede for at gå. Slip, når der bliver rødt, ellers ryger man lidt tilbage.
const L = 1000
export default {
  navn: 'Rødt lys, grønt lys', ikon: '🚦', farve: '#2b8a3e', mod: true, hud: false, pad: { t: 'tryk', i: '👣' },
  bot(p, dt, g, game) { p.bt = (p.bt || 0) - dt; if (game.lys !== p.set) { p.set = game.lys; p.bt = game.lys === 2 ? g.rand(.05, .62) : g.rand(.1, .5) } if (p.bt <= 0) p.inp.a = game.lys !== 2 },
  create(g) {
    const { W, H, ctx } = g; let lys = 2, t = 2.6, ind = 0, slut = 0, roed = 9; const ny = p => { p.x = 0; p.v = 0; p.taget = 0; p.inde = 0 }; g.players.forEach(ny)
    return {
      get lys() { return lys }, join: ny,
      update(dt) {
        t -= dt; if (lys === 2) roed += dt; if (t <= 0) { lys = (lys + 1) % 3; t = lys === 0 ? g.rand(1.6, 4.2) : lys === 1 ? g.rand(.7, 1) : g.rand(1.7, 2.8); if (lys === 2) { roed = 0; g.sfx.tone(180, .35, { type: 'square', v: .2 }); g.say('stop') } else if (lys === 0) g.sfx.ding(); else g.sfx.tik() }
        for (const p of g.players) { p.taget -= dt; if (p.inde) { p.x = Math.min(L + 90, p.x + 150 * dt); continue } const gaar = p.inp.a && p.taget <= 0; p.v += ((gaar ? 92 : 0) - p.v) * Math.min(1, dt * 9); if (lys === 2 && roed > .55 && gaar) { p.taget = 1.3; p.til = Math.max(0, p.x - 170); g.sfx.oev(); g.buzz(p, 300) } if (p.taget > 0) p.x += (p.til - p.x) * Math.min(1, dt * 6); else p.x += p.v * dt; if (p.x >= L) { p.inde = ++ind; p.score = 100 - ind; g.sfx.win(); g.buzz(p, 200) } }
        if (ind) slut += dt; if (g.players.length && (g.players.every(p => p.inde) ? (slut += dt * 2) > 6 : slut > 25 || g.t > 150)) { g.players.filter(p => !p.inde).sort((a, b) => b.x - a.x).forEach(p => { p.score = 100 - ++ind }); g.finish() }
      },
      draw() {
        g.bg('lys', x => { g.grad(x, '#8fd3ff', '#dff4ff'); x.fillStyle = '#76c15a'; x.fillRect(0, 190, W, H); x.fillStyle = '#69b14e'; for (let i = 0; i < 50; i++) x.fillRect((i * 211) % W, 200 + (i * 67) % 500, 7, 15); for (let y = 200, r = 0; y < H; y += 18, r++) for (let k = 0; k < 3; k++) { x.fillStyle = (r + k) % 2 ? '#fff' : '#222'; x.fillRect(1124 + k * 18, y, 18, 18) } x.font = '100px sans-serif'; x.textAlign = 'center'; for (const a of [60, 260, 880, 1080, 1220]) x.fillText('🌳', a, 178) })
        g.rrect(W / 2 - 180, 14, 360, 128, 40, '#2b2f36', '#fff', 5); [['#40c057', 0], ['#ffd43b', 1], ['#fa5252', 2]].forEach(([c, i]) => { const x = W / 2 + (i - 1) * 112, on = lys === i; if (on) g.circle(x, 78, 58, c + '55'); g.circle(x, 78, 44, on ? c : '#4a4f57'); if (on) g.emoji(['🏃', '⚠️', '✋'][i], x, 78, 52) })
        const n = g.players.length, h = Math.min(130, 500 / n), y0 = 205 + (505 - h * n) / 2; g.players.forEach((p, i) => { const y = y0 + (i + .5) * h, x = 100 + p.x, r = Math.min(46, h * .4); if (i) { ctx.fillStyle = '#ffffff50'; ctx.fillRect(0, y - h / 2, W, 3) } g.skygge(x, y + r, r); g.token(p, x, y - Math.abs(Math.sin(p.x / 16)) * (p.v > 10 ? 9 : 0), r, p.taget > 0 ? Math.sin(g.t * 30) * .4 : p.v > 10 ? Math.sin(p.x / 16) * .14 : 0); if (p.taget > 0) g.emoji('🙈', x, y - r - 14, 46); if (p.inde) g.emoji(['🥇', '🥈', '🥉'][p.inde - 1] || '🎉', x - r - 30, y, r * 1.2) })
      },
    }
  },
}
