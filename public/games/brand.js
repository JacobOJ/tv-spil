// Brandbilen: sigt med vandslangen, og sluk ilden i vinduerne sammen.
export default {
  navn: 'Brandbilen', ikon: '🚒', farve: '#d9480f', tid: 90, pad: { t: 'pind' },
  bot(p, dt, g, game) { const m = game.v.filter(v => v.ild > 0).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0]; if (!m) { p.inp.x = p.inp.y = 0; return } p.inp.x = g.clamp((m.x - p.x) / 70, -1, 1) * .8; p.inp.y = g.clamp((m.y - p.y) / 70, -1, 1) * .8 },
  create(g) {
    const { W, H, ctx } = g, v = []; let nt = 0, slukket = 0, dr = []; const maal = () => 10 + 12 * g.players.length; for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) v.push({ x: 290 + i * 140, y: 145 + j * 118, ild: 0, dyr: null, glad: 0 })
    const ny = (p, i) => { p.x = W * (i + 1) / (g.players.length + 1); p.y = 330; p.vx = p.vy = 0 }, bx = p => { const n = g.players.length; return n === 1 ? W / 2 : 170 + g.players.indexOf(p) * (W - 340) / (n - 1) }; g.players.forEach(ny); g.music.start(138, .045)
    return {
      v, join: p => ny(p, 0),
      update(dt) {
        nt -= dt; const br = v.filter(q => q.ild > 0).length; if (nt <= 0 && br < 3 + g.players.length * 2) { nt = Math.max(.5, 1.7 - g.t * .012) / Math.sqrt(Math.max(1, g.players.length)); const q = g.pick(v.filter(q => q.ild <= 0 && q.glad <= 0)); if (q) { q.ild = .5; q.dyr = Math.random() < .4 ? g.pick(['🐱', '🐶', '🐹', '🐰', '👵', '👶']) : null } }
        for (const q of v) { if (q.ild > 0) q.ild = Math.min(1, q.ild + dt * .06); q.glad = Math.max(0, q.glad - dt); q.vaad = 0 }
        for (const p of g.players) { g.gaa(p, dt, 300 * Math.hypot(p.inp.x, p.inp.y), 7); p.x = g.clamp(p.x, 200, W - 200); p.y = g.clamp(p.y, 80, 540); for (const q of v) if (q.ild > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 72) { q.ild -= dt * .75; q.vaad = 1; if (q.ild <= 0) { slukket++; q.glad = 1.4; g.sfx.ding(); g.burst(q.x, q.y, ['#fff', '#74c0fc'], 20); g.float(q.dyr ? '❤️' : '+1', q.x, q.y - 20, '#fff', 54); g.buzz(p, 60) } }
          if (Math.random() < dt * 40) { const a = g.rand(g.TAU), r = g.rand(60); dr.push({ x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r, l: .35 }) } }
        if (Math.random() < dt * 8 && v.some(q => q.vaad)) g.sfx.noise(.12, .07, 2500); for (const d of dr) { d.l -= dt; d.y += 130 * dt } dr = dr.filter(d => d.l > 0); g.progress = slukket / maal(); g.stars = Math.floor(g.progress * 3 + .01); if (slukket >= maal()) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('brand', x => { g.grad(x, '#1b2a55', '#e07a4c'); x.fillStyle = '#fff9'; for (let i = 0; i < 30; i++) x.fillRect((i * 173) % W, (i * 61) % 260, 4, 4); x.fillStyle = '#223056'; for (const [a, h] of [[0, 330], [100, 420], [1060, 380], [1170, 300]]) x.fillRect(a, H - h, 130, h); x.fillStyle = '#b5563a'; x.fillRect(195, 60, 890, 560); x.fillStyle = '#a04a31'; for (let j = 0; j < 28; j++) for (let i = 0; i < 15; i++) if ((i + j) % 2) x.fillRect(195 + i * 60, 60 + j * 20, 56, 17); x.fillStyle = '#7d3622'; x.fillRect(180, 46, 920, 22); x.fillStyle = '#4a4f5c'; x.fillRect(0, 612, W, 120); x.fillStyle = '#fff8'; for (let i = 0; i < 9; i++) x.fillRect(i * 150 + 20, 690, 80, 8) })
        for (const q of v) { g.rrect(q.x - 43, q.y - 43, 86, 86, 10, q.ild > 0 ? '#5b1d10' : '#ffe8a3', '#fff', 5); if (q.dyr && (q.ild > 0 || q.glad > 0)) g.emoji(q.dyr, q.x, q.y + 8 - (q.glad ? Math.abs(Math.sin(g.t * 9)) * 12 : 0), 50); if (q.ild > 0) g.emoji('🔥', q.x + Math.sin(g.t * 9 + q.x) * 4, q.y - 4, 52 + q.ild * 50) }
        for (const p of g.players) { const b = bx(p); ctx.lineCap = 'round'; for (const [c, w] of [['#74c0fc', 22], ['#d0ebffc0', 9]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(b + 6, 596); ctx.quadraticCurveTo((b + p.x) / 2, Math.min(p.y, 480) - 90, p.x, p.y); ctx.stroke() } g.circle(p.x, p.y, 56, '#a5d8ff55', p.c, 6) }
        ctx.fillStyle = '#d0ebff'; for (const d of dr) ctx.fillRect(d.x - 4, d.y - 6, 8, 12)
        for (const p of g.players) { const b = bx(p); g.emoji('🚒', b, 650, 116); g.token(p, b, 590, 34) }
      },
    }
  },
}
