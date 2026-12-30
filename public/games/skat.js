// Skattejagt: find nøglerne i labyrinten sammen, og lås kisten op.
const BANER = [[11, 5], [13, 7], [15, 7]]
export default {
  navn: 'Skattejagt', ikon: '🗝️', farve: '#b8860b', pad: { t: 'pind' },
  bot(p, dt, g, game) { const v = game.vej(p); p.inp.x = v[0] * .8; p.inp.y = v[1] * .8 },
  create(g) {
    const { W, H, ctx } = g; let bane = 0, nx, ny, C, X0, Y0, mur, cv, noegler = [], guld = [], kiste, faerdig = 0, taget = 0
    const cel = (x, y) => [g.clamp((x - X0) / C | 0, 0, nx - 1), g.clamp((y - Y0) / C | 0, 0, ny - 1)], mid = (i, j) => [X0 + (i + .5) * C, Y0 + (j + .5) * C], aaben = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && !mur[j][i]
    const saet = (p, i) => { const [x, y] = mid(1, 1); p.x = x + (i % 2) * 12; p.y = y + (i % 3) * 8; p.vx = p.vy = 0 }
    const afstand = maal => { const d = mur.map(r => r.map(() => 1e9)), q = [maal]; d[maal[1]][maal[0]] = 0; while (q.length) { const [i, j] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (aaben(i + a, j + b) && d[j + b][i + a] > d[j][i] + 1) { d[j + b][i + a] = d[j][i] + 1; q.push([i + a, j + b]) } } return d }
    function byg() {
      [nx, ny] = BANER[bane]; nx += 0; mur = Array.from({ length: ny }, () => Array(nx).fill(1)); C = Math.min((W - 40) / nx, (H - 80) / ny); X0 = (W - C * nx) / 2; Y0 = 62 + (H - 72 - C * ny) / 2
      const s = [[1, 1]]; mur[1][1] = 0; while (s.length) { const [i, j] = s[s.length - 1], m = g.shuffle([[2, 0], [-2, 0], [0, 2], [0, -2]]).find(([a, b]) => i + a > 0 && j + b > 0 && i + a < nx - 1 && j + b < ny - 1 && mur[j + b][i + a]); if (!m) { s.pop(); continue } mur[j + m[1] / 2][i + m[0] / 2] = 0; mur[j + m[1]][i + m[0]] = 0; s.push([i + m[0], j + m[1]]) }
      // Slå nogle huller, så der er flere veje, og ingen sidder fast
      const h = []; for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) if (mur[j][i] && ((i % 2 === 0 && j % 2 === 1) || (i % 2 === 1 && j % 2 === 0))) h.push([i, j]); g.shuffle(h).slice(0, 2 + bane * 2).forEach(([i, j]) => { mur[j][i] = 0 })
      const d = afstand([1, 1]), fri = []; for (let j = 1; j < ny; j += 2) for (let i = 1; i < nx; i += 2) if (!mur[j][i] && i + j > 2) fri.push([i, j]); fri.sort((a, b) => d[b[1]][b[0]] - d[a[1]][a[0]]); kiste = { c: fri[0], aaben: 0 }; const rest = g.shuffle(fri.slice(1)); noegler = rest.slice(0, 2 + bane).map((c, i) => ({ c, f: ['#ffe14d', '#ff7ac8', '#7be0ff', '#9cff8a'][i] })); guld = rest.slice(2 + bane, 7 + bane * 3).map(c => ({ c }))
      noegler.forEach(n => { n.d = afstand(n.c) }); kiste.d = afstand(kiste.c)
      cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'), P = [['#2f8f4e', '#e9d9a6', '#1f6e39'], ['#5b6fa8', '#d5dcec', '#3f5187'], ['#9a5a3a', '#f1d9b8', '#74401f']][bane]; x.fillStyle = P[2]; x.fillRect(0, 0, W, H); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = X0 + i * C, b = Y0 + j * C; if (!mur[j][i]) { x.fillStyle = P[1]; x.fillRect(a - 1, b - 1, C + 2, C + 2) } } for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) if (mur[j][i]) { const a = X0 + i * C, b = Y0 + j * C; x.fillStyle = P[2]; x.fillRect(a, b + 6, C + 1, C - 3); x.fillStyle = P[0]; x.fillRect(a, b, C + 1, C - 8); x.fillStyle = '#ffffff18'; x.fillRect(a + 8, b + 8, C * .35, C * .2) }
      g.players.forEach(saet); faerdig = 0
    } byg(); g.music.start(100, .05)
    const gaa = (p, dx, dy) => { const r = C * .3; let x = p.x + dx, y = p.y; const fri = (x, y) => [[-r, -r], [r, -r], [-r, r], [r, r]].every(([a, b]) => aaben(Math.floor((x + a - X0) / C), Math.floor((y + b - Y0) / C)))
      if (fri(x, y)) p.x = x; else if (Math.abs(dx) > Math.abs(dy)) { const m = mid(...cel(p.x, p.y))[1]; const k = g.clamp(m - p.y, -Math.abs(dx), Math.abs(dx)); if (fri(p.x, p.y + k)) p.y += k } y = p.y + dy; if (fri(p.x, y)) p.y = y; else if (Math.abs(dy) > Math.abs(dx)) { const m = mid(...cel(p.x, p.y))[0]; const k = g.clamp(m - p.x, -Math.abs(dy), Math.abs(dy)); if (fri(p.x + k, p.y)) p.x += k } }
    return {
      join: p => saet(p, 0),
      vej(p) { const m = noegler.filter(n => !n.t)[0] || kiste, [i, j] = cel(p.x, p.y), c = [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => aaben(i + a, j + b)).sort((a, b) => m.d[j + a[1]][i + a[0]] - m.d[j + b[1]][i + b[0]])[0]; if (!c || m.d[j][i] === 0) return [0, 0]; const [x, y] = mid(i + c[0], j + c[1]), dx = x - p.x, dy = y - p.y, l = Math.hypot(dx, dy) || 1; return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), dy / l] : [dx / l, Math.sign(dy)] },
      update(dt) {
        if (faerdig) { faerdig += dt; if (faerdig > 2.6) { if (++bane >= BANER.length) { g.stars = 3; g.finish() } else byg() } return }
        for (const p of g.players) { const s = C * 3.1 * dt; if (Math.hypot(p.inp.x, p.inp.y) > .25) gaa(p, p.inp.x * s, p.inp.y * s)
          for (const n of noegler) if (!n.t) { const [x, y] = mid(...n.c); if (Math.hypot(x - p.x, y - p.y) < C * .55) { n.t = 1; taget++; g.sfx.ding(); g.burst(x, y, n.f, 24); g.float('🗝️', x, y, '#fff', 80); g.buzz(p, 100) } }
          for (const n of guld) if (!n.t) { const [x, y] = mid(...n.c); if (Math.hypot(x - p.x, y - p.y) < C * .5) { n.t = 1; g.sfx.blip(1000); g.burst(x, y, '#ffe14d', 8) } }
          const [kx, ky] = mid(...kiste.c); if (Math.hypot(kx - p.x, ky - p.y) < C * .6 && noegler.every(n => n.t)) { faerdig = .01; g.sfx.win(); g.burst(kx, ky, ['#ffe14d', '#ffb400', '#fff'], 60, 600); break } }
        const tot = 2 + 3 + 4 + 3; g.progress = (taget + bane + (faerdig ? 1 : 0)) / tot
      },
      draw() {
        ctx.drawImage(cv, 0, 0); for (const n of guld) if (!n.t) { const [x, y] = mid(...n.c); g.emoji('💎', x, y, C * .4) }
        for (const n of noegler) if (!n.t) { const [x, y] = mid(...n.c), k = 1 + Math.sin(g.t * 5) * .08; g.circle(x, y, C * .4 * k, n.f + '90'); g.emoji('🗝️', x, y, C * .6 * k) }
        const [kx, ky] = mid(...kiste.c), klar = noegler.every(n => n.t), w = C * .72, h = C * .5; if (klar && !faerdig) g.circle(kx, ky, C * (.5 + Math.sin(g.t * 7) * .06), '#ffe14d90'); g.rrect(kx - w / 2, ky - h / 2, w, h, 9, '#8a4f1d', '#ffcf4a', 5); ctx.fillStyle = '#ffcf4a'; ctx.fillRect(kx - w / 2, ky - 5, w, 6); g.circle(kx, ky, C * .09, '#ffcf4a'); if (!klar) g.emoji('🔒', kx, ky, C * .36)
        for (const p of g.players) { g.circle(p.x + 2, p.y + 5, C * .33, '#0003'); g.token(p, p.x, p.y, C * .31, Math.sin((p.x + p.y) / 14) * .1) }
        noegler.forEach((n, i) => { ctx.globalAlpha = n.t ? 1 : .3; g.circle(40 + i * 54, 32, 23, n.f); g.emoji('🗝️', 40 + i * 54, 32, 34); ctx.globalAlpha = 1 }); if (faerdig) { g.emoji('💰', W / 2 - 150, H / 2, 200); g.emoji('👑', W / 2 + 10, H / 2 - 40 - Math.abs(Math.sin(g.t * 6)) * 40, 170); g.emoji('💎', W / 2 + 170, H / 2, 160) }
      },
    }
  },
}
