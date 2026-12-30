// Kælkeræs: alle kører ned ad den samme bakke. Styr udenom træerne, og saml gaver.
export default {
  navn: 'Kælketur', ikon: '🛷', farve: '#4263eb', mod: true, tid: 60, pad: { t: 'traek' },
  bot(p, dt, g, game) { p.bt = (p.bt || 0) - dt; if (p.bt > 0) return; p.bt = g.rand(.25, .5); const y = p.y, n = game.ting.filter(t => t.y > y && t.y < y + 420), gave = n.filter(t => t.v && !t.tag).sort((a, b) => a.y - b.y)[0]; let x = gave ? gave.x : p.x; for (const t of n) if (!t.v && Math.abs(t.x - x) < 85 && t.y < y + 260) x = t.x + (x > t.x ? 110 : -110); p.inp.v = g.clamp((x - 120) / (W0 - 240) + g.rand(-.03, .03), 0, 1) },
  create(g) {
    const { W, H, ctx } = g; let ting = [], vej = 0, nt = 0, spor = []; const ny = (p, i) => { p.y = 215 + (i % 3) * 44; p.x = W * (i + 1) / (g.players.length + 1); p.inp.v = (p.x - 120) / (W - 240); p.v = 0; p.vaelt = 0; p.fri = 1 }; g.players.forEach(ny); g.music.start(148, .05)
    return {
      get ting() { return ting }, join: p => ny(p, 1),
      update(dt) {
        const f = 300 + g.t * 3.2; vej += f * dt; nt -= f * dt; if (nt <= 0) { nt = 105; const n = Math.random() < .35 ? 2 : 1; for (let i = 0; i < n; i++) { const gave = Math.random() < .42; ting.push({ x: g.rand(90, W - 90), y: H + 70, e: gave ? (Math.random() < .2 ? '🌟' : '🎁') : g.pick(['🌲', '🌲', '⛄', '🌲']), v: gave ? 1 : 0, tag: 0, ramt: new Set() }) } const s = ting[ting.length - 1]; if (s.e === '🌟') s.v = 3 }
        for (const t of ting) t.y -= f * dt; ting = ting.filter(t => t.y > -80 && !t.tag); for (const s of spor) s.y -= f * dt; spor = spor.filter(s => s.y > 0)
        for (const p of g.players) { p.vaelt -= dt; p.fri -= dt; const m = 120 + p.inp.v * (W - 240), x0 = p.x; if (p.vaelt <= 0) p.x += g.clamp((m - p.x) * Math.min(1, dt * 6), -620 * dt, 620 * dt); p.v = (p.x - x0) / dt; if (spor.length < 260) spor.push({ x: p.x - 13, y: p.y }, { x: p.x + 13, y: p.y })
          for (const t of ting) { const d = Math.hypot(t.x - p.x, t.y - p.y); if (t.v ? d < 68 && !t.tag : d < 54 && !t.ramt.has(p)) { if (t.v) { t.tag = 1; p.score += t.v; g.float('+' + t.v, p.x, p.y - 50, '#ffd43b', 50); g.sfx.ding(); g.burst(t.x, t.y, g.KONF, 12); g.buzz(p, 40) } else if (p.fri <= 0) { t.ramt.add(p); p.vaelt = 1.1; p.fri = 2; p.score = Math.max(0, p.score - 1); g.sfx.skub(); g.burst(p.x, p.y, '#fff', 22); g.buzz(p, 200) } } } }
      },
      draw() {
        g.bg('kaelk', x => { g.grad(x, '#e6f2ff', '#ffffff') }); ctx.fillStyle = '#d3e4f6'; for (let i = 0; i < 16; i++) { ctx.beginPath(); ctx.ellipse((i * 311) % W, H + 60 - ((i * 157 + vej) % (H + 120)), 74, 12, 0, 0, 7); ctx.fill() } ctx.fillStyle = '#bdd3ea'; for (const s of spor) ctx.fillRect(s.x - 3, s.y - 5, 6, 13)
        for (const o of [...ting, ...g.players].sort((a, b) => a.y - b.y)) { if (o.e && !o.inp) { g.skygge(o.x, o.y + 34, 38); g.emoji(o.e, o.x, o.y - (o.v ? 0 : 18), o.v ? 62 : 108) } else { const p = o; g.skygge(p.x, p.y + 36, 40); ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.vaelt > 0 ? p.vaelt * 5.7 : -g.clamp(p.v / 1100, -.45, .45)); g.rrect(-27, -8, 54, 48, 12, '#a0522d', '#fff', 4); for (const s of [-1, 1]) g.rrect(s * 25 - 5, -22, 10, 74, 5, '#d9480f'); ctx.restore(); ctx.globalAlpha = p.fri > 0 && p.vaelt <= 0 && Math.sin(g.t * 24) > .3 ? .5 : 1; g.token(p, p.x, p.y - 10, 33, p.vaelt > 0 ? p.vaelt * 5.7 : 0); ctx.globalAlpha = 1; if (p.vaelt > 0) g.emoji('💫', p.x, p.y - 66, 40, g.t * 6) } }
      },
    }
  },
}
const W0 = 1280
