// Spøgelsesjagt: fang de små spøgelser. Det store kan kun fanges, når alle rører det på samme tid.
export default {
  navn: 'Spøgelsesjagt', ikon: '👻', farve: '#364fc7', tid: 100, pad: { t: 'pind' },
  bot(p, dt, g, game) { const m = game.stor || game.sp.slice().sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!m) return; const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; p.inp.x = dx / d * .9; p.inp.y = dy / d * .9 },
  create(g) {
    const { W, H, ctx } = g; let sp = [], stor = null, nt = 0, fanget = 0, siden = 0; const maal = 14 + 8 * g.players.length, ny = (p, i) => { p.x = W * (i + 1) / (g.players.length + 1); p.y = H - 150; p.vx = p.vy = 0 }; g.players.forEach(ny); g.music.start(108, .045)
    return {
      get sp() { return sp }, get stor() { return stor }, join: p => ny(p, 0),
      update(dt) {
        nt -= dt; if (nt <= 0 && sp.length < 4 + g.players.length) { nt = .7; const k = Math.random() < .5; sp.push({ x: k ? g.pick([-40, W + 40]) : g.rand(100, W - 100), y: k ? g.rand(160, H - 80) : H + 40, vx: 0, vy: 0, f: g.rand(6), a: g.rand(6), t: 0 }) }
        if (!stor && siden >= 7) { siden = 0; stor = { x: W / 2, y: 260, t: 0, hold: 0, f: 0 }; g.sfx.tone(300, 1, { to: 120, type: 'sine', v: .3 }) }
        for (const p of g.players) { g.gaa(p, dt, 390); p.x = g.clamp(p.x, 40, W - 40); p.y = g.clamp(p.y, 120, H - 40) } g.skil(30)
        for (const s of sp) { s.t += dt; s.a += g.rand(-3, 3) * dt; let ax = Math.cos(s.a) * 80, ay = Math.sin(s.a) * 80; for (const p of g.players) { const dx = s.x - p.x, dy = s.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 210) { ax += dx / d * (210 - d) * 1.6; ay += dy / d * (210 - d) * 1.6 } } if (s.x < 120) ax += 260; if (s.x > W - 120) ax -= 260; if (s.y < 190) ay += 260; if (s.y > H - 90) ay -= 260; const l = Math.hypot(ax, ay) || 1, m = Math.min(l, 215), q = Math.min(1, dt * 4); s.vx += (ax / l * m - s.vx) * q; s.vy += (ay / l * m - s.vy) * q; s.x += s.vx * dt; s.y += s.vy * dt
          for (const p of g.players) if (!s.v && Math.hypot(s.x - p.x, s.y - p.y) < 66) { s.v = 1; fanget++; siden++; g.sfx.pop(); g.burst(s.x, s.y, ['#fff', '#d0bfff'], 16); g.float('+1', s.x, s.y - 30, '#fff', 44); g.buzz(p, 40) } } sp = sp.filter(s => !s.v)
        if (stor) { stor.t += dt; stor.x += (W / 2 + Math.sin(stor.t * .6) * 330 - stor.x) * dt; stor.y += (380 + Math.sin(stor.t * .9) * 130 - stor.y) * dt; const n = g.players.filter(p => (p.rør = Math.hypot(p.x - stor.x, p.y - stor.y) < 150)).length; stor.hold = n && n >= g.players.length ? stor.hold + dt : Math.max(0, stor.hold - dt * 2); if (stor.hold > .9) { fanget += 4; g.burst(stor.x, stor.y, g.KONF, 60, 650); g.sfx.win(); g.float('+4', stor.x, stor.y - 60, '#ffe14d', 100); g.players.forEach(p => { p.rør = 0; g.buzz(p, 250) }); stor = null } }
        g.progress = fanget / maal; g.stars = Math.floor(g.progress * 3 + .01); if (fanget >= maal) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('spoeg', x => { g.grad(x, '#141034', '#2c2266', '#3d3a78'); x.fillStyle = '#ffffffb0'; for (let i = 0; i < 40; i++) x.fillRect((i * 197) % W, (i * 71) % 230, 3, 3); x.fillStyle = '#fff3bf'; x.beginPath(); x.arc(1110, 105, 52, 0, 7); x.fill(); x.fillStyle = '#26305e'; x.beginPath(); x.ellipse(W / 2, H + 80, 1000, 470, 0, 0, 7); x.fill(); x.font = '96px sans-serif'; x.textAlign = 'center'; for (const [e, a, b] of [['🏰', 230, 250], ['🌲', 90, 330], ['🌲', 1200, 340], ['🎃', 420, 660], ['🎃', 930, 300], ['🌳', 1100, 620], ['🍄', 180, 620]]) x.fillText(e, a, b) })
        for (const p of g.players) { ctx.globalAlpha = .22; g.circle(p.x, p.y, 118, '#fff3bf'); g.circle(p.x, p.y, 80, '#fff3bf'); ctx.globalAlpha = 1 }
        for (const s of sp) { ctx.globalAlpha = .9 * Math.min(1, s.t * 2); g.emoji('👻', s.x, s.y + Math.sin(g.t * 4 + s.f) * 7, 72, 0, s.vx < 0 ? -1 : 1) } ctx.globalAlpha = 1
        if (stor) { const k = Math.min(1, stor.t * 2), n = g.players.filter(p => p.rør).length; g.circle(stor.x, stor.y, 150, '#ffffff14', '#ffffff60', 5); if (stor.hold) { ctx.beginPath(); ctx.arc(stor.x, stor.y, 150, -1.57, -1.57 + g.TAU * Math.min(1, stor.hold / .9)); ctx.strokeStyle = '#ffe14d'; ctx.lineWidth = 14; ctx.stroke() } g.emoji('👻', stor.x, stor.y + Math.sin(g.t * 2) * 10, 210 * k + 1, Math.sin(g.t * 3) * .1); g.players.forEach((p, i) => { const x = stor.x + (i - (g.players.length - 1) / 2) * 50, y = stor.y - 186; ctx.globalAlpha = p.rør ? 1 : .35; g.token(p, x, y, 21); ctx.globalAlpha = 1 }) }
        for (const p of g.players) { g.skygge(p.x, p.y + 38, 34); g.token(p, p.x, p.y, 38, g.clamp(p.vx / 1600, -.25, .25)) }
      },
    }
  },
}
