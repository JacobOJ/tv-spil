// Basketbold: tryk, når prikken er i det grønne felt.
export default {
  navn: 'Basketbold', ikon: '🏀', farve: '#e8590c', mod: true, tid: 60, pad: { t: 'tryk', i: '🏀' },
  bot(p, dt, g, game, tryk) { if (p.bold || p.vent > 0) return; const d = Math.abs(p.pos - p.zone); if (d < p.z * .8 && Math.random() < dt * 5) tryk(p) },
  create(g) {
    const { W, H, ctx } = g; const nyZ = p => { p.zone = g.rand(.3, .85); p.z = Math.max(.075, .14 - p.score * .003) }, ny = p => { p.ft = g.rand(6); p.pos = 0; p.bold = null; p.vent = .5; p.net = 0; nyZ(p) }; g.players.forEach(ny); g.music.start(120, .05)
    const sted = i => { const n = g.players.length, b = Math.min(300, W / n); return [W / 2 + (i - (n - 1) / 2) * b, b] }
    return {
      join: ny,
      tryk(p) { if (p.bold || p.vent > 0) return; const d = p.pos - p.zone; p.bold = { t: 0, d, ok: Math.abs(d) < p.z, midt: Math.abs(d) < p.z * .35 }; g.sfx.whoosh() },
      update(dt) { for (const p of g.players) { p.vent -= dt; p.net = Math.max(0, p.net - dt * 3); if (!p.bold) { p.ft += dt * (1.9 + Math.min(1.2, p.score * .05)); p.pos = .5 + Math.sin(p.ft) * .5 } else { const b = p.bold, f = b.t; b.t += dt * 1.35; if (f < 1 && b.t >= 1) { if (b.ok) { const v = b.midt ? 3 : 2; p.score += v; p.net = 1; g.sfx.ding(); const [x] = sted(g.players.indexOf(p)); g.float('+' + v, x, 200, '#ffe14d', b.midt ? 76 : 56); g.burst(x, 270, b.midt ? g.KONF : p.c, b.midt ? 24 : 12); g.buzz(p, 60) } else g.sfx.skub() } if (b.t > 1.55) { p.bold = null; p.vent = .15; nyZ(p) } } } },
      draw() {
        g.bg('basket', x => { g.grad(x, '#ff9f5a', '#ffd8a8'); x.fillStyle = '#d98b4a'; x.fillRect(0, 560, W, 200); x.fillStyle = '#cf7f3e'; for (let i = 0; i < 16; i++) x.fillRect(i * 80, 560, 3, 200) })
        g.players.forEach((p, i) => { const [x, b] = sted(i), s = Math.min(1, b / 230), hy = 270; if (i) { ctx.fillStyle = '#ffffff50'; ctx.fillRect(x - b / 2 - 2, 0, 4, H) } g.rrect(x - 78 * s, 140, 156 * s, 118, 12, '#fff', '#495057', 5); g.rrect(x - 30 * s, 190, 60 * s, 46, 4, null, p.c, 6)
          const net = () => { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 19 * s, hy); ctx.lineTo(x + k * 12 * s + Math.sin(g.t * 20) * p.net * 5, hy + 62 + p.net * 12); ctx.stroke() } }
          const B = p.bold; let bx = x, by = 520, r = 44 * s; if (B) { const t = B.t, off = B.ok ? 0 : g.clamp(B.d * 260, -90, 90) || 60; if (t < 1) { bx = x + off * t; by = 520 + (hy - 520) * t - Math.sin(t * Math.PI) * 190; r = (44 - 10 * t) * s } else { const q = t - 1; by = hy + q * 560; bx = x + (B.ok ? 0 : off * (1 + q * 1.6)); r = 34 * s } } else by += Math.abs(Math.sin(g.t * 5 + i)) * -26
          net(); g.emoji('🏀', bx, by, r * 2, B ? B.t * 6 : 0); ctx.strokeStyle = '#e03131'; ctx.lineWidth = 9; ctx.beginPath(); ctx.ellipse(x, hy, 44 * s, 11, 0, B && B.ok && B.t > 1 ? 0 : 0, Math.PI); ctx.stroke()
          g.token(p, x - b * .3, 610, Math.min(38, b * .17)); const mx = x + b * .32, my = 340, mh = 270; g.rrect(mx - 17, my, 34, mh, 17, '#0004', '#fff', 4); g.rrect(mx - 15, my + mh * (1 - p.zone - p.z), 30, mh * p.z * 2, 10, '#40c057'); g.rrect(mx - 15, my + mh * (1 - p.zone - p.z * .35), 30, mh * p.z * .7, 5, '#ffe14d'); g.circle(mx, my + 14 + (mh - 28) * (1 - p.pos), 17, '#fff', p.c, 7) })
      },
    }
  },
}
