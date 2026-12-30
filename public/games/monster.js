// Fodr monstret: hver spiller har forskellig mad. Den, der har det, monstret drømmer om, kaster.
const MAD = ['🍕', '🍔', '🍟', '🍦', '🍩', '🍪', '🎂', '🍎', '🍌', '🥕', '🧀', '🍉', '🍓', '🥦', '🍭', '🌽', '🍗', '🥞']
export default {
  navn: 'Fodr monstret', ikon: '👾', farve: '#7a4fd0', tid: 90, pad: { t: 'ingen', i: '👾' },
  bot(p, dt, g, game, tryk) { p.bt = (p.bt || 2) - dt; if (p.bt <= 0) { p.bt = g.rand(.8, 2); const o = p.mad && p.mad.find(m => game.vil.some(v => v.e === m)); if (o) tryk(p, o) } },
  create(g) {
    const { W, H, ctx } = g; let vil = [], fly = [], spist = 0, tyg = 0, bvad = 0, sidst = null, bland = 0; const maal = 14 + 8 * g.players.length, X = W / 2, Y = 400
    const del = () => { const b = g.shuffle(MAD), n = g.players.length, k = n === 1 ? 4 : n < 5 ? 4 : 3; g.players.forEach((p, i) => { p.mad = Array.from({ length: k }, (_, j) => b[(i * k + j) % b.length]); g.pad(p, { t: 'knapper', k: p.mad.map(m => ({ id: m, i: m, c: '#fff4dc' })), kol: 2 }) }); vil = []; bland = 0 }
    const oensk = () => { while (vil.length < Math.min(3, g.players.length)) { const ps = g.players.filter(p => p.mad && p !== sidst && !vil.some(v => v.p === p)), p = g.pick(ps.length ? ps : g.players); if (!p || !p.mad) return; const e = g.pick(p.mad.filter(m => !vil.some(v => v.e === m))); if (!e) return; sidst = p; vil.push({ e, p, t: 0 }) } }
    del(); const sted = p => { const n = g.players.length, i = g.players.indexOf(p); return [n === 1 ? 200 : 110 + i * (W - 220) / (n - 1), H - 62] }
    return {
      get vil() { return vil }, join() { del() }, leave() { if (g.players.length) del() },
      tryk(p, e) { if (!p.mad || !p.mad.includes(e) || (p.vent || 0) > g.t) return; p.vent = g.t + (vil.some(v => v.e === e) ? .45 : 1.6); const [x, y] = sted(p); fly.push({ e, p, x, y, x0: x, y0: y - 40, t: 0 }); g.sfx.whoosh() },
      update(dt) {
        oensk(); tyg = Math.max(0, tyg - dt); bvad = Math.max(0, bvad - dt); for (const v of vil) v.t += dt
        for (const f of fly) { f.t += dt * 1.7; const t = Math.min(1, f.t); f.x = f.x0 + (X - f.x0) * t; f.y = f.y0 + (Y + 40 - f.y0) * t - Math.sin(t * Math.PI) * 170
          if (f.t >= 1) { f.v = 1; if (f.ud) continue; const i = vil.findIndex(v => v.e === f.e); if (i >= 0) { vil.splice(i, 1); spist++; bland++; tyg = .8; g.sfx.ding(); g.sfx.noise(.12, .3, 700, .1); g.sfx.noise(.12, .3, 600, .3); g.burst(X, Y + 40, ['#ffe14d', '#ff9d5c', '#fff'], 18); g.float('💜', X + 130, Y - 90, '#fff', 70); g.buzz(f.p, 60) } else { bvad = .9; g.sfx.oev(); fly.push({ e: f.e, p: f.p, x0: X, y0: Y + 40, x: X, y: Y, t: 0, ud: g.rand(-1, 1) < 0 ? -1 : 1 }) } } }
        fly = fly.filter(f => !f.v); g.progress = spist / maal; g.stars = Math.floor(g.progress * 3 + .01); if (spist >= maal) { g.stars = 3; return g.finish() } if (bland >= 5 + g.players.length * 3) del()
      },
      draw() {
        g.bg('monster', x => { g.grad(x, '#2a1f5c', '#5a3d9e'); x.fillStyle = '#ffffff30'; for (let i = 0; i < 60; i++) x.fillRect((i * 197) % W, (i * 89) % 440, 4, 4); x.fillStyle = '#3d2a78'; x.beginPath(); x.ellipse(W / 2, 760, 900, 200, 0, 0, 7); x.fill() })
        const s = 1 + Math.min(1, g.progress) * .32, tk = tyg > 0 ? Math.sin(tyg * 28) * 7 : Math.sin(g.t * 3) * 5, w = 185 * s, h = 165 * s + tk, naer = fly.some(f => !f.ud && f.t > .35)
        ctx.fillStyle = '#0004'; ctx.beginPath(); ctx.ellipse(X, Y + 165 * s, w * .9, 24, 0, 0, 7); ctx.fill()
        ctx.fillStyle = '#38b6a0'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.ellipse(X + d * w * .98, Y + 20 + tk, 34, 66, d * -.5 + Math.sin(g.t * 5) * .1, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(X + d * 60, Y - h + 20); ctx.lineTo(X + d * 125, Y - h - 52); ctx.lineTo(X + d * 130, Y - h + 60); ctx.fill() }
        ctx.fillStyle = bvad ? '#8fcf4a' : '#4bd6bb'; ctx.beginPath(); ctx.ellipse(X, Y, w, h, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff30'; ctx.beginPath(); ctx.ellipse(X, Y + 80 * s, w * .62, h * .42, 0, 0, 7); ctx.fill()
        for (const d of [-1, 0, 1]) { const ex = X + d * 74, ey = Y - 78 - (d ? 0 : 26); g.circle(ex, ey, 32, '#fff'); if (Math.sin(g.t * 1.3) > .985) g.rrect(ex - 32, ey - 5, 64, 10, 5, '#2a8f7e'); else g.circle(ex + Math.sin(g.t) * 9, ey + 5, 15, '#1d1440') }
        const mh = bvad ? 12 : naer ? 60 : tyg > 0 ? 18 + Math.abs(Math.sin(tyg * 14)) * 22 : 26; ctx.fillStyle = '#5d1230'; ctx.beginPath(); ctx.ellipse(X, Y + 36, 88, mh, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; if (!bvad) for (let i = -2; i < 3; i++) { ctx.beginPath(); ctx.moveTo(X + i * 26 - 11, Y + 36 - mh * Math.sqrt(1 - (i * 26 / 90) ** 2) + 1); ctx.lineTo(X + i * 26 + 11, Y + 36 - mh * Math.sqrt(1 - (i * 26 / 90) ** 2) + 1); ctx.lineTo(X + i * 26, Y + 54 - mh * .8); ctx.fill() } if (bvad) g.emoji('😝', X + 230, Y - 120, 90)
        vil.forEach((v, i) => { const k = Math.min(1, v.t * 5), x = [X - 370, X + 370, X][i] , y = i === 2 ? 150 : 210; g.circle(x + (i ? -1 : 1) * (i === 2 ? 0 : 105), y + (i === 2 ? 95 : 68), 15, '#fff'); g.circle(x, y + Math.sin(g.t * 2 + i) * 6, 88 * k, '#fff'); g.emoji(v.e, x, y + Math.sin(g.t * 2 + i) * 6, 104 * k) })
        for (const p of g.players) { const [x, y] = sted(p); g.token(p, x, y, 46) }
        for (const f of fly) f.ud ? g.emoji(f.e, X + f.ud * f.t * 520, Y + 40 - Math.sin(Math.min(1, f.t) * 3.1) * 200 + f.t * 160, 70, f.t * 9) : g.emoji(f.e, f.x, f.y, 80, f.t * 6)
      },
    }
  },
}
