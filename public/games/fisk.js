// Fisketur: sejl båden, slip krogen, og fyld den fælles spand.
const F = [['🐟', 1, 62, 90], ['🐠', 1, 58, 120], ['🐡', 2, 62, 70], ['🦑', 3, 74, 60], ['👞', 0, 52, 40]]
export default {
  navn: 'Fisketur', ikon: '🎣', farve: '#1971c2', tid: 90, pad: { t: 'pind', b: '🎣' },
  bot(p, dt, g, game, tryk) { if (p.krog) return; p.bt = (p.bt || 1) - dt; const f = game.fisk.filter(f => f.v).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x))[0]; if (f) { const x = f.x + f.s * (f.y - 190) / 330; p.inp.x = g.clamp((x - p.x) / 60, -1, 1); if (Math.abs(x - p.x) < 30 && p.bt <= 0) { p.bt = 1; tryk(p) } } },
  create(g) {
    const { W, H, ctx } = g; let fisk = [], nt = 0, point = 0; const maal = () => 14 + 12 * g.players.length, ny = (p, i) => { p.x = W * (i + 1) / (g.players.length + 1); p.y = 0; p.vx = p.vy = 0; p.krog = null }; g.players.forEach(ny); g.music.start(96, .05)
    const fang = p => { const k = p.krog, f = k.f; p.krog = null; if (!f) return; point += f.v; if (f.v) { g.sfx.ding(); g.float('+' + f.v, p.x, 100, '#ffe14d', 60); g.burst(p.x, 150, ['#fff', '#9be7ff'], 14) } else { g.sfx.oev(); g.float('😂', p.x, 100, '#fff', 70) } g.buzz(p, 60) }
    return {
      get fisk() { return fisk }, join: p => ny(p, 0),
      tryk(p) { if (!p.krog) { p.krog = { y: 195, ned: 1, f: null }; g.sfx.tone(500, .3, { to: 200, v: .15 }) } else if (p.krog.ned) p.krog.ned = 0 },
      update(dt) {
        nt -= dt; if (nt <= 0 && fisk.length < 9 + g.players.length * 2) { nt = .55; const [e, v, z, s] = g.pick([F[0], F[0], F[1], F[1], F[2], F[3], F[4]]), h = Math.random() < .5 ? 1 : -1; fisk.push({ e, v, z, s: h * s * g.rand(.7, 1.3), x: h > 0 ? -50 : W + 50, y: g.rand(e === '🦑' ? 500 : 300, 650), f: g.rand(6) }) }
        for (const p of g.players) { p.inp.y = 0; g.gaa(p, dt, p.krog ? 190 : 380, 5); p.x = g.clamp(p.x, 70, W - 70); const k = p.krog; if (k) { k.y += (k.ned ? 400 : -430) * dt; if (k.y > 672) k.ned = 0; if (!k.f && k.y > 240) for (const f of fisk) if (!f.t && Math.hypot(f.x - p.x, f.y - k.y) < f.z * .62) { f.t = 1; k.f = f; k.ned = 0; g.sfx.blip(900); break } if (k.f) { k.f.x = p.x; k.f.y = k.y + 18 } if (k.y < 190) { if (k.f) fisk.splice(fisk.indexOf(k.f), 1); fang(p) } } }
        for (const f of fisk) if (!f.t) f.x += f.s * dt; fisk = fisk.filter(f => f.t ? g.players.some(p => p.krog && p.krog.f === f) : f.x > -70 && f.x < W + 70); g.progress = point / maal(); g.stars = Math.floor(g.progress * 3 + .01); if (point >= maal()) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('fisk', x => { x.fillStyle = '#ffd8a8'; x.fillRect(0, 0, W, 200); x.fillStyle = '#fff3bf'; x.beginPath(); x.arc(1060, 120, 50, 0, 7); x.fill(); const q = x.createLinearGradient(0, 180, 0, H); q.addColorStop(0, '#3bc9db'); q.addColorStop(1, '#0b4f8a'); x.fillStyle = q; x.fillRect(0, 185, W, H); x.fillStyle = '#e8cf95'; x.beginPath(); x.ellipse(W / 2, H + 40, 900, 80, 0, 0, 7); x.fill(); x.font = '60px sans-serif'; for (const [e, a, b] of [['🌿', 120, 705], ['🐚', 420, 712], ['🌿', 700, 708], ['🌿', 1130, 706], ['⚓', 930, 712]]) x.fillText(e, a, b) })
        ctx.fillStyle = '#ffffff60'; for (let i = 0; i < 9; i++) ctx.fillRect((i * 160 + g.t * 20) % 1440 - 100, 188 + Math.sin(g.t * 2 + i) * 4, 80, 6)
        for (const f of fisk) g.emoji(f.e, f.x, f.y + Math.sin(g.t * 3 + f.f) * 6, f.z, f.t ? 1.2 : 0, f.s > 0 ? -1 : 1)
        for (const p of g.players) { const y = 166 + Math.sin(g.t * 2 + p.x / 90) * 6; if (p.krog) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x + 50, y - 60); ctx.lineTo(p.x, p.krog.y); ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = '#dee2e6'; ctx.beginPath(); ctx.arc(p.x, p.krog.y + 8, 10, 0, Math.PI); ctx.stroke() } g.token(p, p.x, y - 22, 34); ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(p.x + 22, y); ctx.lineTo(p.x + 52, y - 62); ctx.stroke(); ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(p.x - 78, y); ctx.lineTo(p.x + 78, y); ctx.lineTo(p.x + 50, y + 40); ctx.lineTo(p.x - 50, y + 40); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.stroke() }
      },
    }
  },
}
