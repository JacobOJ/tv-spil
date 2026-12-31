// Trommeslager: hver spiller har sin egen bane. Tryk, når noden rammer trommen.
const RYTMER = ['x...x...x...x...', 'x...x.x.x...x...', 'x.x.x...x.x.x...', 'x...x...x.x.x...', 'x.....x.x...x...'], LYD = [[110, 'sine'], [330, 'triangle'], [180, 'sine'], [440, 'triangle'], [240, 'square'], [560, 'sine']]
export default {
  navn: 'Trommeslager', ikon: '🥁', farve: '#d6336c', tid: 62, pad: { t: 'tryk', i: '🥁' },
  bot(p, dt, g, game, tryk) { const n = p.noder.find(n => !n.v); if (n && n !== p.bn && n.t - g.t < (p.bf === undefined ? .05 : p.bf)) { p.bn = n; p.bf = g.rand(-.1, .14); if (Math.random() < .9) tryk(p) } },
  create(g) {
    const { W, H, ctx } = g, SL = 60 / 104 / 4, LINJE = 590, FALD = 2.4; let takt = 0, ramt = 0
    // Noderne laves én takt ad gangen, så nye spillere bare kommer med fra næste takt
    const skriv = p => { const m = g.pick(takt < 4 ? RYTMER.slice(0, 1) : takt < 9 ? RYTMER.slice(0, 3) : RYTMER); for (let i = 0; i < 16; i++) if (m[i] === 'x') p.noder.push({ t: 2.5 + (takt * 16 + i) * SL }) }, ind = p => { p.noder = []; p.slag = 0; p.god = 0; p.stribe = 0 }; g.players.forEach(ind); let slag = -1
    return {
      join: ind, tryk(p) { p.slag = 1; const i = Math.max(0, g.players.indexOf(p)) % 6, n = p.noder.find(n => !n.v && Math.abs(n.t - g.t) < .24); g.sfx.tone(LYD[i][0], .2, { type: LYD[i][1], to: LYD[i][0] * .6, v: .35 }); if (!n) { p.stribe = 0; return } n.v = 1; const d = Math.abs(n.t - g.t); ramt++; p.stribe++; p.god = d < .11 ? 1 : .6; g.buzz(p, 30); g.burst(p.sx || W / 2, LINJE, d < .11 ? ['#ffe14d', '#fff'] : p.c, d < .11 ? 16 : 7); if (p.stribe % 8 === 0) { g.float('🔥', p.sx, LINJE - 90, '#fff', 70); g.sfx.ding() } },
      update(dt) {
        while (2.5 + takt * 16 * SL < g.t + FALD + .3 && 2.5 + (takt + 1) * 16 * SL < 60) { g.players.forEach(skriv); takt++ } const s = Math.floor((g.t - 2.5) / (SL * 4)); if (s !== slag && s >= 0) { slag = s; g.sfx.tone(s % 4 ? 75 : 95, .1, { type: 'sine', v: .3 }); g.sfx.noise && g.sfx.tik() }
        for (const p of g.players) { p.slag = Math.max(0, p.slag - dt * 5); p.god = Math.max(0, p.god - dt * 2); for (const n of p.noder) if (!n.v && g.t - n.t > .24) { n.v = 2; p.stribe = 0 } p.noder = p.noder.filter(n => g.t - n.t < .5 && n.v !== 1) }
        g.progress = Math.min(1, ramt / (Math.max(1, g.players.length) * 88)); g.stars = Math.floor(g.progress * 3 + .01)
      },
      draw() {
        g.bg('tromme', x => { g.grad(x, '#3b0a45', '#a61e4d'); x.fillStyle = '#ffffff12'; for (let i = 0; i < 9; i++) { x.beginPath(); x.moveTo(W / 2, -60); x.lineTo(i * 180 - 100, H); x.lineTo(i * 180 - 10, H); x.fill() } }); const n = g.players.length, b = Math.min(200, 1200 / n)
        g.players.forEach((p, i) => { const x = p.sx = W / 2 + (i - (n - 1) / 2) * b; g.rrect(x - b / 2 + 8, 86, b - 16, H - 96, 22, '#ffffff1c', p.c, 4); g.circle(x, LINJE, 52 + p.slag * 10, p.slag > .2 ? '#fff' : '#ffffff50', p.c, 9); g.emoji('🥁', x, LINJE, 58 + p.slag * 12); for (const q of p.noder) { const y = LINJE - (q.t - g.t) / FALD * 480; if (y < 112 || q.v === 1) continue; ctx.globalAlpha = q.v === 2 ? .3 : 1; g.circle(x, y, 31, p.c, '#fff', 6); ctx.globalAlpha = 1 } g.token(p, x, H - 42, 25); if (p.god > 0) g.emoji('⭐', x + 48, LINJE - 52 - (1 - p.god) * 40, 44 * p.god + 10) })
      },
    }
  },
}
