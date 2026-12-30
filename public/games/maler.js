// Malerkrig: kør rundt og mal gulvet i din farve.
const C = 20
export default {
  navn: 'Malerkrig', ikon: '🎨', farve: '#8e5be8', mod: true, tid: 60, pad: { t: 'pind' },
  bot(p, dt, g) { p.bt = (p.bt || 0) - dt; if (p.bt <= 0) { p.bt = g.rand(.5, 1.4); const a = g.rand(g.TAU); p.inp.x = Math.cos(a) * .85; p.inp.y = Math.sin(a) * .85 } },
  create(g) {
    const { W, H, ctx } = g, nx = W / C, ny = H / C, felt = new Array(nx * ny).fill(null), cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d')
    x.fillStyle = '#f4efe6'; x.fillRect(0, 0, W, H); x.strokeStyle = '#e3dccf'; x.lineWidth = 3; for (let i = 0; i < W; i += 80) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, H); x.stroke() } for (let i = 0; i < H; i += 80) { x.beginPath(); x.moveTo(0, i); x.lineTo(W, i); x.stroke() }
    let ting = [], nt = 6
    const ny_ = (p, i) => { const a = i / g.players.length * g.TAU; p.x = W / 2 + Math.cos(a) * 420; p.y = H / 2 + Math.sin(a) * 230; p.vx = p.vy = 0; p.stor = 0; p.fart = 0; p.f = 0 }; g.players.forEach(ny_); g.music.start(132, .05)
    const mal = p => { const r = p.stor > 0 ? 82 : 44; x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, r, 0, 7); x.fill()
      for (let j = Math.max(0, (p.y - r) / C | 0); j <= Math.min(ny - 1, (p.y + r) / C | 0); j++) for (let i = Math.max(0, (p.x - r) / C | 0); i <= Math.min(nx - 1, (p.x + r) / C | 0); i++) { const dx = i * C + C / 2 - p.x, dy = j * C + C / 2 - p.y; if (dx * dx + dy * dy < r * r) { const k = j * nx + i, o = felt[k]; if (o !== p) { if (o) o.f--; felt[k] = p; p.f++ } } } }
    return {
      join: p => ny_(p, 0),
      update(dt) {
        nt -= dt; if (nt <= 0 && ting.length < 3) { nt = g.rand(4, 7); ting.push({ e: g.pick(['🌟', '⚡']), x: g.rand(100, W - 100), y: g.rand(130, H - 80) }) }
        for (const p of g.players) { p.stor -= dt; p.fart -= dt; const s = p.fart > 0 ? 540 : 330, k = Math.min(1, dt * 9); p.vx += (p.inp.x * s - p.vx) * k; p.vy += (p.inp.y * s - p.vy) * k; p.x += p.vx * dt; p.y += p.vy * dt
          for (const q of g.players) if (q !== p) { const dx = p.x - q.x, dy = p.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < 68) { p.x += dx / d * (68 - d) / 2; p.y += dy / d * (68 - d) / 2; p.vx += dx / d * 260; p.vy += dy / d * 260; g.sfx.skub() } }
          p.x = g.clamp(p.x, 36, W - 36); p.y = g.clamp(p.y, 36, H - 36); mal(p)
          for (const t of ting) if (Math.hypot(t.x - p.x, t.y - p.y) < 75) { t.v = 1; if (t.e === '🌟') p.stor = 6; else p.fart = 6; g.sfx.ding(); g.burst(t.x, t.y, '#ffe14d', 22); g.buzz(p, 80) } }
        ting = ting.filter(t => !t.v); for (const p of g.players) p.score = Math.round(p.f / felt.length * 100)
      },
      draw() {
        ctx.drawImage(cv, 0, 0); for (const t of ting) { const k = 1 + Math.sin(g.t * 6) * .1; g.circle(t.x, t.y, 48 * k, '#fff', '#ffe14d', 7); g.emoji(t.e, t.x, t.y, 56 * k) }
        for (const p of g.players) { const r = p.stor > 0 ? 56 : 40; g.circle(p.x + 4, p.y + 7, r, '#0003'); g.token(p, p.x, p.y, r, g.clamp(p.vx / 1500, -.25, .25)); if (p.fart > 0) g.emoji('⚡', p.x, p.y - 58, 38) }
      },
    }
  },
}
