// Vip bakken: alle holder i den samme bakke. Man skal vippe den samme vej for at få kuglen hen til stjernerne.
export default {
  navn: 'Vip bakken', ikon: '🔮', farve: '#5f3dc4', tid: 100, pad: { t: 'pind' },
  bot(p, dt, g, game) { const m = game.st[0]; if (!m) return; const b = game.k, ax = m.x - b.x - b.vx * .9, ay = m.y - b.y - b.vy * .9, d = Math.hypot(ax, ay) || 1; let hx = 0, hy = 0; for (const h of game.hul) { const dx = b.x - h.x, dy = b.y - h.y, l = Math.hypot(dx, dy); if (l < 150) { hx += dx / l * (1 - l / 150) * 1.6 - dy / l * .5; hy += dy / l * (1 - l / 150) * 1.6 + dx / l * .5 } } p.inp.x = g.clamp(ax / d * .6 + hx, -1, 1); p.inp.y = g.clamp(ay / d * .6 + hy, -1, 1) },
  create(g) {
    const { W, H, ctx } = g, L = 190, R = W - 190, T = 120, B = H - 60, k = { x: W / 2, y: H / 2 + 30, vx: 0, vy: 0, ind: 0 }; let st = [], hul = [], tx = 0, ty = 0, taget = 0, bane = 0; const MAAL = 15
    const fri = (x, y, a, r) => a.every(q => Math.hypot(q.x - x, q.y - y) > r), sted = (r, a) => { for (let i = 0; i < 200; i++) { const x = g.rand(L + 70, R - 70), y = g.rand(T + 70, B - 70); if (fri(x, y, a, r)) return { x, y } } return { x: L + 80, y: T + 80 } }
    const nyBane = () => { bane++; hul = []; for (let i = 0; i < Math.min(4, bane); i++) hul.push(sted(170, [...hul, { x: k.x, y: k.y }])) ; st = []; for (let i = 0; i < 3; i++) st.push(sted(125, [...hul, ...st, { x: k.x, y: k.y }])) }; nyBane()
    return {
      k, get st() { return st }, get hul() { return hul },
      update(dt) {
        const n = Math.max(1, g.players.length), sx = g.players.reduce((a, p) => a + p.inp.x, 0) / n, sy = g.players.reduce((a, p) => a + p.inp.y, 0) / n; tx += (sx - tx) * Math.min(1, dt * 6); ty += (sy - ty) * Math.min(1, dt * 6)
        if (k.ind > 0) { k.ind -= dt; if (k.ind <= 0) { const p = sted(160, hul); k.x = p.x; k.y = p.y; k.vx = k.vy = 0 } return }
        k.vx += tx * 640 * dt; k.vy += ty * 640 * dt; const f = Math.exp(-.9 * dt); k.vx *= f; k.vy *= f; k.x += k.vx * dt; k.y += k.vy * dt
        for (const [a, v, lo, hi] of [['x', 'vx', L + 30, R - 30], ['y', 'vy', T + 30, B - 30]]) { if (k[a] < lo) { k[a] = lo; if (k[v] < -80) g.sfx.skub(); k[v] = Math.abs(k[v]) * .5 } if (k[a] > hi) { k[a] = hi; if (k[v] > 80) g.sfx.skub(); k[v] = -Math.abs(k[v]) * .5 } }
        for (const h of hul) if (Math.hypot(h.x - k.x, h.y - k.y) < 34) { k.ind = 1.2; k.hx = h.x; k.hy = h.y; g.sfx.tone(500, .6, { to: 90 }); g.players.forEach(p => g.buzz(p, 150)); break }
        st = st.filter(s => { if (Math.hypot(s.x - k.x, s.y - k.y) > 62) return true; taget++; g.sfx.ding(); g.burst(s.x, s.y, '#ffe14d', 24); g.players.forEach(p => g.buzz(p, 50)); return false }); g.progress = taget / MAAL; g.stars = Math.floor(g.progress * 3 + .01); if (taget >= MAAL) { g.stars = 3; return g.finish() } if (!st.length) nyBane()
      },
      draw() {
        g.bg('vip', x => { g.grad(x, '#2b1a66', '#7048e8') }); ctx.save(); ctx.translate(W / 2 + tx * 16, H / 2 + 30 + ty * 12); ctx.transform(1 - Math.abs(tx) * .02, ty * .012, tx * .02, 1 - Math.abs(ty) * .03, 0, 0); ctx.translate(-W / 2, -H / 2 - 30)
        g.rrect(L - 26 - tx * 22, T - 14 - ty * 22, R - L + 52, B - T + 52, 40, '#0005'); g.rrect(L - 26, T - 26, R - L + 52, B - T + 52, 40, '#9c5a2b'); g.rrect(L, T, R - L, B - T, 20, '#f0c987')
        for (const h of hul) { g.circle(h.x, h.y, 44, '#c99a58'); g.circle(h.x, h.y + 3, 38, '#1a1030') } for (const s of st) g.emoji('⭐', s.x, s.y + Math.sin(g.t * 4 + s.x) * 4, 66)
        if (k.ind > 0) { const q = Math.max(0, (k.ind - .6) / .6); if (q) g.circle(k.hx, k.hy, 30 * q, '#339af0') } else { g.circle(k.x + 6 - tx * 6, k.y + 10 - ty * 6, 30, '#0004'); g.circle(k.x, k.y, 30, '#339af0', '#1864ab', 3); g.circle(k.x - 9, k.y - 10, 9, '#ffffffc0') } ctx.restore()
        // Hver spillers pil: her kan man se, om I trækker samme vej
        g.players.forEach((p, i) => { const l = i % 2 === 0, x = l ? 78 : W - 78, y = 190 + (i / 2 | 0) * 135, m = Math.hypot(p.inp.x, p.inp.y); g.circle(x, y, 54, '#fff2'); if (m > .2) { ctx.save(); ctx.translate(x, y); ctx.rotate(Math.atan2(p.inp.y, p.inp.x)); ctx.fillStyle = '#ffe14d'; ctx.beginPath(); ctx.moveTo(74, 0); ctx.lineTo(48, -20); ctx.lineTo(48, 20); ctx.fill(); ctx.restore() } g.token(p, x + p.inp.x * 10, y + p.inp.y * 10, 36) })
      },
    }
  },
}
