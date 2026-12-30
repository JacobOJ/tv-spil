// Sten, saks, papir: alle vælger i hemmelighed. Man får et point for hver, man slår.
const V = { sten: '✊', saks: '✌️', papir: '✋' }, SLAAR = { sten: 'saks', saks: 'papir', papir: 'sten' }, RUNDER = 7, PAD = { t: 'knapper', kol: 3, k: [{ id: 'sten', i: '✊', c: '#e8590c' }, { id: 'saks', i: '✌️', c: '#1c7ed6' }, { id: 'papir', i: '✋', c: '#2f9e44' }] }
export default {
  navn: 'Sten, saks, papir', ikon: '✌️', farve: '#f76707', mod: true, pad: PAD,
  bot(p, dt, g, game, tryk) { if (game.fase !== 'valg' || p.valg) return; p.bt = (p.bt || g.rand(1, 3)) - dt; if (p.bt <= 0) { p.bt = 0; tryk(p, g.pick(Object.keys(V))) } },
  create(g) {
    const { W, H } = g; let r = 0, fase, t; const runde = () => { r++; fase = 'valg'; t = 0; for (const p of g.players) { p.valg = null; p.fik = 0; g.pad(p, PAD) } }; runde()
    return {
      get fase() { return fase }, join(p) { p.valg = null; p.fik = 0; g.pad(p, fase === 'valg' ? PAD : { t: 'ingen', i: '👀' }) },
      tryk(p, id) { if (fase !== 'valg' || p.valg || !V[id]) return; p.valg = id; g.sfx.blip(600); g.pad(p, { t: 'ingen', i: V[id] }) },
      update(dt) { const f = t; t += dt; if (fase === 'valg' && g.players.length && (g.players.every(p => p.valg) || t > 12)) { for (const p of g.players) if (!p.valg) { p.valg = g.pick(Object.keys(V)); g.pad(p, { t: 'ingen', i: V[p.valg] }) } fase = 'ryst'; t = 0 } else if (fase === 'ryst') { if (Math.floor(f / .5) !== Math.floor(t / .5)) g.sfx.skub(); if (t > 1.5) { fase = 'vis'; t = 0; let n = 0; for (const p of g.players) { p.fik = g.players.filter(q => q !== p && q.valg && SLAAR[p.valg] === q.valg).length; p.score += p.fik; n += p.fik; if (p.fik) { g.burst(p.sx, p.sy, p.c, 20); g.buzz(p, 120) } } n ? g.sfx.ding() : g.sfx.oev() } } else if (fase === 'vis' && t > 3) r >= RUNDER ? g.finish() : runde() },
      draw() {
        g.bg('ssp', x => { g.grad(x, '#ffd43b', '#ff922b'); x.fillStyle = '#ffffff22'; for (let i = 0; i < 16; i++) { x.beginPath(); x.moveTo(W / 2, 380); x.arc(W / 2, 380, 900, i * Math.PI / 8, i * Math.PI / 8 + .2); x.fill() } }); const n = g.players.length, kol = Math.min(n, n > 4 ? Math.ceil(n / 2) : 4), rk = Math.ceil(n / kol), b = Math.min(300, 1220 / kol)
        g.players.forEach((p, i) => { const j = i / kol | 0, iR = j === rk - 1 ? n - kol * j : kol, x = p.sx = W / 2 + (i % kol - (iR - 1) / 2) * b, y = p.sy = 390 + (j - (rk - 1) / 2) * 275, s = Math.min(1, b / 240); g.rrect(x - b / 2 + 10, y - 120, b - 20, 240, 32, fase === 'vis' && p.fik ? '#fff' : '#ffffff90', p.c, 8); g.token(p, x, y + 82, 33); const yy = y - 26 - (fase === 'ryst' ? Math.abs(Math.sin(t / .5 * Math.PI)) * 44 : 0); if (fase === 'valg') g.emoji(p.valg ? '✅' : '🤔', x, yy, 96 * s); else g.emoji(fase === 'vis' ? V[p.valg] : '✊', x, yy, (fase === 'vis' ? 140 + (p.fik ? Math.sin(g.t * 9) * 10 : 0) : 120) * s); if (fase === 'vis' && p.fik) g.text('+' + p.fik, x + b * .3, y + 82, 46, '#e8590c', 'center', '#fff') })
        for (let i = 0; i < RUNDER; i++) g.circle(W / 2 + (i - (RUNDER - 1) / 2) * 30, 30, 9, i < r ? '#fff' : '#0002')
      },
    }
  },
}
