// Ryd op: løb hen til legetøjet, og bær det til kassen med samme farve.
const T = [['#e03131', ['🚗', '🍎', '🎈', '🚒']], ['#1c7ed6', ['🐳', '🚙', '💎', '👖']], ['#f59f00', ['🐥', '🍌', '⭐', '🌻']], ['#2f9e44', ['🐸', '🐢', '🌵', '🍏']]]
export default {
  navn: 'Ryd op!', ikon: '📦', farve: '#e67700', tid: 100, pad: { t: 'pind' },
  bot(p, dt, g, game) { let m; if (p.baer) m = game.kas[p.baer.k]; else m = game.ting.filter(t => !t.p).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[g.players.indexOf(p) % 2] || game.ting.find(t => !t.p); if (!m) { p.inp.x = p.inp.y = 0; return } const dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy) || 1; p.inp.x = dx / d * .8; p.inp.y = dy / d * .8 },
  create(g) {
    const { W, H, ctx } = g, kas = [[110, 170], [W - 110, 170], [110, H - 90], [W - 110, H - 90]].map(([x, y]) => ({ x, y, hop: 0 })); let ting = [], ryddet = 0, bane = 0; const maal = () => 12 + 8 * g.players.length, m0 = maal()
    const ny = (p, i) => { p.x = W / 2 + (i - g.players.length / 2) * 80; p.y = H / 2 + 40; p.vx = p.vy = 0; p.baer = null }; g.players.forEach(ny); g.music.start(130, .05); const smid = () => { const k = g.rand(4) | 0; ting.push({ k, e: g.pick(T[k][1]), x: g.rand(270, W - 270), y: g.rand(150, H - 90), t: 0, r: g.rand(-.4, .4) }) }; for (let i = 0; i < 9; i++) smid()
    return {
      get ting() { return ting }, kas, join: p => ny(p, 0), leave(p) { if (p.baer) { p.baer.p = null; p.baer = null } },
      update(dt) {
        for (const p of g.players) g.gaa(p, dt, p.baer ? 330 : 390); g.skil(37); for (const k of kas) k.hop = Math.max(0, k.hop - dt * 4); for (const t of ting) t.t += dt
        for (const p of g.players) { p.x = g.clamp(p.x, 45, W - 45); p.y = g.clamp(p.y, 110, H - 45); if (!p.baer) { const t = ting.find(t => !t.p && t.t > .3 && Math.hypot(t.x - p.x, t.y - p.y) < 62); if (t) { t.p = p; p.baer = t; g.sfx.blip(600); g.buzz(p, 40) } } else { const t = p.baer; t.x = p.x; t.y = p.y - 62; const i = kas.findIndex(k => Math.hypot(k.x - p.x, k.y - p.y) < 112); if (i === t.k) { ting.splice(ting.indexOf(t), 1); p.baer = null; ryddet++; kas[i].hop = 1; g.sfx.ding(); g.burst(kas[i].x, kas[i].y - 30, T[i][0], 18); g.float('👍', kas[i].x, kas[i].y - 80, '#fff', 60); g.buzz(p, 60); if (ryddet + ting.length < m0 + 4) smid() } else if (i >= 0 && !(p.nej > g.t)) { p.nej = g.t + 1; g.float('❌', kas[i].x, kas[i].y - 70, '#fff', 60); g.sfx.oev() } } }
        g.progress = ryddet / m0; g.stars = Math.floor(g.progress * 3 + .01); if (ryddet >= m0) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('ryd', x => { x.fillStyle = '#e8c08e'; x.fillRect(0, 0, W, H); for (let j = 0; j < 9; j++) { x.fillStyle = j % 2 ? '#e2b77f' : '#ebc797'; x.fillRect(0, j * 80, W, 78) } x.fillStyle = '#b8c0ff'; x.beginPath(); x.ellipse(W / 2, H / 2 + 40, 330, 215, 0, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 8; x.setLineDash([24, 18]); x.beginPath(); x.ellipse(W / 2, H / 2 + 40, 300, 188, 0, 0, 7); x.stroke(); x.setLineDash([]) })
        kas.forEach((k, i) => { const s = 1 + Math.sin(k.hop * Math.PI) * .15, w = 150 * s, h = 100 * s; g.skygge(k.x, k.y + 52, 88); g.rrect(k.x - w / 2, k.y - h / 2, w, h, 16, T[i][0], '#fff', 6); g.rrect(k.x - w / 2 + 14, k.y - h / 2 + 12, w - 28, 20, 10, '#0005'); g.circle(k.x, k.y + 14, 25, '#ffffff50') })
        for (const t of ting) if (!t.p) { const z = Math.min(1, t.t * 4); g.circle(t.x, t.y, 39 * z, T[t.k][0] + '55', T[t.k][0], 4); g.emoji(t.e, t.x, t.y, 54 * z + 1, t.r) }
        for (const p of [...g.players].sort((a, b) => a.y - b.y)) { g.skygge(p.x, p.y + 38, 36); g.token(p, p.x, p.y, 38, Math.sin((p.x + p.y) / 20) * .12); if (p.baer) { g.circle(p.x, p.y - 62, 35, T[p.baer.k][0] + 'aa', '#fff', 4); g.emoji(p.baer.e, p.x, p.y - 62, 50) } }
      },
    }
  },
}
