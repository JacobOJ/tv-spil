// Hyrdehundene: fårene løber væk fra jer. Driv dem sammen ind i folden.
export default {
  navn: 'Hyrdehunde', ikon: '🐑', farve: '#66a80f', tid: 120, pad: { t: 'pind' },
  bot(p, dt, g, game) { const n = g.players.indexOf(p), m = game.faar.filter(f => !f.inde).sort((a, b) => b.x - a.x)[n % 3] || game.faar.find(f => !f.inde); if (!m) { p.inp.x = p.inp.y = 0; return } const vx = m.x - 1060, vy = m.y - 390, l = Math.hypot(vx, vy) || 1, tx = m.x + vx / l * 80, ty = m.y + vy / l * 80; let dx = tx - p.x, dy = ty - p.y; if (p.x > m.x - 10) dy += (p.y > m.y ? 1 : -1) * 120; const d = Math.hypot(dx, dy) || 1; p.inp.x = dx / d * Math.min(1, d / 40); p.inp.y = dy / d * Math.min(1, d / 40) },
  create(g) {
    const { W, H, ctx } = g, FX = 990, A = 270, B = 510, antal = 8 + 2 * g.players.length, faar = Array.from({ length: antal }, () => ({ x: g.rand(120, 720), y: g.rand(160, H - 70), vx: 0, vy: 0, a: g.rand(6), f: g.rand(6), e: Math.random() < .15 ? '🐐' : '🐑' })); const ny = (p, i) => { p.x = 80; p.y = 200 + i * 90; p.vx = p.vy = 0 }; g.players.forEach(ny); g.music.start(110, .045)
    // Hegnet: lodret ved FX med en åbning mellem A og B
    const hegn = (o, x0, r) => { if ((o.y < A + r * .4 || o.y > B - r * .4) && Math.abs(o.x - FX) < r) { o.x = x0 < FX ? FX - r : FX + r; o.vx = 0 } }
    return {
      faar, join: p => ny(p, 0),
      update(dt) {
        for (const p of g.players) { const x0 = p.x; g.gaa(p, dt, 350); p.x = g.clamp(p.x, 40, FX - 40); p.y = g.clamp(p.y, 110, H - 40); hegn(p, x0, 36) } g.skil(34)
        for (const f of faar) { f.a += g.rand(-2, 2) * dt; let ax = Math.cos(f.a) * 22, ay = Math.sin(f.a) * 22; for (const p of g.players) { const dx = f.x - p.x, dy = f.y - p.y, d = Math.hypot(dx, dy) || 1; if (d < 190 && !f.inde) { ax += dx / d * (190 - d) * 2.1; ay += dy / d * (190 - d) * 2.1; if (d < 110 && Math.random() < dt * .5) g.sfx.tone(420, .22, { type: 'sawtooth', to: 360, v: .05 }) } }
          for (const q of faar) if (q !== f) { const dx = f.x - q.x, dy = f.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 58) { ax += dx / d * (58 - d) * 5; ay += dy / d * (58 - d) * 5 } else if (d < 170 && !f.inde && !q.inde) { ax -= dx / d * 9; ay -= dy / d * 9 } } if (f.x < 80) ax += 240; if (f.y < 150) ay += 240; if (f.y > H - 60) ay -= 240; if (!f.inde && f.x > FX - 230 && f.y > A - 60 && f.y < B + 60) { ax += 60; ay += (390 - f.y) * .6 }
          if (f.inde) { ax += (1125 - f.x) * .5; ay += (390 - f.y) * .3 } const l = Math.hypot(ax, ay) || 1, m = Math.min(l, 235), q = Math.min(1, dt * 5), x0 = f.x; f.vx += (ax / l * m - f.vx) * q; f.vy += (ay / l * m - f.vy) * q; f.x = g.clamp(f.x + f.vx * dt, 40, W - 45); f.y = g.clamp(f.y + f.vy * dt, 120, H - 40); if (!f.inde) hegn(f, x0, 30); else f.x = Math.max(f.x, FX + 40); if (!f.inde && f.x > FX + 26) { f.inde = 1; g.sfx.ding(); g.burst(f.x, f.y, '#fff', 14); g.float('❤️', f.x, f.y - 40, '#fff', 50) } }
        const n = faar.filter(f => f.inde).length; g.progress = n / antal; g.stars = Math.floor(g.progress * 3 + .01); if (n >= antal) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('faar', x => { x.fillStyle = '#8ccf62'; x.fillRect(0, 0, W, H); x.fillStyle = '#80c456'; for (let i = 0; i < 80; i++) x.fillRect((i * 181) % W, (i * 97) % H, 8, 18); x.fillStyle = '#d9c38a'; x.fillRect(FX, 90, W - FX, H); x.fillStyle = '#8a5a34'; for (const [a, b] of [[90, A], [B, H]]) { x.fillRect(FX - 6, a, 12, b - a); for (let y = a; y <= b; y += 45) x.fillRect(FX - 13, y - 7, 26, 14) } x.font = '72px sans-serif'; x.textAlign = 'center'; for (const [e, a, b] of [['🌳', 90, 120], ['🌻', 460, 140], ['🌳', 860, 690], ['🌼', 250, 660], ['🌾', 1230, 150], ['🌾', 1190, 690]]) x.fillText(e, a, b) })
        const k = Math.sin(g.t * 5) * 10; g.text('➜', FX - 70 + k, 390, 80, '#ffffffb0'); for (const o of [...faar, ...g.players].sort((a, b) => a.y - b.y)) if (o.inp) { g.skygge(o.x, o.y + 36, 34); g.token(o, o.x, o.y, 37, Math.sin((o.x + o.y) / 18) * .12) } else { const m = Math.hypot(o.vx, o.vy); g.skygge(o.x, o.y + 26, 28); g.emoji(o.e, o.x, o.y - Math.abs(Math.sin(g.t * 9 + o.f)) * m * .05, 62, 0, o.vx > 0 ? -1 : 1) }
      },
    }
  },
}
