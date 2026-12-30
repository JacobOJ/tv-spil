// Racerbiler: tre omgange på banen, set oppefra. Styr med fingeren.
const P = [[200, 560], [150, 330], [260, 150], [480, 130], [600, 260], [740, 330], [860, 210], [1010, 120], [1150, 230], [1130, 420], [960, 480], [880, 590], [660, 620], [420, 590]], B = 62, OMG = 3
const bane = []; P.forEach((_, i) => { const [a, b, c, d] = [-1, 0, 1, 2].map(k => P[(i + k + P.length) % P.length]); for (let t = 0; t < 1; t += .05) bane.push([0, 1].map(q => .5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t))) }); const N = bane.length
export default {
  navn: 'Racerbiler', ikon: '🏎️', farve: '#c92a2a', mod: true, hud: false, pad: { t: 'pind' },
  bot(p, dt, g) { const m = bane[(p.i + 9) % N], dx = m[0] - p.x, dy = m[1] - p.y, d = Math.hypot(dx, dy) || 1; p.inp.x = dx / d * .78; p.inp.y = dy / d * .78 },
  create(g) {
    const { W, H, ctx } = g; let start = 0, ind = 0, slut = 0; const TURBO = [36, 150, 226].map(i => i % N)
    const ny = (p, i) => { const k = N - 4 - (i >> 1) * 5, [x, y] = bane[k], [a, b] = bane[(k + 1) % N], l = Math.hypot(a - x, b - y) || 1, s = i % 2 ? 24 : -24; p.i = k; p.d = k - N; p.x = x - (b - y) / l * s; p.y = y + (a - x) / l * s; p.r = Math.atan2(b - y, a - x); p.v = 0; p.vx = p.vy = 0; p.inde = 0; p.turbo = 0 }; g.players.forEach(ny)
    return {
      join: p => ny(p, 0),
      update(dt) {
        const f = Math.floor(start); start += dt; if (start < 3.1 && Math.floor(start) !== f) g.sfx.tone(start >= 3 ? 1040 : 520, start >= 3 ? .5 : .2); if (start < 3) return
        for (const p of g.players) { let bi = p.i, bd = 1e9; for (let k = -12; k <= 14; k++) { const i = (p.i + k + N) % N, d = Math.hypot(bane[i][0] - p.x, bane[i][1] - p.y); if (d < bd) { bd = d; bi = i } } let s = bi - p.i; if (s > N / 2) s -= N; if (s < -N / 2) s += N; p.d += s; p.i = bi; const ude = bd > B + 6
          const l = Math.min(1, Math.hypot(p.inp.x, p.inp.y)); let maal = l < .2 || p.inde ? 0 : (ude ? 130 : 330) * Math.max(.6, l); p.turbo -= dt; if (p.turbo > 0 && !p.inde) maal = Math.max(maal, 560); if (!ude && TURBO.some(t => Math.abs(t - bi) < 2) && p.turbo < .1) { p.turbo = .8; g.sfx.whoosh() }
          if (l > .2) { let q = Math.atan2(p.inp.y, p.inp.x) - p.r; q = Math.atan2(Math.sin(q), Math.cos(q)); p.r += g.clamp(q, -6 * dt, 6 * dt) } p.v += (maal - p.v) * Math.min(1, dt * (maal > p.v ? 2.6 : 4)); p.x = g.clamp(p.x + Math.cos(p.r) * p.v * dt, 30, W - 30); p.y = g.clamp(p.y + Math.sin(p.r) * p.v * dt, 30, H - 30)
          // Er man kørt helt væk, sættes man tilbage på vejen
          if (bd > 190) { p.x = bane[p.i][0]; p.y = bane[p.i][1]; p.v = 0; g.sfx.oev() }
          if (!p.inde && p.d >= OMG * N) { p.inde = ++ind; p.score = 100 - ind; g.sfx.ding(); g.burst(p.x, p.y, g.KONF, 40, 500); g.buzz(p, 300) } }
        g.skil(23); if (ind) slut += dt; if (g.players.length && (g.players.every(p => p.inde) ? (slut += dt * 3) > 6 : slut > 25)) { g.players.filter(p => !p.inde).sort((a, b) => b.d - a.d).forEach(p => { p.score = 100 - ++ind }); g.finish() }
      },
      draw() {
        g.bg('racer', x => { x.fillStyle = '#69b84f'; x.fillRect(0, 0, W, H); x.fillStyle = '#60ad47'; for (let i = 0; i < 60; i++) { x.beginPath(); x.arc((i * 271) % W, (i * 163) % H, 14 + i % 20, 0, 7); x.fill() } const sti = () => { x.beginPath(); bane.forEach((b, i) => i ? x.lineTo(...b) : x.moveTo(...b)); x.closePath() }; x.lineJoin = 'round'; sti(); x.strokeStyle = '#fff'; x.lineWidth = B * 2 + 20; x.stroke(); x.setLineDash([26, 26]); x.strokeStyle = '#e03131'; x.stroke(); x.setLineDash([]); x.strokeStyle = '#555b66'; x.lineWidth = B * 2; x.stroke(); x.setLineDash([22, 30]); x.strokeStyle = '#ffffff70'; x.lineWidth = 5; x.stroke(); x.setLineDash([])
          for (const t of TURBO) { const [a, b] = bane[t], [c, d] = bane[(t + 1) % N]; x.save(); x.translate(a, b); x.rotate(Math.atan2(d - b, c - a)); x.fillStyle = '#ffd43b'; for (const o of [-22, 4]) { x.beginPath(); x.moveTo(o, -42); x.lineTo(o + 26, 0); x.lineTo(o, 42); x.lineTo(o + 14, 42); x.lineTo(o + 40, 0); x.lineTo(o + 14, -42); x.fill() } x.restore() }
          const [a, b] = bane[0], [c, d] = bane[1]; x.save(); x.translate(a, b); x.rotate(Math.atan2(d - b, c - a)); for (let j = 0; j < 8; j++) for (let k = 0; k < 2; k++) { x.fillStyle = (j + k) % 2 ? '#fff' : '#222'; x.fillRect(k * 15, -B + j * B / 4, 15, B / 4) } x.restore(); x.font = '80px sans-serif'; x.textAlign = 'center'; for (const [e, i, j] of [['🌳', 370, 330], ['🌲', 470, 420], ['🌳', 1000, 320], ['🌲', 760, 480], ['🌳', 60, 110], ['🌲', 1220, 600], ['🌳', 700, 130]]) x.fillText(e, i, j) })
        for (const p of g.players) { const c = Math.cos(p.r), s = Math.sin(p.r); if (p.turbo > 0) g.emoji('🔥', p.x - c * 46, p.y - s * 46, 36); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = '#222'; for (const [a, b] of [[-24, -25], [12, -25], [-24, 15], [12, 15]]) ctx.fillRect(a, b, 15, 10); g.rrect(-36, -19, 72, 38, 14, p.c, '#fff', 3); ctx.restore(); g.emoji(p.e, p.x, p.y, 36) }
        g.players.forEach((p, i) => { const x = 50 + i * 120; if (p.inde) return g.token(p, x, 38, 24), g.emoji(['🥇', '🥈', '🥉'][p.inde - 1] || '🏁', x + 46, 38, 36); g.token(p, x, 38, 24); g.text(Math.min(OMG, Math.max(1, Math.floor(p.d / N) + 1)) + '/' + OMG, x + 56, 40, 28, '#fff', 'center', '#0007') })
        if (start < 3) g.text(3 - Math.floor(start), W / 2, H / 2, 240 - (start % 1) * 90, '#fff', 'center', '#0007'); else if (start < 3.8) g.emoji('🏁', W / 2, H / 2, 220)
      },
    }
  },
}
