// Slangerne: spis æbler, og bliv lang. Rammer man en krop, bliver man bare kortere.
export default {
  navn: 'Slangerne', ikon: '🐍', farve: '#5c940d', mod: true, tid: 75, pad: { t: 'pind' },
  bot(p, dt, g, game) { p.bt = (p.bt || 0) - dt; if (p.bt > 0) return; p.bt = g.rand(.5, 1.3); const m = [...game.mad].sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (m) { const d = Math.hypot(m.x - p.x, m.y - p.y) || 1; p.inp.x = (m.x - p.x) / d; p.inp.y = (m.y - p.y) / d } },
  create(g) {
    const { W, H, ctx } = g; let mad = []; const R = 23, A = 26
    const ny = (p, i) => { const a = i / g.players.length * g.TAU; p.x = W / 2 + Math.cos(a) * 380; p.y = H / 2 + 20 + Math.sin(a) * 210; p.r = a + Math.PI / 2; p.spor = []; p.len = 5; p.score = 5; p.fri = 2; p.gab = 0 }; g.players.forEach(ny); g.music.start(116, .05)
    const plant = () => { mad.push({ x: g.rand(70, W - 70), y: g.rand(110, H - 60), e: Math.random() < .12 ? '🍓' : '🍎', t: 0 }) }; const led = (p, k) => p.spor[Math.min(p.spor.length - 1, k * 6)]
    return {
      get mad() { return mad }, join: p => ny(p, 0),
      update(dt) {
        while (mad.length < 5 + g.players.length * 2) plant(); for (const m of mad) m.t += dt
        for (const p of g.players) { p.fri = Math.max(0, p.fri - dt); p.gab = Math.max(0, p.gab - dt)
          if (Math.hypot(p.inp.x, p.inp.y) > .25) { let d = Math.atan2(p.inp.y, p.inp.x) - p.r; d = Math.atan2(Math.sin(d), Math.cos(d)); p.r += g.clamp(d, -5.5 * dt, 5.5 * dt) }
          const s = 235; p.x += Math.cos(p.r) * s * dt; p.y += Math.sin(p.r) * s * dt; p.x = (p.x + W) % W; p.y = (p.y + H) % H
          const l = p.spor[0]; if (!l || Math.hypot(l[0] - p.x, l[1] - p.y) >= A / 6) p.spor.unshift([p.x, p.y]); p.spor.length = Math.min(p.spor.length, p.len * 6 + 6)
          for (const m of mad) if (!m.v && Math.hypot(m.x - p.x, m.y - p.y) < 56) { m.v = 1; const n = m.e === '🍓' ? 3 : 1; p.len = Math.min(60, p.len + n); p.gab = .25; g.sfx.pop(); g.burst(m.x, m.y, '#ff5a5f', 9); g.float('+' + n, m.x, m.y, '#fff', 38); g.buzz(p, 30) }
          if (!p.fri) for (const q of g.players) if (q !== p) { let ramt = 0; for (let k = 1; k <= q.len; k++) { const b = led(q, k); if (b && Math.hypot(b[0] - p.x, b[1] - p.y) < R * 1.65) { ramt = 1; break } } if (ramt) { const tab = Math.min(p.len - 3, Math.ceil(p.len * .3)); for (let k = 0; k < tab; k += 2) { const b = led(p, p.len - k); if (b && mad.length < 40) mad.push({ x: g.clamp(b[0], 40, W - 40), y: g.clamp(b[1], 60, H - 40), e: '🍎', t: 1 }) } p.len = Math.max(3, p.len - tab); p.fri = 2.5; p.r += Math.PI; g.sfx.oev(); g.buzz(p, 200); g.float('💫', p.x, p.y, '#fff', 80); break } }
          p.score = p.len }
        mad = mad.filter(m => !m.v)
      },
      draw() {
        g.bg('slange', x => { for (let j = 0; j < 9; j++) for (let i = 0; i < 16; i++) { x.fillStyle = (i + j) % 2 ? '#a8d95a' : '#9fd14f'; x.fillRect(i * 80, j * 80, 80, 80) } x.fillStyle = '#ffffff80'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc((i * 283) % W, (i * 167) % H, 5, 0, 7); x.fill() } })
        for (const m of mad) g.emoji(m.e, m.x, m.y + Math.sin(g.t * 3 + m.x) * 3, 52 * Math.min(1, m.t * 5) + 1)
        for (const p of g.players) { ctx.globalAlpha = p.fri && Math.sin(g.t * 22) > .3 ? .45 : 1; for (let k = p.len; k > 0; k--) { const b = led(p, k); if (!b) continue; const r = k > p.len - 3 ? R * (.55 + (p.len - k) * .15) : R; g.circle(b[0], b[1], r + 3, '#0002'); g.circle(b[0], b[1], r, p.c); if (k % 2) g.circle(b[0], b[1], r * .45, '#ffffff55') } g.token(p, p.x, p.y, 34 + p.gab * 40); ctx.globalAlpha = 1 }
      },
    }
  },
}
