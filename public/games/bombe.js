// Bombe-labyrint: læg bomber, spræng kasser, og løb væk. Bliver man ramt, er man bare svimmel lidt.
const K = 17, R = 9, S = 68, DIR = [[1, 0], [-1, 0], [0, 1], [0, -1]]
export default {
  navn: 'Bombe-labyrint', ikon: '💣', farve: '#495057', mod: true, tid: 100, pad: { t: 'pind', b: '💣' },
  bot(p, dt, g, game, tryk) {
    p.inp.x = p.inp.y = 0; if (p.svim > 0) return; p.bv = (p.bv || 0) - dt; const far = game.farlig(), her = p.cx + p.cy * K
    // Søg det nærmeste felt: et sikkert, hvis der er fare, ellers et ved siden af en kasse
    const set = new Map([[her, -1]]), ko = [her]; let maal = -1; while (ko.length) { const c = ko.shift(), x = c % K, y = c / K | 0; if (!far.has(c) && (far.has(her) || DIR.some(([a, b]) => game.felt(x + a, y + b) === 2) || (c !== her && g.players.some(q => q !== p && q.cx === x && q.cy === y)))) { maal = c; break } for (const [a, b] of DIR) { const n = x + a + (y + b) * K; if (game.fri(x + a, y + b) && !set.has(n) && (far.has(her) || !far.has(n))) { set.set(n, c); ko.push(n) } } }
    if (maal === her) { if (!far.has(her) && p.bv <= 0) { p.bv = g.rand(2.6, 4); tryk(p) } return } if (maal < 0) return; let c = maal; while (set.get(c) !== her) c = set.get(c); p.inp.x = c % K - p.cx; p.inp.y = (c / K | 0) - p.cy
  },
  create(g) {
    const { W, H, ctx } = g, X = c => 96 + c * S, Y = r => 134 + r * S, felt = [], bomber = [], ild = [], START = [[0, 0], [16, 8], [16, 0], [0, 8], [8, 0], [8, 8]]; let ting = [], ny = 0
    const f = (x, y) => x < 0 || y < 0 || x >= K || y >= R ? 1 : felt[x + y * K], fri = (x, y) => !f(x, y) && !bomber.some(b => b.x === x && b.y === y)
    for (let y = 0; y < R; y++) for (let x = 0; x < K; x++) felt.push(x % 2 && y % 2 ? 1 : START.some(([a, b]) => Math.abs(a - x) + Math.abs(b - y) < 3) ? 0 : Math.random() < .62 ? 2 : 0)
    const straale = b => { const ud = [[b.x, b.y]]; for (const [a, c] of DIR) for (let i = 1; i <= b.r; i++) { const x = b.x + a * i, y = b.y + c * i, v = f(x, y); if (v === 1) break; ud.push([x, y]); if (v === 2) break } return ud }
    const plads = p => { const i = START.findIndex(([a, b]) => !g.players.some(q => q !== p && q.cx === a && q.cy === b)); [p.cx, p.cy] = START[Math.max(0, i)]; p.fx = p.cx; p.fy = p.cy; p.m = 1; p.svim = 0; p.fred = 1.5; p.r = 2 }; g.players.forEach(p => { p.cx = -9 }); g.players.forEach(plads); g.music.start(128, .045)
    const spraeng = b => { b.v = 1; g.sfx.bang(); for (const [x, y] of straale(b)) { ild.push({ x, y, t: .45 }); if (f(x, y) === 2) { felt[x + y * K] = 0; b.p.score++; g.burst(X(x), Y(y), '#c98f52', 10); if (Math.random() < .22) ting.push({ x, y, e: g.pick(['🔥', '⭐']) }) } for (const q of bomber) if (!q.v && q.x === x && q.y === y) q.t = Math.min(q.t, .08) } }
    return {
      felt: f, fri, farlig: () => { const s = new Set(ild.map(i => i.x + i.y * K)); for (const b of bomber) for (const [x, y] of straale(b)) s.add(x + y * K); return s }, join: plads,
      tryk(p) { if (p.svim > 0 || bomber.filter(b => b.p === p).length > 1 || bomber.some(b => b.x === p.cx && b.y === p.cy)) return; bomber.push({ x: p.cx, y: p.cy, t: 2.2, p, r: p.r }); g.sfx.blip(260) },
      update(dt) {
        for (const p of g.players) { p.fred -= dt; if (p.svim > 0) { p.svim -= dt; if (p.svim <= 0) p.fred = 1.5; continue } p.m = Math.min(1, p.m + dt * 5.2)
          if (p.m >= 1) { p.fx = p.cx; p.fy = p.cy; const { x, y } = p.inp; if (Math.hypot(x, y) > .35) { const v = [Math.sign(x), 0], l = [0, Math.sign(y)]; for (const [a, b] of Math.abs(x) > Math.abs(y) ? [v, l] : [l, v]) { if (!a && !b || Math.abs(a ? x : y) < .25) continue; if (fri(p.cx + a, p.cy + b)) { p.cx += a; p.cy += b; p.m = 0; break } } } }
          const i = ting.findIndex(o => o.x === p.cx && o.y === p.cy); if (i >= 0) { const [o] = ting.splice(i, 1); if (o.e === '🔥') p.r = Math.min(5, p.r + 1); else p.score += 2; g.sfx.ding(); g.float(o.e, X(o.x), Y(o.y) - 30, '#fff', 50) } }
        for (const b of [...bomber]) { b.t -= dt; if (b.t <= 0 && !b.v) spraeng(b) } for (let i = bomber.length; i--;) if (bomber[i].v) bomber.splice(i, 1)
        for (const i of ild) { i.t -= dt; for (const p of g.players) if (p.cx === i.x && p.cy === i.y && p.svim <= 0 && p.fred <= 0) { p.svim = 1.6; p.m = 1; g.sfx.oev(); g.buzz(p, 300); g.burst(X(p.cx), Y(p.cy), p.c, 20) } } for (let i = ild.length; i--;) if (ild[i].t <= 0) ild.splice(i, 1)
        ny += dt; if (ny > 1.1) { ny = 0; if (felt.filter(v => v === 2).length < 40) { const x = g.rand(K) | 0, y = g.rand(R) | 0; if (fri(x, y) && !ting.some(o => o.x === x && o.y === y) && !g.players.some(p => Math.abs(p.cx - x) + Math.abs(p.cy - y) < 3)) felt[x + y * K] = 2 } }
      },
      draw() {
        g.bg('bombe', x => { x.fillStyle = '#3f7d3a'; x.fillRect(0, 0, W, H); for (let r = 0; r < R; r++) for (let c = 0; c < K; c++) { x.fillStyle = (r + c) % 2 ? '#8fce6a' : '#9ad977'; x.fillRect(X(c) - S / 2, Y(r) - S / 2, S, S) } })
        for (let y = 0; y < R; y++) for (let x = 0; x < K; x++) { const v = felt[x + y * K]; if (v === 1) { g.rrect(X(x) - 32, Y(y) - 32, 64, 64, 12, '#6c757d', '#495057', 4) } else if (v === 2) g.emoji('📦', X(x), Y(y), 58) } for (const o of ting) g.emoji(o.e, X(o.x), Y(o.y), 44 + Math.sin(g.t * 6) * 4)
        for (const b of bomber) { g.circle(X(b.x), Y(b.y), 32, b.p.c + '80'); g.emoji('💣', X(b.x), Y(b.y), 50 + Math.sin(b.t * 14) * 6) } for (const i of ild) g.emoji('💥', X(i.x), Y(i.y), 50 + i.t * 50)
        for (const p of g.players) { const x = X(p.fx + (p.cx - p.fx) * p.m), y = Y(p.fy + (p.cy - p.fy) * p.m); ctx.globalAlpha = p.fred > 0 && Math.sin(g.t * 25) > 0 ? .5 : 1; g.token(p, x, y - Math.sin(p.m * Math.PI) * 8, 29, p.svim > 0 ? p.svim * 9 : 0); ctx.globalAlpha = 1; if (p.svim > 0) g.emoji('💫', x, y - 40, 38, g.t * 6) }
      },
    }
  },
}
