// Dyreræs: tryk hurtigt, så løber dit dyr.
const L = 2900
export default {
  navn: 'Dyreræs', ikon: '🏁', farve: '#e8505b', mod: true, hud: false, pad: { t: 'tryk', i: '🐾' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 0) - dt; if (p.bt <= 0) { p.bt = g.rand(.2, .36); tryk(p) } },
  create(g) {
    const { W, H, ctx } = g; let ind = 0, cam = 0, slut = 0, start = 0
    const ny = p => { p.x = 0; p.vx = 0; p.hop = 0; p.inde = 0 }; g.players.forEach(ny)
    const top = 190, bund = H - 20, paa = x => 150 + x - cam
    return {
      join(p) { ny(p); p.x = Math.min(...g.players.filter(q => q !== p && !q.inde).map(q => q.x), L * .6) },
      tryk(p) { if (start < 3 || p.inde) return; p.vx += 42; p.hop = 1; g.sfx.blip(300 + g.players.indexOf(p) * 60) },
      update(dt) {
        const f = Math.floor(start); start += dt; if (start < 3.1 && Math.floor(start) !== f) g.sfx.tone(start >= 3 ? 1040 : 520, start >= 3 ? .5 : .2)
        for (const p of g.players) {
          p.vx *= Math.exp(-1.6 * dt); p.x += p.vx * dt; p.hop = Math.max(0, p.hop - dt * 5)
          if (!p.inde && p.x >= L) { p.inde = ++ind; p.score = 100 - ind; g.burst(paa(L), 300, g.KONF, 40, 500); g.sfx.ding(); g.buzz(p, 200) }
          if (p.inde) p.x = Math.min(p.x, L + 170)
        }
        const f1 = Math.max(0, ...g.players.map(p => p.x)); cam += (Math.max(0, Math.min(f1 - 620, L - 830)) - cam) * Math.min(1, dt * 4)
        if (ind) slut += dt
        // Alle når i mål: de sidste får god tid
        if (g.players.length && (g.players.every(p => p.inde) ? slut > 1.5 && (slut += dt * 2) > 3 : slut > 20)) { g.players.filter(p => !p.inde).sort((a, b) => b.x - a.x).forEach(p => { p.score = 100 - ++ind }); g.finish() }
      },
      draw() {
        g.bg('raes', x => { g.grad(x, '#7fd4ff', '#d6f4ff'); x.fillStyle = '#fff6b0'; x.beginPath(); x.arc(1120, 90, 55, 0, 7); x.fill(); x.fillStyle = '#58bf5b'; x.fillRect(0, 150, W, H) })
        for (let i = 0; i < 9; i++) { const x = ((i * 190 - cam * .5) % 1710 + 1710) % 1710 - 150; g.emoji(i % 3 ? '🌳' : '🌲', x, 120, 120) }
        const n = g.players.length, h = Math.min(130, (bund - top) / n), y0 = top + (bund - top - h * n) / 2
        g.players.forEach((p, i) => { ctx.fillStyle = i % 2 ? '#c98f55' : '#d9a066'; ctx.fillRect(0, y0 + i * h, W, h - 4) })
        ctx.fillStyle = '#ffffff50'; for (let x = 150 - cam % 200; x < W; x += 200) for (let i = 0; i < n; i++) ctx.fillRect(x, y0 + i * h + h / 2, 60, 5)
        const m = paa(L); if (m < W + 60) for (let y = y0, r = 0; y < y0 + n * h - 6; y += 16, r++) for (let k = 0; k < 3; k++) { ctx.fillStyle = (r + k) % 2 ? '#fff' : '#222'; ctx.fillRect(m + 40 + k * 16, y, 16, 16) }
        g.players.forEach((p, i) => { const r = Math.min(46, h * .42), y = y0 + i * h + h / 2; let x = paa(p.x); const bag = x < 50; x = Math.max(50, x)
          ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(x, y + r * .95, r, r * .25, 0, 0, 7); ctx.fill()
          if (p.vx > 150 && !bag) g.emoji('💨', x - r * 1.7, y + 8, r)
          g.token(p, x, y - Math.sin(p.hop * Math.PI) * r * .5, r, Math.sin(p.x / 28) * .18); if (p.inde) g.emoji(['🥇', '🥈', '🥉'][p.inde - 1] || '🎉', x + r + 24, y, r) })
        // Lille kort øverst: hvor langt er vi
        g.rrect(240, 34, 800, 16, 8, '#0004'); g.emoji('🏁', 1064, 40, 40); g.players.forEach(p => g.token(p, 240 + 800 * Math.min(1, p.x / L), 42, 19))
        if (start < 3) { g.text(3 - Math.floor(start), W / 2, H / 2, 240 - (start % 1) * 90, '#fff', 'center', '#0007') } else if (start < 3.8) g.emoji('🏃', W / 2, H / 2, 220)
      },
    }
  },
}
