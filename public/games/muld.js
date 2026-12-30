// Muldvarpene: de stikker hovedet op, og alle trykker på det samme hul på deres egen skærm. Den hurtigste får den.
export default {
  navn: 'Muldvarpe', ikon: '🐹', farve: '#846358', mod: true, tid: 60, pad: { t: 'knapper', kol: 3, k: [...Array(9).keys()].map(i => ({ id: 'h' + i, i: '🕳️', c: '#7a4a2b' })) },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 1) - dt; if (p.bt > 0) return; p.bt = g.rand(.7, 1.5); const m = game.hul.findIndex(h => h.op > .6 && h.e !== '🦔'); if (m >= 0 && Math.random() < .75) tryk(p, 'h' + m) },
  create(g) {
    const { W, ctx } = g, hul = [...Array(9).keys()].map(i => ({ x: W / 2 + (i % 3 - 1) * 250, y: 270 + (i / 3 | 0) * 180, op: 0, liv: 0, e: null })); let nt = .5; const ny = p => { p.dizzy = 0; p.sl = null }; g.players.forEach(ny); g.music.start(144, .05)
    return {
      hul, join: ny,
      tryk(p, id) { const h = hul[+String(id).slice(1)]; if (!h || p.dizzy > 0) return; p.sl = { h, t: .3 }; if (h.liv > 0 && h.op > .25) { if (h.e === '🦔') { p.dizzy = 1.6; g.sfx.oev(); g.float('💫', h.x, h.y - 60, '#fff', 70); g.buzz(p, 250) } else { const v = h.e === '🐭' ? 3 : 1; p.score += v; h.liv = 0; h.ramt = p; g.sfx.pop(); g.burst(h.x, h.y - 30, p.c, 20); g.float('+' + v, h.x, h.y - 80, '#ffe14d', 54); g.buzz(p, 50) } } else g.sfx.tik() },
      update(dt) {
        nt -= dt; if (nt <= 0) { nt = Math.max(.38, 1 - g.t * .009) / Math.pow(Math.max(1, g.players.length), .4); const f = hul.filter(h => h.liv <= 0 && h.op < .05); if (f.length) { const h = g.pick(f), a = Math.random(); h.e = a < .14 ? '🦔' : a < .24 ? '🐭' : '🐹'; h.liv = h.e === '🐭' ? 1.2 : g.rand(1.5, 2.3); h.ramt = null; g.sfx.hop() } }
        for (const h of hul) { h.liv -= dt; h.op += ((h.liv > 0 ? 1 : 0) - h.op) * Math.min(1, dt * 13) } for (const p of g.players) { p.dizzy -= dt; if (p.sl && (p.sl.t -= dt) <= 0) p.sl = null }
      },
      draw() {
        g.bg('muld', x => { g.grad(x, '#8fd3f7', '#c8f0a8', '#79bf4f'); x.fillStyle = '#6fb347'; x.fillRect(0, 170, W, 600); x.fillStyle = '#65a63f'; for (let i = 0; i < 60; i++) x.fillRect((i * 193) % W, 180 + (i * 83) % 530, 6, 16) })
        for (const h of hul) { ctx.fillStyle = '#8a5a34'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 30, 104, 44, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#2e1a0e'; ctx.beginPath(); ctx.ellipse(h.x, h.y + 26, 82, 31, 0, 0, 7); ctx.fill(); if (h.op > .04 && h.e) { ctx.save(); ctx.beginPath(); ctx.rect(h.x - 90, h.y - 130, 180, 162); ctx.ellipse(h.x, h.y + 32, 82, 26, 0, 0, 7); ctx.clip(); g.emoji(h.e, h.x, h.y + 90 - h.op * 105, h.e === '🐭' ? 96 : 116, h.ramt ? Math.sin(g.t * 40) * .2 : 0); ctx.restore() } }
        for (const p of g.players) if (p.sl) { const { h, t } = p.sl, i = g.players.indexOf(p); g.token(p, h.x + (i % 2 ? 62 : -62), h.y - 60 + (1 - t / .3) * 40, 30); g.emoji('🔨', h.x + (i % 2 ? 26 : -26), h.y - 64 + (1 - t / .3) * 40, 70, (i % 2 ? -1 : 1) * (1 - t / .3) * .9) }
        g.players.forEach((p, i) => { if (p.dizzy > 0) g.emoji('💫', i % 2 ? W - 150 : 150, 44 + (i / 2 | 0) * 70, 46, g.t * 6) })
      },
    }
  },
}
