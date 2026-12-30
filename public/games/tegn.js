// Tegn sammen: alle tegner på det samme store papir. Til sidst bliver billedet hængt op i en ramme.
const FARVER = ['#e03131', '#ff922b', '#fcc419', '#37b24d', '#339af0', '#7048e8', '#f06595', '#8a5a34', '#212529', 'visk'], PAPIR = '#fffdf5'
const IDE = ['☀️', '🏠', '🌳', '🌻', '🐱', '🚗', '🌈', '🐟', '⛄', '🚀', '🦋', '🍦', '👑', '❤️', '🎈', '🏰']
export default {
  navn: 'Tegn sammen', ikon: '🖍️', farve: '#f59f00', hud: false, pad: { t: 'tegn', f: FARVER, a: 16 / 9 },
  bot(p, dt, g, game) { p.a = (p.a || g.rand(6)) + dt * 2.2; p.cx = p.cx || g.rand(.2, .8); p.cy = p.cy || g.rand(.3, .7); p.f = p.f || g.pick(FARVER.slice(0, 9)); const q = a => [p.cx + Math.cos(a) * .11 * (1 + .4 * Math.sin(a * 5)), p.cy + Math.sin(a) * .17 * (1 + .4 * Math.sin(a * 5))]; game.streg(p, p.f, [...q(p.a - dt * 2.2), ...q(p.a)]) },
  create(g) {
    const { W, H, ctx } = g, cv = document.createElement('canvas'); cv.width = W; cv.height = H; const x = cv.getContext('2d'); x.fillStyle = PAPIR; x.fillRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round'; let ideer = g.shuffle(IDE), ramme = 0, brugt = 0; const TID = 180
    return {
      streg(p, f, q) { if (ramme || !FARVER.includes(f) || q.length < 2) return; x.strokeStyle = f === 'visk' ? PAPIR : f; x.lineWidth = f === 'visk' ? 76 : 25; x.beginPath(); x.moveTo(q[0] * W, q[1] * H); for (let i = 0; i + 1 < q.length; i += 2) x.lineTo(q[i] * W + .1, q[i + 1] * H); x.stroke(); p.hx = q[q.length - 2] * W; p.hy = q[q.length - 1] * H; p.ht = g.t; p.hf = f; brugt = 1 },
      update(dt) { if (ramme) { ramme += dt; if (Math.random() < dt * 3) g.burst(g.rand(100, W - 100), g.rand(50, 300), g.KONF, 14); if (ramme > 9) { g.stars = 3; g.finish() } } else if (g.t > TID) { ramme = .01; g.sfx.win(); for (const p of g.players) g.pad(p, { t: 'ingen', i: '🖼️' }) } },
      draw() {
        if (ramme) { g.bg('ramme', x => { g.grad(x, '#7a4b8f', '#50326b') }); const k = 1 - Math.min(1, ramme * 1.5) * .28, w = W * k, h = H * k, a = (W - w) / 2, b = (H - h) / 2; g.rrect(a - 34, b - 30, w + 68, h + 68, 18, '#0004'); g.rrect(a - 34, b - 34, w + 68, h + 68, 18, '#c98a2b', '#ffd97a', 8); ctx.drawImage(cv, a, b, w, h); g.players.forEach((p, i) => g.token(p, W / 2 + (i - (g.players.length - 1) / 2) * 90, H - 44 - Math.abs(Math.sin(g.t * 5 + i)) * 14, 34)); return }
        ctx.drawImage(cv, 0, 0); for (const p of g.players) if (p.ht && g.t - p.ht < 2.5) { g.circle(p.hx, p.hy, 14, p.hf === 'visk' ? '#fff' : p.hf, '#0003', 3); g.token(p, p.hx + 30, p.hy - 36, 24) }
        const i = Math.floor(g.t / 30) % ideer.length, tt = g.t % 30, z = tt < .5 ? tt * 2 : 1; g.rrect(W - 128, 18, 110, 110, 30, '#ffffffd8', '#ffc94d', 6); g.emoji(ideer[i], W - 73, 73, 72 * z + 1); g.emoji('💡', W - 128, 24, 40)
        ctx.beginPath(); ctx.moveTo(44, 44); ctx.arc(44, 44, 26, -Math.PI / 2, -Math.PI / 2 + g.TAU * Math.max(0, 1 - g.t / TID)); ctx.fillStyle = '#ffc94d'; ctx.fill(); g.circle(44, 44, 26, null, '#0002', 4)
      },
    }
  },
}
