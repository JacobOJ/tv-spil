// Byg et tårn: skiftes til at slippe en klods. Jo højere, jo flere stjerner.
const BH = 62
export default {
  navn: 'Byg et tårn', ikon: '🏗️', farve: '#f08a24', pad: { t: 'ingen', i: '👀' },
  bot(p, dt, g, game, tryk) { if (game.tur === p && game.klods && Math.abs(game.klods.x - game.topx) < g.rand(10, 130) && game.klods.t > .8) tryk(p) },
  create(g) {
    const { W, H, ctx } = g; let tur = null, klods = null, fald = [], taarn = [{ x: W / 2, w: 300, c: '#8a6a4a' }], brugt = 0, cam = 0, ryst = 0, slut = 0; const antal = Math.max(18, g.players.length * 5)
    const top = () => taarn[taarn.length - 1], y = i => H - 70 - i * BH
    const naeste = () => { const ps = g.players; if (!ps.length) return; tur = ps[(ps.indexOf(tur) + 1) % ps.length]; for (const p of ps) g.pad(p, p === tur ? { t: 'tryk', i: '👇' } : { t: 'ingen', i: tur.e }); g.buzz(tur, 120); klods = { t: 0, x: 0, w: g.rand(170, 235), f: g.rand(6), p: tur, slip: 0 } }
    naeste()
    return {
      get tur() { return tur }, get klods() { return klods }, get topx() { return top().x }, join(p) { g.pad(p, { t: 'ingen', i: tur ? tur.e : '👀' }) }, leave(p) { if (p === tur) { tur = null; naeste() } },
      tryk(p) { if (p === tur && klods && !klods.slip && klods.t > .6) { klods.slip = 1; klods.vy = 0; g.sfx.whoosh(); g.pad(p, { t: 'ingen', i: '🤞' }) } },
      update(dt) {
        ryst = Math.max(0, ryst - dt * 2); cam += (Math.max(0, (taarn.length - 5) * BH) - cam) * Math.min(1, dt * 3)
        for (const f of fald) { f.vy += 1500 * dt; f.y += f.vy * dt; f.x += f.vx * dt; f.r += f.vr * dt } fald = fald.filter(f => f.y < H + 200 + 0 * cam)
        if (slut) { slut += dt; if (slut > 2) g.finish(); return }
        const k = klods; if (!k) return; k.t += dt
        if (!k.slip) { k.x = W / 2 + Math.sin(k.t * (1.35 + brugt * .05) + k.f) * 330; k.y = 170 - cam; k.sy = 170; if (k.t > 12) this.tryk(tur); return }
        k.vy += 2100 * dt; k.sy += k.vy * dt; const maal = y(taarn.length) + cam
        if (k.sy >= maal) { const t = top(), d = k.x - t.x, ok = Math.abs(d) < (t.w + k.w) / 2 * .62; brugt++
          if (ok) { const pf = Math.abs(d) < 16; if (pf) { k.x = t.x; g.float('⭐', k.x, maal, '#fff', 90); g.sfx.ding() } taarn.push({ x: k.x, w: k.w, c: k.p.c, p: k.p }); ryst = 1; g.sfx.bang(); g.burst(k.x, maal + BH / 2, pf ? '#ffe14d' : '#fff', pf ? 30 : 10) } else { fald.push({ x: k.x, y: maal, w: k.w, c: k.p.c, p: k.p, vy: -200, vx: Math.sign(d) * 220, vr: Math.sign(d) * 4, r: 0 }); g.sfx.oev() }
          g.progress = (taarn.length - 1) / (antal - 2); g.stars = Math.floor(g.progress * 3 + .01); klods = null; if (brugt >= antal) { slut = .01; g.sfx.win() } else naeste() }
      },
      draw() {
        const h = Math.min(1, cam / 700); g.bg('taarn' + Math.round(h * 5), x => { const a = Math.round(h * 5) / 5, m = (u, v) => Math.round(u + (v - u) * a); g.grad(x, `rgb(${m(90, 12)},${m(190, 10)},${m(255, 50)})`, `rgb(${m(215, 70)},${m(240, 60)},${m(255, 150)})`); if (a > .5) { x.fillStyle = '#ffffffb0'; for (let i = 0; i < 70; i++) x.fillRect((i * 211) % W, (i * 127) % H, 4, 4) } })
        for (let i = 0; i < 6; i++) g.emoji('☁️', (i * 260 + g.t * 14) % 1500 - 100, 120 + (i % 3) * 170 + cam * .5 - (i > 2 ? 300 : 0), 130); g.emoji('🌙', 1090, -420 + cam, 150); g.emoji('🚀', 180, -560 + cam, 120)
        ctx.fillStyle = '#5fbf57'; ctx.fillRect(0, H - 70 + BH + cam - 8, W, 400); g.emoji('🏠', 170, H - 60 + cam, 130); g.emoji('🌳', 1120, H - 66 + cam, 140); g.emoji('🌳', 1000, H - 40 + cam, 90)
        const sv = Math.sin(g.t * 2) * Math.min(14, taarn.length) * .0016 + Math.sin(g.t * 30) * ryst * .006
        taarn.forEach((b, i) => { const yy = y(i) + cam; if (yy > H + 60) return; const x = b.x + sv * i * BH * 6; g.rrect(x - b.w / 2, yy, b.w, BH - 3, 12, b.c, '#ffffff80', 4); if (b.p) g.emoji(b.p.e, x, yy + BH / 2 - 1, 44) })
        for (const f of fald) { ctx.save(); ctx.translate(f.x, f.y + BH / 2); ctx.rotate(f.r); g.rrect(-f.w / 2, -BH / 2, f.w, BH, 12, f.c, '#fff', 4); g.emoji(f.p.e, 0, 0, 44); ctx.restore() }
        if (klods) { const k = klods; if (!k.slip) { ctx.strokeStyle = '#444'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(k.x, 0); ctx.lineTo(k.x, k.sy); ctx.stroke() } g.rrect(k.x - k.w / 2, k.sy, k.w, BH - 3, 12, k.p.c, '#fff', 5); g.emoji(k.p.e, k.x, k.sy + BH / 2 - 1, 46) }
        if (tur && !slut) { const q = 1 + Math.sin(g.t * 6) * .07; g.token(tur, 90, 100, 58 * q); g.emoji('👇', 178, 104 + Math.sin(g.t * 8) * 10, 56) } g.text(taarn.length - 1, W - 90, 70, 80, '#fff', 'center', '#0006'); for (let i = 0; i < antal - brugt; i++) g.rrect(W - 40 - (i % 8) * 20, 122 + (i / 8 | 0) * 18, 15, 12, 3, '#ffffffc0')
      },
    }
  },
}
