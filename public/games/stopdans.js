// Stopdans: tryk (dans), når musikken spiller. Rør ikke, når den stopper.
const RUNDER = 8
export default {
  navn: 'Stopdans', ikon: '💃', farve: '#e0468f', mod: true, pad: { t: 'tryk', i: '💃' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 0) - dt; if (p.bt <= 0) { p.bt = g.rand(.25, .5); if (game.spiller || Math.random() < .035) tryk(p) } },
  create(g) {
    const { W, H, ctx } = g; let r = 0, fase = 'dans', t = 5; const ny = p => { p.d = 0; p.n = 0; p.falden = 0; p.vip = 1; p.kold = 0 }; g.players.forEach(ny); const dans = () => { fase = 'dans'; t = g.rand(3.5, 8); r++; g.players.forEach(p => { p.n = 0; p.falden = 0; g.pad(p, { t: 'tryk', i: '💃' }) }); g.music.start(g.pick([112, 128, 146, 160]), .13) }; dans()
    return {
      get spiller() { return fase === 'dans' }, join: ny,
      tryk(p) {
        if (fase === 'dans') { p.d = 1; p.n++; p.vip *= -1; g.sfx.blip(500 + g.players.indexOf(p) * 90) }
        else if (fase === 'stop' && !p.falden && p.n > 2 && t < 2.6) { p.falden = 1; g.sfx.oev(); g.buzz(p, 250) }
      },
      update(dt) {
        t -= dt; for (const p of g.players) p.d = Math.max(0, p.d - dt * 3)
        if (t > 0) return
        if (fase === 'dans') { fase = 'stop'; t = 3.4; g.music.stop(); g.sfx.tone(180, .3, { type: 'square', v: .2 }); g.say('stop'); g.players.forEach(p => { p.d = 0 }) }
        else if (fase === 'stop') { fase = 'point'; t = 1.7; let n = 0; for (const p of g.players) if (!p.falden && p.n > 2) { p.score++; n++; p.jub = 1; g.burst(p.sx || 0, (p.sy || 0) - 60, '#ffe14d', 16) } else p.jub = 0; if (n) g.sfx.ding() }
        else if (r >= RUNDER) g.finish(); else dans()
      },
      draw() {
        const d = fase === 'dans', takt = Math.floor(g.t * 4)
        ctx.fillStyle = d ? '#2b1250' : '#15304f'; ctx.fillRect(0, 0, W, H)
        for (let j = 0; j < 5; j++) for (let i = 0; i < 10; i++) { ctx.fillStyle = d ? ['#ff5a9d', '#ffd84d', '#4dd2ff', '#8dff6a', '#b07bff'][(i * 3 + j * 2 + takt) % 5] : (i + j) % 2 ? '#9fd8f5' : '#c4ebff'; ctx.globalAlpha = d ? .75 : .9; ctx.fillRect(i * 128 + 3, 330 + j * 78 + 3, 122, 72) } ctx.globalAlpha = 1
        if (d) for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#ff5a9d30', '#4dd2ff30', '#ffd84d30'][i]; const a = Math.sin(g.t * 1.5 + i * 2) * 300; ctx.beginPath(); ctx.moveTo(W / 2, 110); ctx.lineTo(W / 2 + a - 130 + (i - 1) * 300, H); ctx.lineTo(W / 2 + a + 130 + (i - 1) * 300, H); ctx.fill() }
        g.circle(W / 2, 130, 58, '#dfe6f5'); for (let i = 0; i < 9; i++) g.rrect(W / 2 - 42 + (i % 3) * 30, 90 + (i / 3 | 0) * 28, 22, 20, 4, (i + (d ? takt : 0)) % 3 ? '#a9b8d8' : '#fff'); ctx.fillStyle = '#dfe6f5'; ctx.fillRect(W / 2 - 3, 0, 6, 74)
        if (fase === 'stop') { g.emoji('✋', W / 2, 250, 150); g.emoji('❄️', W / 2 - 150, 220, 70); g.emoji('❄️', W / 2 + 150, 220, 70) } else if (d) { g.emoji('🎵', W / 2 - 150 + Math.sin(g.t * 6) * 20, 200, 70); g.emoji('🎶', W / 2 + 150 - Math.sin(g.t * 6) * 20, 180, 70) }
        for (let i = 0; i < RUNDER; i++) g.circle(W / 2 + (i - (RUNDER - 1) / 2) * 30, 26, 9, i < r ? '#ffe14d' : '#ffffff40')
        const n = g.players.length, pr = n > 6 ? 48 : 66; g.players.forEach((p, i) => { const x = p.sx = (i + .5) * W / n, y = p.sy = 520 + (i % 2 ? 50 : -20), hop = Math.sin(p.d * Math.PI) * 46; ctx.fillStyle = '#0004'; ctx.beginPath(); ctx.ellipse(x, y + pr + 10, pr, 14, 0, 0, 7); ctx.fill()
          if (p.falden) { g.token(p, x, y + 26, pr, 1.5); g.emoji('💫', x, y - pr - 14, 56, g.t * 5) } else { g.token(p, x, y - hop - (fase === 'point' && p.jub ? Math.abs(Math.sin(g.t * 9)) * 40 : 0), pr, d ? p.vip * p.d * .5 : p.vip * .2); if (fase === 'stop') g.circle(x, y, pr + 9, '#c8f0ff66', '#fff', 5); if (fase === 'point' && p.jub) g.text('+1', x, y - pr - 60, 54, '#ffe14d', 'center', '#0007') } })
      },
    }
  },
}
