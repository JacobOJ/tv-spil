// Rumskibet: alle sidder i det samme skib. Hver har sin kanon, og sammen skyder de meteorer og redder jorden.
export default {
  navn: 'Rumskibet', ikon: '🚀', farve: '#2b4fb8', tid: 90, pad: { t: 'pind', b: '💥' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 0) - dt; const m = game.sten.filter(s => s.y > 60).sort((a, b) => b.y - a.y)[g.players.indexOf(p) % 3] || game.sten[0]; if (m) { p.inp.x = g.clamp((m.x - p.x) / 90, -1, 1); p.inp.y = 0; if (p.bt <= 0 && Math.abs(m.x - p.x) < 60) { p.bt = .45; tryk(p) } } },
  create(g) {
    const { W, H, ctx } = g; let sten = [], skud = [], nt = 1, point = 0, ryst = 0, boss = null, bossT = 32; const maal = () => 30 + 24 * g.players.length
    const ny = (p, i) => { p.x = W * (i + 1) / (g.players.length + 1); p.y = H - 110; p.vx = p.vy = 0; p.kold = 0; p.svim = 0 }; g.players.forEach(ny); g.music.start(104, .045)
    const kn = s => { s.v = 1; g.sfx.bang(); g.burst(s.x, s.y, ['#ffb03a', '#ff5a5f', '#ffe14d'], 16) }
    return {
      get sten() { return sten }, join: p => ny(p, 0),
      tryk(p) { p.skyd = .15 },
      update(dt) {
        ryst = Math.max(0, ryst - dt * 2); nt -= dt; const n = g.players.length
        if (nt <= 0) { nt = Math.max(.35, 1.3 - g.t * .008) / Math.sqrt(Math.max(1, n)) * g.rand(.7, 1.3); const a = Math.random(); sten.push(a < .1 ? { e: '🎁', x: g.rand(80, W - 80), y: -50, vy: 130, vx: 0, r: 40, liv: 1, gave: 1, rot: 0, d: 0 } : { e: a < .6 ? '☄️' : a < .85 ? '🛸' : '👾', x: g.rand(80, W - 80), y: -60, vy: g.rand(80, 130) + g.t * .9, vx: g.rand(-30, 30), r: 46, liv: 1, rot: 0, d: g.rand(-1, 1) }) }
        if (!boss && g.t > bossT) { boss = { e: '🐙', x: W / 2, y: -120, vy: 40, vx: 90, r: 120, liv: 8 + n * 6, max: 8 + n * 6, boss: 1, rot: 0, d: 0 }; sten.push(boss); g.sfx.tone(90, 1, { type: 'sawtooth', v: .25, to: 60 }) }
        for (const p of g.players) { p.svim = Math.max(0, p.svim - dt); const k = Math.min(1, dt * 9); p.vx += (p.inp.x * 480 - p.vx) * k; p.vy += (p.inp.y * 360 - p.vy) * k; p.x = g.clamp(p.x + p.vx * dt, 50, W - 50); p.y = g.clamp(p.y + p.vy * dt, 330, H - 70); p.kold -= dt; p.skyd = Math.max(0, (p.skyd || 0) - dt)
          if ((p.inp.a || p.skyd) && p.kold <= 0 && !p.svim) { p.kold = .3; skud.push({ x: p.x, y: p.y - 50, p }); g.sfx.blip(1100) } }
        for (const s of skud) s.y -= 780 * dt
        for (const s of sten) { s.x += s.vx * dt; s.y += s.vy * dt; s.rot += s.d * dt * 2; if (s.boss) { if (s.y > 210) s.vy = 0; if (s.x < 180 || s.x > W - 180) { s.vx *= -1; s.x = g.clamp(s.x, 180, W - 180) } } s.hit = Math.max(0, (s.hit || 0) - dt)
          for (const q of skud) if (!q.v && !s.v && Math.hypot(q.x - s.x, q.y - s.y) < s.r + 18) { q.v = 1; s.hit = .1; if (--s.liv <= 0) { kn(s); const a = s.boss ? 12 : s.gave ? 3 : 1; point += a; g.float(s.gave ? '⭐' : '+' + a, s.x, s.y, '#ffe14d', s.boss ? 110 : 46); if (s.boss) g.sfx.win(); if (s.gave) g.sfx.ding() } else g.sfx.skub() }
          for (const p of g.players) if (!s.v && !s.boss && !p.svim && Math.hypot(p.x - s.x, p.y - s.y) < s.r + 30) { if (s.gave) { s.v = 1; point += 3; g.sfx.ding(); g.burst(s.x, s.y, '#ffe14d', 20); g.float('+3', s.x, s.y, '#ffe14d') } else { kn(s); p.svim = 1.5; ryst = 1; g.buzz(p, 200) } }
          if (s.y > H + 60) s.v = 1 }
        sten = sten.filter(s => !s.v); skud = skud.filter(s => !s.v && s.y > -20); g.progress = point / maal(); g.stars = Math.floor(g.progress * 3 + .01); if (point >= maal() && (!boss || boss.v)) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('rum', x => { g.grad(x, '#070720', '#1b1550', '#3b2a80') }); ctx.save(); if (ryst) ctx.translate(Math.sin(g.t * 70) * ryst * 9, 0)
        ctx.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const l = i % 3 + 1; ctx.globalAlpha = l * .25; ctx.fillRect((i * 197) % W, (i * 89 + g.t * 50 * l) % H, l * 1.5, l * 2.5) } ctx.globalAlpha = 1
        g.emoji('🌍', W / 2, H + 250, 640); g.emoji('🌙', 1130, 150, 90)
        ctx.lineCap = 'round'; for (const s of skud) { ctx.fillStyle = s.p.c; ctx.fillRect(s.x - 6, s.y - 22, 12, 36); ctx.fillStyle = '#fff'; ctx.fillRect(s.x - 2, s.y - 20, 4, 30) }
        for (const s of sten) { g.emoji(s.e, s.x, s.y, s.r * (s.boss ? 2 : 2.1) * (s.hit ? 1.12 : 1), s.boss ? Math.sin(g.t * 2) * .08 : s.rot * .4); if (s.boss) { g.rrect(s.x - 110, s.y - 160, 220, 20, 10, '#0008'); g.rrect(s.x - 107, s.y - 157, 214 * s.liv / s.max, 14, 7, '#ff5a5f') } }
        for (const p of g.players) { const r = p.svim ? Math.sin(g.t * 20) * .5 : g.clamp(p.vx / 1600, -.3, .3); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(r); ctx.fillStyle = '#ffb03a'; ctx.beginPath(); ctx.moveTo(-14, 42); ctx.lineTo(0, 66 + Math.sin(g.t * 40) * 9); ctx.lineTo(14, 42); ctx.fill(); ctx.fillStyle = '#e8ecf7'; ctx.beginPath(); ctx.moveTo(0, -64); ctx.quadraticCurveTo(46, -20, 34, 44); ctx.lineTo(-34, 44); ctx.quadraticCurveTo(-46, -20, 0, -64); ctx.fill(); ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(-34, 10); ctx.lineTo(-62, 50); ctx.lineTo(-28, 44); ctx.fill(); ctx.beginPath(); ctx.moveTo(34, 10); ctx.lineTo(62, 50); ctx.lineTo(28, 44); ctx.fill(); ctx.beginPath(); ctx.moveTo(0, -64); ctx.quadraticCurveTo(20, -46, 26, -28); ctx.lineTo(-26, -28); ctx.quadraticCurveTo(-20, -46, 0, -64); ctx.fill(); ctx.restore(); g.token(p, p.x, p.y + 6, 25); if (p.svim) g.emoji('💫', p.x, p.y - 70, 46, g.t * 5) }
        ctx.restore()
      },
    }
  },
}
