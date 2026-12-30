// Klatreræs: tryk til venstre eller højre for at klatre op ad bønnestagen. Undgå siden med en gren.
const MAAL = 40
export default {
  navn: 'Klatreræs', ikon: '🌱', farve: '#2b8a3e', mod: true, hud: false, pad: { t: 'knapper', kol: 2, k: [{ id: 'v', i: '⬅️' }, { id: 'h', i: '➡️' }] },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 0) - dt; if (p.bt <= 0) { p.bt = g.rand(.5, .8); const s = game.gren[p.n + 1]; const r = s === 'v' ? 'h' : s === 'h' ? 'v' : g.pick(['v', 'h']); tryk(p, Math.random() < .93 ? r : r === 'v' ? 'h' : 'v') } },
  create(g) {
    const { W, H, ctx } = g, T = 92; let start = 0, ind = 0, slut = 0; const gren = [null, null, null]; for (let i = 3; i <= MAAL; i++) gren.push(Math.random() < .55 ? g.pick(['v', 'h']) : null); const ny = p => { p.n = 0; p.vis = 0; p.side = 'v'; p.fald = 0; p.inde = 0 }; g.players.forEach(ny)
    return {
      gren, join(p) { ny(p); p.n = Math.min(MAAL - 10, ...g.players.filter(q => q !== p && !q.inde).map(q => q.n)) },
      tryk(p, id) { if (start < 3 || p.inde || p.fald > 0 || (id !== 'v' && id !== 'h')) return; p.side = id; if (gren[p.n + 1] === id) { p.fald = .8; p.n = Math.max(0, p.n - 1); g.sfx.oev(); g.buzz(p, 200); return } p.n++; g.sfx.blip(300 + p.n * 14); if (p.n >= MAAL) { p.inde = ++ind; p.score = 100 - ind; g.sfx.win(); g.buzz(p, 300) } },
      update(dt) { const f = Math.floor(start); start += dt; if (start < 3.1 && Math.floor(start) !== f) g.sfx.tone(start >= 3 ? 1040 : 520, start >= 3 ? .5 : .2); for (const p of g.players) { p.fald -= dt; p.vis += (p.n - p.vis) * Math.min(1, dt * 14) } if (ind) slut += dt; if (g.players.length && (g.players.every(p => p.inde) ? (slut += dt * 2) > 5 : slut > 20)) { g.players.filter(p => !p.inde).sort((a, b) => b.n - a.n).forEach(p => { p.score = 100 - ++ind }); g.finish() } },
      draw() {
        g.bg('klatre', x => { g.grad(x, '#56b8f2', '#dff5ff') }); const n = g.players.length, b = Math.min(300, W / n)
        g.players.forEach((p, i) => { const x = W / 2 + (i - (n - 1) / 2) * b, cam = p.vis * T, y0 = H - 170; if (i) { ctx.fillStyle = '#ffffff60'; ctx.fillRect(x - b / 2 - 2, 0, 4, H) }
          ctx.fillStyle = '#69b84f'; ctx.fillRect(x - b / 2 + 2, y0 + 54 + cam, b - 4, 400); for (let k = 0; k < 3; k++) g.emoji('☁️', x + (k % 2 ? 1 : -1) * b * .27, ((k * 290 + cam * .4 + i * 90) % 870) - 70, 84)
          ctx.fillStyle = '#4c9a3a'; const top = y0 - (MAAL - p.vis) * T - 10; ctx.fillRect(x - 15, Math.max(0, top), 30, Math.max(0, y0 + 54 + cam - Math.max(0, top))); ctx.fillStyle = '#7ecb62'; ctx.fillRect(x - 9, Math.max(0, top), 8, Math.max(0, y0 + 54 + cam - Math.max(0, top)))
          for (let k = Math.max(0, p.n - 3); k <= Math.min(MAAL, p.n + 8); k++) { const y = y0 - (k - p.vis) * T, s = gren[k]; if (s) { const d = s === 'v' ? -1 : 1; g.rrect(d < 0 ? x - 94 : x + 10, y - 9, 84, 18, 9, '#8a5a34'); g.emoji('🌵', x + d * 62, y - 24, 54) } else if (k % 4 === 2) g.emoji('🍃', x + (k % 8 === 2 ? 30 : -30), y, 34) }
          if (top > -160) { g.emoji('🏰', x, top - 60, 150) } const d = p.side === 'v' ? -1 : 1; if (p.inde) { g.token(p, x, Math.max(120, top - 20) - Math.abs(Math.sin(g.t * 6)) * 24, 40); g.emoji(['🥇', '🥈', '🥉'][p.inde - 1] || '🎉', x + 62, 330, 72) } else { const hop = Math.abs(p.n - p.vis); g.token(p, x + d * (44 + hop * 10), y0 + (p.fald > 0 ? Math.sin(p.fald * 20) * 6 : 0), 40, p.fald > 0 ? Math.sin(g.t * 30) * .5 : d * .15); if (p.fald > 0) g.emoji('💫', x + d * 44, y0 - 64, 46, g.t * 6) }
          const bx = x + b / 2 - 24; g.rrect(bx - 7, 150, 14, 400, 7, '#0003'); g.token(p, bx, 550 - 400 * Math.min(1, p.vis / MAAL), 17); g.emoji('🏰', bx, 136, 32) })
        if (start < 3) g.text(3 - Math.floor(start), W / 2, H / 2, 240 - (start % 1) * 90, '#fff', 'center', '#0007'); else if (start < 3.8) g.emoji('🌱', W / 2, H / 2, 220)
      },
    }
  },
}
