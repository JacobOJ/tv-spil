// Fang frugten: alle flytter en kurv og fylder den samme skål.
const F = ['🍎', '🍌', '🍓', '🍇', '🍊', '🍐', '🍉', '🍒']
export default {
  navn: 'Fang frugten', ikon: '🍎', farve: '#3dae5b', tid: 80, pad: { t: 'traek' },
  bot(p, dt, g, game) { const f = game.ting.filter(f => f.y < 560 && F.includes(f.e)).sort((a, b) => b.y - a.y)[game.nr(p)] || game.ting[0]; if (f) p.inp.v = g.clamp((f.x - 90) / 1100, 0, 1) },
  create(g) {
    const { W, H, ctx } = g; let ting = [], naeste = 1, fanget = 0; const maal = () => 22 + 12 * g.players.length; let antal = maal()
    const ny = (p, i) => { p.x = W / 2; p.v = 0; p.hop = 0; p.inp.v = (i + 1) / (g.players.length + 1) }; g.players.forEach(ny); g.music.start(118, .05)
    const kurv = (x, y, c, k) => { ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(x, y + 62, 70, 12, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 78, y); ctx.lineTo(x + 78, y); ctx.lineTo(x + 54, y + 60 + k); ctx.lineTo(x - 54, y + 60 + k); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); ctx.strokeStyle = '#ffffff60'; ctx.lineWidth = 5; for (let i = -1; i < 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * 40, y + 8); ctx.lineTo(x + i * 30, y + 54 + k); ctx.stroke() } g.rrect(x - 86, y - 12, 172, 22, 11, '#fff') }
    return {
      get ting() { return ting }, nr: p => g.players.indexOf(p), join: p => ny(p, 0),
      update(dt) {
        naeste -= dt; if (naeste <= 0) { naeste = Math.max(.28, 1.15 - g.t * .006) / Math.sqrt(Math.max(1, g.players.length)) * g.rand(.7, 1.2); const s = Math.random() < .12; ting.push({ e: s ? g.pick(['👟', '🐟', '👒']) : Math.random() < .06 ? '🌟' : g.pick(F), x: g.rand(90, W - 90), y: 60, vy: g.rand(150, 210) + g.t * 1.6, r: g.rand(6), s }) }
        for (const p of g.players) { const m = 90 + p.inp.v * (W - 180), g0 = p.x; p.x += (m - p.x) * Math.min(1, dt * 11); p.v = (p.x - g0); p.hop = Math.max(0, p.hop - dt * 5) }
        for (const f of ting) { f.y += f.vy * dt; f.r += dt * 1.5
          if (f.y > 590 && f.y < 650) for (const p of g.players) if (Math.abs(p.x - f.x) < 92) { f.vaek = 1; p.hop = 1
            if (f.s) { g.float('😄', f.x, 560, '#fff', 60); g.sfx.oev() } else { const n = f.e === '🌟' ? 4 : 1; fanget += n; g.burst(f.x, 590, n > 1 ? '#ffe14d' : p.c, n > 1 ? 30 : 10); g.sfx.ding(); g.float('+' + n, f.x, 550); g.buzz(p) } break }
          if (f.y > H - 20 && !f.vaek) { f.vaek = 1; if (!f.s) { g.burst(f.x, H - 20, '#b8f28a', 6, 150); g.sfx.skub() } } }
        ting = ting.filter(f => !f.vaek); g.progress = fanget / antal; g.stars = Math.floor(g.progress * 3 + .01); if (fanget >= antal) { g.stars = 3; g.finish() }
      },
      draw() {
        g.bg('frugt', x => { g.grad(x, '#69c9ff', '#e9f9ff'); x.fillStyle = '#6ccf5f'; x.beginPath(); x.ellipse(300, 760, 700, 190, 0, 0, 7); x.fill(); x.fillStyle = '#58b94e'; x.beginPath(); x.ellipse(1050, 770, 700, 170, 0, 0, 7); x.fill()
          x.fillStyle = '#3f9e46'; for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(i * 95, 20 + (i % 3) * 14, 78, 0, 7); x.fill() } x.fillStyle = '#52b857'; for (let i = 0; i < 15; i++) { x.beginPath(); x.arc(i * 95 + 40, -5 + (i % 2) * 14, 66, 0, 7); x.fill() } })
        for (const p of g.players) { const k = Math.sin(p.hop * 3.1) * 8; kurv(p.x, 612 + k, p.c, -k); g.token(p, p.x, 634 + k, 29) }
        for (const f of ting) g.emoji(f.e, f.x, f.y, 82, Math.sin(f.r) * .3)
      },
    }
  },
}
