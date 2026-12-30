// Bowling: flyt kuglen op og ned, tryk for at kaste, og skru den lidt undervejs.
const KAST = 3
export default {
  navn: 'Bowling', ikon: '🎳', farve: '#c2255c', mod: true, pad: { t: 'ingen', i: '👀' },
  bot(p, dt, g, game, tryk) { if (game.tur !== p) return; if (game.b.r) { p.inp.y = g.clamp((385 - game.b.y) / 150, -.5, .5); return } p.bt = (p.bt || g.rand(1, 1.8)) - dt; p.inp.y = g.clamp((385 + (p.maal || 0) - game.b.y) / 40, -1, 1); if (p.bt <= 0) { p.bt = 0; p.maal = g.rand(-60, 60); tryk(p) } },
  create(g) {
    const { W, H, ctx } = g, Y0 = 215, Y1 = 555, CY = 385; let tur = null, b = {}, kegler = [], t = 0, slut = 0, nr = 0
    const naeste = () => { const ps = g.players; if (!ps.length) return; const f = ps.filter(p => p.kast < KAST); if (!f.length) { slut = .01; return } const i = ps.indexOf(tur); tur = [...ps.slice(i + 1), ...ps.slice(0, i + 1)].find(p => p.kast < KAST); tur.inp.y = 0; b = { x: 120, y: CY, vx: 0, vy: 0, r: 0 }; t = 0; nr = 0; kegler = []; for (let k = 0; k < 4; k++) for (let j = 0; j <= k; j++) kegler.push({ x: 960 + k * 62, y: CY + (j - k / 2) * 72, vx: 0, vy: 0, ned: 0, rot: 0 }); for (const p of ps) g.pad(p, p === tur ? { t: 'pind', b: '🎳' } : { t: 'ingen', i: tur.e }); g.buzz(tur, 120) }
    g.players.forEach(p => { p.kast = 0 }); naeste()
    return {
      get tur() { return tur }, get b() { return b }, join(p) { p.kast = Math.min(...g.players.filter(q => q !== p).map(q => q.kast), KAST); g.pad(p, { t: 'ingen', i: tur ? tur.e : '👀' }) }, leave(p) { if (p === tur) { tur = null; naeste() } },
      tryk(p) { if (p !== tur || b.r || t < .5 || slut) return; b.r = 1; b.vx = 820; t = 0; g.sfx.tone(110, 1.3, { to: 90, type: 'sine', v: .4 }) },
      update(dt) {
        t += dt; if (slut) { slut += dt; if (slut > 1) g.finish(); return } if (!tur) return
        if (!b.r) { b.y = g.clamp(b.y + tur.inp.y * 260 * dt, Y0 + 44, Y1 - 44); if (t > 15) this.tryk(tur); return }
        b.vy += tur.inp.y * 210 * dt; b.x += b.vx * dt; b.y += b.vy * dt; if (b.x < 930 && (b.y < Y0 + 34 || b.y > Y1 - 34)) { b.y = g.clamp(b.y, Y0 + 34, Y1 - 34); b.vy *= -.5 }
        const slag = k => { if (!k.ned) { k.ned = .01; nr++; g.sfx.tone(700 + g.rand(300), .1, { type: 'square', v: .12 }); g.sfx.noise(.08, .3, 1800) } }
        for (const k of kegler) { if (k.ned) { k.ned += dt; k.x += k.vx * dt; k.y += k.vy * dt; k.vx *= Math.exp(-2 * dt); k.vy *= Math.exp(-2 * dt); k.rot += (k.vx + k.vy) * dt * .02 } const dx = k.x - b.x, dy = k.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 56 && k.ned < .1) { slag(k); k.vx = dx / d * 520 + 200; k.vy = dy / d * 520; b.vx *= .95; b.vy -= dy / d * 60 } if (k.ned && k.ned < .32) for (const q of kegler) if (q !== k && !q.ned) { const ex = q.x - k.x, ey = q.y - k.y, e = Math.hypot(ex, ey) || 1; if (e < 43) { slag(q); q.vx = ex / e * 330 + 80; q.vy = ey / e * 330 } } }
        if (t > 2.6 && !b.pt) { b.pt = 1; const st = nr === 10, v = nr + (st ? 5 : 0); tur.score += v; tur.kast++; if (st) { g.sfx.win(); g.burst(1000, CY, g.KONF, 60, 650) } else nr && g.sfx.ding(); g.float('+' + v, 1000, CY - 40, '#ffe14d', st ? 170 : 110); g.buzz(tur, 100) } if (t > 4) naeste()
      },
      draw() {
        g.bg('bowl', x => { x.fillStyle = '#3b1642'; x.fillRect(0, 0, W, H); x.fillStyle = '#ffffff10'; for (let i = 0; i < 30; i++) { x.beginPath(); x.arc((i * 191) % W, (i * 107) % H, 26, 0, 7); x.fill() } x.fillStyle = '#231027'; x.fillRect(0, Y0 - 34, W, Y1 - Y0 + 68); for (let j = 0; j < 10; j++) { x.fillStyle = j % 2 ? '#e2ab68' : '#ebbb7d'; x.fillRect(0, Y0 + j * 34, W, 34) } x.fillStyle = '#c0392b'; for (let j = -2; j < 3; j++) { x.beginPath(); x.moveTo(430 - Math.abs(j) * 34, CY + j * 56 - 12); x.lineTo(466 - Math.abs(j) * 34, CY + j * 56); x.lineTo(430 - Math.abs(j) * 34, CY + j * 56 + 12); x.fill() } x.fillRect(226, Y0, 6, Y1 - Y0) })
        for (const k of kegler) { if (k.ned > 1.6) continue; ctx.save(); ctx.translate(k.x, k.y); ctx.rotate(k.ned ? k.rot + 1.2 : 0); g.rrect(-15, -6, 30, 36, 14, '#fff', '#bbb', 2); g.circle(0, -20, 12, '#fff', '#bbb', 2); ctx.fillStyle = '#e03131'; ctx.fillRect(-9, -9, 18, 5); ctx.restore() }
        if (tur && !slut && b.x < W + 60) { g.skygge(b.x + 6, b.y + 32, 34); g.circle(b.x, b.y, 38, tur.c, '#fff', 5); g.emoji(tur.e, b.x, b.y, 46, b.r ? b.x / 40 : 0); if (!b.r) { ctx.fillStyle = '#ffffff90'; for (let i = 1; i < 6; i++) ctx.fillRect(b.x + 30 + i * 46, b.y - 4, 26, 8) } }
        g.players.forEach((p, i) => { const n = g.players.length, x = W / 2 + (i - (n - 1) / 2) * Math.min(200, 1200 / n); for (let k = 0; k < KAST; k++) g.circle(x + (k - 1) * 26, 690, 9, k < p.kast ? '#ffe14d' : '#ffffff40'); g.token(p, x, 636 - (p === tur ? Math.abs(Math.sin(g.t * 5)) * 10 : 0), p === tur ? 38 : 28) })
      },
    }
  },
}
