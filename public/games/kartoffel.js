// Varm kartoffel: kast den videre til en, du selv vælger. Den, der har den, når den springer, får ingen point.
const RUNDER = 8
export default {
  navn: 'Varm kartoffel', ikon: '🥔', farve: '#e8590c', mod: true, pad: { t: 'ingen', i: '🥔' },
  bot(p, dt, g, game, tryk) { if (game.har !== p || game.fase !== 'spil') { p.bt = g.rand(.5, 1.6); return } p.bt -= dt; if (p.bt <= 0) { p.bt = 1; const q = g.pick(g.players.filter(q => q !== p)); q && tryk(p, q.id) } },
  create(g) {
    const { W, H, ctx } = g, X = W / 2, Y = 390; let r = 0, har = null, fase = 'spil', t = 0, laengde = 8, fly = null, holdt = 0, tik = 0
    const sted = p => { const a = -Math.PI / 2 + g.players.indexOf(p) / g.players.length * g.TAU + (g.players.length === 2 ? Math.PI / 2 : 0); return [X + Math.cos(a) * 390, Y + Math.sin(a) * 225] }
    const vis = () => { for (const p of g.players) g.pad(p, p === har && fase === 'spil' ? { t: 'knapper', k: g.players.filter(q => q !== p).map(q => ({ id: q.id, i: q.e, c: q.c })) } : { t: 'ingen', i: fase === 'bang' ? (p === har ? '🙈' : '🎉') : '👀' }) }
    const runde = () => { r++; fase = 'spil'; t = 0; laengde = g.rand(6, 14); har = g.pick(g.players); fly = null; holdt = 0; tik = 0; vis(); har && g.buzz(har, 150) }; runde()
    return {
      get har() { return fly ? null : har }, get fase() { return fase }, join: vis, leave(p) { if (p === har && g.players.length) { fly = null; har = g.pick(g.players) } vis() },
      tryk(p, id) { const q = g.players.find(q => q.id === id); if (p !== har || fly || fase !== 'spil' || !q || q === p || holdt < .25) return; fly = { a: sted(p), t: 0 }; har = q; g.sfx.whoosh(); g.pad(p, { t: 'ingen', i: '😅' }) },
      update(dt) {
        t += dt; if (!g.players.length) return; if (fase === 'spil') { if (fly) { fly.t += dt * 2.6; if (fly.t >= 1) { fly = null; holdt = 0; g.sfx.blip(400); g.buzz(har, 150); vis() } } else holdt += dt
          tik -= dt; if (tik <= 0) { const k = t / laengde; tik = k > .75 ? .16 : k > .45 ? .35 : .7; g.sfx.tik() }
          if (t >= laengde && !fly) { fase = 'bang'; t = 0; const [x, y] = sted(har); g.sfx.bang(); g.burst(x, y, ['#ffb03a', '#ff5a5f', '#ffe14d', '#8a5a34'], 50, 600); for (const p of g.players) if (p !== har) { p.score++; const [a, b] = sted(p); g.float('+1', a, b - 80, '#ffe14d', 54) } g.buzz(har, 400); vis() } }
        else if (t > 2.4) r >= RUNDER ? g.finish() : runde()
      },
      draw() {
        g.bg('kart', x => { g.grad(x, '#ffa94d', '#e8590c'); x.fillStyle = '#ffffff18'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(X, Y); x.arc(X, Y, 900, i * Math.PI / 6, i * Math.PI / 6 + .26); x.fill() } x.fillStyle = '#a9441355'; x.beginPath(); x.ellipse(X, Y + 20, 310, 180, 0, 0, 7); x.fill() })
        for (let i = 0; i < RUNDER; i++) g.circle(X + (i - (RUNDER - 1) / 2) * 30, 26, 9, i < r ? '#ffe14d' : '#ffffff50')
        const k = Math.min(1, t / laengde), pr = g.players.length > 6 ? 48 : 62; for (const p of g.players) { const [x, y] = sted(p), er = p === har && !fly, ry = er && fase === 'spil' ? Math.sin(g.t * 40) * k * 7 : 0; g.skygge(x, y + pr, pr); if (er && fase === 'spil') g.circle(x, y, pr + 16 + Math.sin(g.t * 10) * 5, '#fff6'); g.token(p, x + ry, y - (fase === 'bang' && !er ? Math.abs(Math.sin(g.t * 8)) * 26 : 0), pr); if (fase === 'bang' && er) g.emoji('💥', x, y, 150) }
        if (fase === 'spil' && har) { let [x, y] = sted(har), hop = 0; if (fly) { x = fly.a[0] + (x - fly.a[0]) * fly.t; y = fly.a[1] + (y - fly.a[1]) * fly.t; hop = Math.sin(fly.t * Math.PI) * 130 } else y -= pr * .9; const z = 84 + k * 26 + Math.sin(g.t * (6 + k * 30)) * 7; g.circle(x, y - hop, z * .62, `rgba(255,${200 - k * 190 | 0},40,.55)`); g.emoji('🥔', x, y - hop, z, fly ? fly.t * 7 : 0); g.emoji('🔥', x + 34, y - hop - 48, 26 + k * 40) }
      },
    }
  },
}
