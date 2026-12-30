// Flyv: tryk for at baske med vingerne. Flyv gennem ringene, og saml mønter.
export default {
  navn: 'Flyv, flyv!', ikon: '🐦', farve: '#3b8ee0', mod: true, tid: 60, pad: { t: 'tryk', i: '🕊️' },
  bot(p, dt, g, game, tryk) { const o = game.ting.filter(o => o.x > p.x - 10 && !o.tag.has(p) && o.e !== '⛈️').sort((a, b) => a.x - b.x)[0], m = (o ? o.y : 340) + Math.sin(g.t * 1.7 + p.x) * 50; if (p.y > m && p.vy > 20) tryk(p) },
  create(g) {
    const { W, H, ctx } = g; let ting = [], nt = 1.5, vej = 0, sy = 340; const ny = p => { p.y = 300; p.vy = 0; p.stoed = 0; p.vip = 0 }, plads = () => g.players.forEach((p, i) => { p.x = 150 + i * Math.min(110, 480 / g.players.length) }); g.players.forEach(ny); plads(); g.music.start(126, .05)
    return {
      get ting() { return ting }, join(p) { ny(p); plads() }, leave: plads, tryk(p) { p.vy = Math.min(p.vy, 0) * .3 - 330; p.vip = 1; g.sfx.tone(520, .08, { to: 700, v: .1 }) },
      update(dt) {
        const f = 280 + g.t * 2.5; vej += f * dt; nt -= dt; if (nt <= 0 && g.left > 3) { nt = g.rand(.9, 1.4); const a = Math.random(); sy = g.clamp(sy + g.rand(-190, 190), 150, H - 130); if (a < .3) ting.push({ e: 'ring', x: W + 80, y: sy, r: 88, v: 3, tag: new Set() }); else if (a < .48 && g.t > 8) ting.push({ e: '⛈️', x: W + 80, y: sy, r: 62, v: 0, tag: new Set() }); else for (let i = 0; i < 4; i++) ting.push({ e: '⭐', x: W + 60 + i * 74, y: g.clamp(sy + Math.sin(i / 3 * Math.PI) * -60, 90, H - 90), r: 56, v: 1, tag: new Set() }) }
        for (const p of g.players) { p.stoed -= dt; p.vip = Math.max(0, p.vip - dt * 4); p.vy += 760 * dt; p.y += p.vy * dt; if (p.y > H - 60) { p.y = H - 60; p.vy = -260 } if (p.y < 80) { p.y = 80; p.vy = 40 }
          for (const o of ting) if (!o.tag.has(p) && Math.abs(o.x - p.x) < (o.e === 'ring' ? 22 : o.r) && Math.abs(o.y - p.y) < o.r) { o.tag.add(p); if (o.v) { p.score += o.v; g.float('+' + o.v, p.x, p.y - 50, '#ffe14d', o.v > 1 ? 56 : 36); o.v > 1 ? g.sfx.ding() : g.sfx.blip(950); g.burst(p.x, p.y, o.v > 1 ? g.KONF : '#ffe14d', o.v > 1 ? 16 : 5) } else { p.stoed = 1; p.vy = 250; g.sfx.oev(); g.buzz(p, 200); g.float('⚡', p.x, p.y - 50, '#fff', 60) } } }
        for (const o of ting) o.x -= f * dt; ting = ting.filter(o => o.x > -120)
      },
      draw() {
        g.bg('flyv', x => { g.grad(x, '#3fa5f5', '#bfe6ff'); x.fillStyle = '#ffffff55'; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(i * 180, 640 + i % 3 * 20, 150, 50, 0, 0, 7); x.fill() } })
        for (let i = 0; i < 7; i++) g.emoji('☁️', ((i * 240 - vej * .35) % 1680 + 1680) % 1680 - 150, 110 + (i * 173) % 470, 120 + (i % 3) * 30); ctx.fillStyle = '#63b84e'; ctx.fillRect(0, H - 26, W, 30); for (let i = 0; i < 9; i++) g.emoji('🌳', ((i * 170 - vej) % 1530 + 1530) % 1530 - 100, H - 46, 74)
        const ring = (o, for_) => { ctx.strokeStyle = '#ffc62e'; ctx.lineWidth = 15; ctx.beginPath(); ctx.ellipse(o.x, o.y, 34, o.r, 0, for_ ? -Math.PI / 2 : Math.PI / 2, for_ ? Math.PI / 2 : Math.PI * 1.5); ctx.stroke(); ctx.strokeStyle = '#fff2a8'; ctx.lineWidth = 4; ctx.stroke() }
        for (const o of ting) if (o.e === 'ring') ring(o); else g.emoji(o.e, o.x, o.y, o.e === '⭐' ? 50 : 128)
        for (const p of g.players) { ctx.fillStyle = p.c; ctx.strokeStyle = '#fff'; ctx.lineWidth = 4; for (const s of [-1, 1]) { ctx.save(); ctx.translate(p.x - 14, p.y); ctx.rotate(s * (.55 + Math.sin(p.vip * Math.PI) * .8) * (s < 0 ? 1 : .75)); ctx.beginPath(); ctx.ellipse(-34, 0, 34, 15, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.restore() } g.token(p, p.x, p.y, 36, p.stoed > 0 ? Math.sin(g.t * 35) * .4 : g.clamp(p.vy / 900, -.35, .4)) } for (const o of ting) if (o.e === 'ring') ring(o, 1)
      },
    }
  },
}
