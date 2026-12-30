// Farvegulvet: løb hen på den farve, der bliver vist, før resten af gulvet falder.
const F = ['#e03131', '#1c7ed6', '#fcc419', '#37b24d', '#ae3ec9'], NX = 8, NY = 4, RUNDER = 9
export default {
  navn: 'Farvegulvet', ikon: '🌈', farve: '#9c36b5', mod: true, pad: { t: 'pind' },
  bot(p, dt, g, game) { p.bt = (p.bt || 0) - dt; if (game.fase !== 'loeb') { p.inp.x = p.inp.y = 0; p.bt = g.rand(.3, 1.3); return } if (p.bt > 0) return; const m = game.felter.filter(f => f.c === game.farve).sort((a, b) => Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y))[0], dx = m.x - p.x, dy = m.y - p.y, d = Math.hypot(dx, dy); p.inp.x = d > 20 ? dx / d : 0; p.inp.y = d > 20 ? dy / d : 0 },
  create(g) {
    const { W, H, ctx } = g, C = 138, X0 = (W - NX * C) / 2, Y0 = 148, C2 = 136; let r = 0, fase, t, farve, felter = [], tid = 5; const ny = (p, i) => { p.x = W / 2 + (i - g.players.length / 2) * 80; p.y = Y0 + 2 * C2; p.vx = p.vy = 0; p.ned = 0 }; g.players.forEach(ny); g.music.start(140, .05)
    const runde = () => { r++; fase = 'loeb'; t = 0; tid = Math.max(2.8, 5 - r * .24); const s = []; for (let i = 0; i < NX * NY; i++) s.push(i % F.length); const m = g.shuffle(s); felter = m.map((c, i) => ({ c, x: X0 + (i % NX + .5) * C, y: Y0 + ((i / NX | 0) + .5) * C2, fald: 0 })); farve = g.rand(F.length) | 0; g.players.forEach((p, i) => { if (p.ned) ny(p, i) }); g.sfx.blip(700) }; runde()
    const under = p => felter.find(f => Math.abs(f.x - p.x) <= C / 2 && Math.abs(f.y - p.y) <= C2 / 2)
    return {
      get fase() { return fase }, get farve() { return farve }, get felter() { return felter }, join: p => ny(p, 0),
      update(dt) {
        const f = Math.ceil(tid - t); t += dt; for (const p of g.players) if (!p.ned) { g.gaa(p, dt, 430); p.x = g.clamp(p.x, X0 + 30, X0 + NX * C - 30); p.y = g.clamp(p.y, Y0 + 26, Y0 + NY * C2 - 30) } else p.ned += dt; g.skil(29, g.players.filter(p => !p.ned))
        if (fase === 'loeb') { if (Math.ceil(tid - t) !== f && tid - t < 3) g.sfx.tik(); if (t > tid) { fase = 'fald'; t = 0; g.sfx.bang(); for (const q of felter) if (q.c !== farve) q.fald = .01; for (const p of g.players) { const q = under(p); if (q && q.c === farve) { p.score++; g.float('+1', p.x, p.y - 50, '#ffe14d', 56) } else { p.ned = .01; g.buzz(p, 250) } } g.sfx.ding() } }
        else { for (const q of felter) if (q.fald) q.fald += dt; if (t > 1.9) r >= RUNDER ? g.finish() : runde() }
      },
      draw() {
        g.bg('gulv', x => { g.grad(x, '#241a52', '#5a2a82'); x.fillStyle = '#ffffff18'; for (let i = 0; i < 40; i++) x.fillRect((i * 173) % W, (i * 91) % H, 5, 5) }); for (const p of g.players) if (p.ned && p.ned < 1.2) g.token(p, p.x, p.y + p.ned * 60, Math.max(4, 36 * (1 - p.ned)), p.ned * 6)
        for (const q of felter) { const k = q.fald ? Math.max(0, 1 - q.fald * 1.8) : 1; if (k <= 0) continue; const s = fase === 'fald' && q.c === farve ? 1 + Math.sin(g.t * 12) * .03 : 1; g.rrect(q.x - C / 2 * k * s + 4, q.y - C2 / 2 * k * s + 4, C * k * s - 8, C2 * k * s - 8, 18, F[q.c], '#ffffff50', 4) }
        g.rrect(W / 2 - 170, 12, 340, 122, 34, '#fff'); g.rrect(W / 2 - 160, 22, 320, 102, 26, F[farve]); if (fase === 'loeb') { const k = Math.max(0, 1 - t / tid); ctx.beginPath(); ctx.moveTo(W / 2, 73); ctx.arc(W / 2, 73, 38, -1.57, -1.57 + g.TAU * k); ctx.fillStyle = '#fff'; ctx.fill() } else g.emoji('👍', W / 2, 73, 74); for (let i = 0; i < RUNDER; i++) g.circle(W / 2 + (i - 4) * 26, H - 14, 7, i < r ? '#ffe14d' : '#ffffff40')
        for (const p of g.players) if (!p.ned) { g.skygge(p.x, p.y + 34, 32); g.token(p, p.x, p.y - (fase === 'fald' ? Math.abs(Math.sin(g.t * 9)) * 22 : 0), 36, Math.sin((p.x + p.y) / 20) * .12) }
      },
    }
  },
}
