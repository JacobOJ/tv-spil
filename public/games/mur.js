// Murbrækker: alle har et bat forneden og holder boldene i luften sammen.
export default {
  navn: 'Murbrækker', ikon: '🏓', farve: '#1098ad', tid: 120, pad: { t: 'traek' },
  bot(p, dt, g, game) { const n = g.players.indexOf(p), b = game.b.filter(b => b.vy > 0).sort((a, c) => c.y - a.y)[n % Math.max(1, game.b.length)] || game.b[0]; if (b) p.inp.v = g.clamp((b.x + ((n * 37) % 60 - 30) - 90) / 1100, 0, 1) },
  create(g) {
    const { W, H, ctx } = g, F = ['#fa5252', '#ff922b', '#fcc419', '#51cf66', '#339af0', '#cc5de8'], sten = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 12; i++) sten.push({ x: 100 + i * 98, y: 120 + j * 48, c: F[j], e: Math.random() < .12 ? g.pick(['🎁', '⭐']) : null }); const alle = sten.length; let b = [], vaek = 0; const bw = () => Math.max(95, 190 - g.players.length * 16)
    const ny = (p, i) => { p.inp.v = (i + 1) / (g.players.length + 1); p.x = 90 + p.inp.v * 1100 }, bold = () => b.push({ x: g.rand(300, W - 300), y: 420, vx: g.rand(-150, 150), vy: 280, vent: 1 }); g.players.forEach(ny); bold(); if (g.players.length > 1) bold(); g.music.start(132, .045)
    return {
      get b() { return b }, join: p => ny(p, 0),
      update(dt) {
        for (const p of g.players) p.x += (90 + p.inp.v * 1100 - p.x) * Math.min(1, dt * 14); const fart = 400 + g.t * 1.2
        for (const q of b) { if (q.vent > 0) { q.vent -= dt; continue } const l = Math.hypot(q.vx, q.vy) || 1; q.vx *= fart / l; q.vy *= fart / l; if (Math.abs(q.vy) < 130) q.vy = 130 * (Math.sign(q.vy) || 1); q.x += q.vx * dt; q.y += q.vy * dt; if (q.x < 24) { q.x = 24; q.vx = Math.abs(q.vx) } if (q.x > W - 24) { q.x = W - 24; q.vx = -Math.abs(q.vx) } if (q.y < 92) { q.y = 92; q.vy = Math.abs(q.vy) }
          if (q.vy > 0 && q.y > 622 && q.y < 668) for (const p of g.players) if (Math.abs(q.x - p.x) < bw() / 2 + 20) { q.vy = -Math.abs(q.vy); q.vx = (q.x - p.x) / (bw() / 2) * 300; g.sfx.blip(500); p.hop = 1; g.buzz(p, 25); break }
          for (const s of sten) if (!s.v && Math.abs(q.x - s.x) < 65 && Math.abs(q.y - s.y) < 40) { s.v = 1; vaek++; if (Math.abs(q.x - s.x) / 65 > Math.abs(q.y - s.y) / 40) q.vx = Math.abs(q.vx) * Math.sign(q.x - s.x || 1); else q.vy = Math.abs(q.vy) * Math.sign(q.y - s.y || 1); g.sfx.pop(); g.burst(s.x, s.y, s.c, 9); if (s.e && b.length < 5) { bold(); const n = b[b.length - 1]; n.x = s.x; n.y = s.y; n.vent = 0; g.float('🏐', s.x, s.y, '#fff', 60); g.sfx.ding() } break }
          if (q.y > H + 30) { q.v = 1; g.sfx.oev() } } b = b.filter(q => !q.v); if (b.length < Math.min(2, g.players.length)) bold(); for (const p of g.players) p.hop = Math.max(0, (p.hop || 0) - dt * 6)
        g.progress = vaek / alle; g.stars = Math.floor(g.progress * 3 + .01); if (vaek >= alle) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('mur', x => { g.grad(x, '#1a2a6c', '#2a5298', '#4a7fd0'); x.fillStyle = '#ffffff14'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 219) % W, (i * 127) % H, 3 + i % 9, 0, 7); x.fill() } })
        for (const s of sten) if (!s.v) { g.rrect(s.x - 46, s.y - 21, 92, 42, 10, s.c, '#ffffff60', 3); if (s.e) g.emoji(s.e, s.x, s.y, 34) }
        for (const p of g.players) { const y = 650 + Math.sin((p.hop || 0) * 3) * 8, w = bw(); g.rrect(p.x - w / 2, y, w, 26, 13, p.c, '#fff', 4); g.token(p, p.x, y + 36, 24) }
        for (const q of b) { g.circle(q.x, q.y, 20, '#fff', '#ffd43b', 5); if (q.vent > 0) g.circle(q.x, q.y, 20 + q.vent * 40, null, '#ffffff80', 4) }
      },
    }
  },
}
