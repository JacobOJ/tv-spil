// Sneboldkamp: løb rundt, og kast snebolde. Bolden flyver selv mod den nærmeste i den retning, du peger.
export default {
  navn: 'Sneboldkamp', ikon: '❄️', farve: '#4c8fd6', mod: true, tid: 75, pad: { t: 'pind', b: '❄️' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 1) - dt; if (p.bt > 0) return; p.bt = g.rand(.5, 1.1); const m = g.pick(g.players.filter(q => q !== p)); if (!m) return; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1, k = d > 260 ? .8 : -.4, s = g.rand(-.6, .6); p.inp.x = dx / d * k - dy / d * s; p.inp.y = dy / d * k + dx / d * s; if (Math.random() < .6) { p.r = Math.atan2(dy, dx) + g.rand(-.25, .25); tryk(p) } },
  create(g) {
    const { W, H, ctx } = g, TR = [[330, 260], [640, 400], [950, 250], [420, 560], [900, 570]]; let b = []; const ny = (p, i) => { const a = i / g.players.length * g.TAU; p.x = W / 2 + Math.cos(a) * 480; p.y = 400 + Math.sin(a) * 230; p.vx = p.vy = 0; p.r = a + Math.PI; p.kold = 0; p.frost = 0; p.fri = 1.5 }; g.players.forEach(ny); g.music.start(140, .05)
    return {
      join: p => ny(p, 0),
      tryk(p) { if (p.kold > 0 || p.frost > 0) return; p.kold = .5; let a = p.r, bd = 1.1; for (const q of g.players) if (q !== p && q.frost <= 0) { let d = Math.atan2(q.y - p.y, q.x - p.x) - p.r; d = Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) + Math.hypot(q.x - p.x, q.y - p.y) / 2500; if (d < bd) { bd = d; a = Math.atan2(q.y - p.y, q.x - p.x) } } b.push({ x: p.x, y: p.y, vx: Math.cos(a) * 620, vy: Math.sin(a) * 620, p, l: 1.1 }); g.sfx.whoosh() },
      update(dt) {
        for (const p of g.players) { p.kold -= dt; p.fri -= dt; if (p.frost > 0) { p.frost -= dt; if (p.frost <= 0) p.fri = 1.6; p.vx = p.vy = 0 } else { g.gaa(p, dt, 310); if (Math.hypot(p.inp.x, p.inp.y) > .25) p.r = Math.atan2(p.inp.y, p.inp.x) } }
        g.skil(38); for (const p of g.players) { for (const [x, y] of TR) { const dx = p.x - x, dy = p.y - y, d = Math.hypot(dx, dy) || 1; if (d < 78) { p.x = x + dx / d * 78; p.y = y + dy / d * 78 } } p.x = g.clamp(p.x, 45, W - 45); p.y = g.clamp(p.y, 130, H - 50) }
        for (const s of b) { s.x += s.vx * dt; s.y += s.vy * dt; s.l -= dt; if (TR.some(([x, y]) => Math.hypot(x - s.x, y - s.y) < 52)) { s.l = 0; g.burst(s.x, s.y, '#fff', 8, 200); g.sfx.skub() } for (const q of g.players) if (s.l > 0 && q !== s.p && q.frost <= 0 && q.fri <= 0 && Math.hypot(q.x - s.x, q.y - s.y) < 56) { s.l = 0; q.frost = 1.3; if (g.players.includes(s.p)) s.p.score++; g.float('+1', s.p.x, s.p.y - 60, '#ffe14d', 54); g.burst(q.x, q.y, ['#fff', '#d0ebff'], 26); g.sfx.pop(); g.buzz(q, 200) } } b = b.filter(s => s.l > 0)
      },
      draw() {
        g.bg('sne', x => { g.grad(x, '#cfe8fb', '#f4faff', '#ffffff'); x.fillStyle = '#a5cdea'; x.fillRect(0, 0, W, 86); x.font = '92px sans-serif'; x.textAlign = 'center'; for (let i = 0; i < 12; i++) x.fillText('🌲', i * 118, 104); x.fillStyle = '#dcecf8'; for (let i = 0; i < 24; i++) { x.beginPath(); x.ellipse((i * 311) % W, 150 + (i * 139) % 540, 46, 9, 0, 0, 7); x.fill() } })
        const alt = [...g.players.map(p => [p.y, p]), ...TR.map((t, i) => [t[1], t, i])].sort((a, c) => a[0] - c[0]); for (const [, q, i] of alt) if (i !== undefined) { g.skygge(q[0], q[1] + 40, 52); g.emoji(i % 2 ? '⛄' : '🌲', q[0], q[1] - 14, 118) } else { const p = q; g.skygge(p.x, p.y + 38, 38); if (p.frost <= 0) { ctx.fillStyle = p.c; ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.beginPath(); ctx.moveTo(68, 0); ctx.lineTo(48, -14); ctx.lineTo(48, 14); ctx.fill(); ctx.restore() } ctx.globalAlpha = p.fri > 0 && p.frost <= 0 && Math.sin(g.t * 24) > .3 ? .5 : 1; g.token(p, p.x, p.y, 40); ctx.globalAlpha = 1; if (p.frost > 0) { g.circle(p.x, p.y, 48, '#c5e6ffb0', '#fff', 5); g.emoji('❄️', p.x, p.y - 58, 44) } }
        for (const s of b) { g.skygge(s.x, s.y + 28, 12); g.circle(s.x, s.y, 16, '#fff', '#a5cdea', 4) } ctx.fillStyle = '#fff'; for (let i = 0; i < 40; i++) ctx.fillRect((i * 97 + g.t * 30) % W, (i * 71 + g.t * 90 * (1 + i % 3 * .4)) % H, 5, 5)
      },
    }
  },
}
