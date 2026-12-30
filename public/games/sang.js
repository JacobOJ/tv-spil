// Husk melodien: klokkerne spiller en lille melodi, og I spiller den sammen. Hver har sine egne klokker.
const C = [['#e03131', '🐻', 262], ['#1c7ed6', '🐟', 330], ['#f59f00', '🐥', 392], ['#2f9e44', '🐸', 523], ['#9c36b5', '🐙', 440], ['#e64980', '🐷', 294], ['#0c8599', '🐬', 587], ['#846358', '🐵', 659]], MAAL = 7
export default {
  navn: 'Husk melodien', ikon: '🎵', farve: '#ae3ec9', pad: { t: 'ingen', i: '👂' },
  bot(p, dt, g, game, tryk) { if (game.fase !== 'svar') { p.bt = 1; return } p.bt = (p.bt || 1) - dt; const k = game.naeste; if (p.bt <= 0 && p.kl && p.kl.includes(k)) { p.bt = g.rand(.6, 1.3); tryk(p, 'n' + (Math.random() < .93 ? k : g.pick(p.kl))) } },
  create(g) {
    const { W, H, ctx } = g; let n = 4, mel = [], fase = 'vent', t = 0, i = 0, slag = Array(8).fill(0), idx = 0, fejl = 0
    const del = () => { const m = g.players.length; n = Math.min(8, Math.max(4, m)); g.players.forEach((p, a) => { p.kl = []; for (let k = 0; k < n; k++) if (k % m === a % n) p.kl.push(k); if (!p.kl.length) p.kl = [a % n] }); mel = mel.map(k => k % n); vis() }
    const vis = () => { for (const p of g.players) g.pad(p, fase === 'svar' ? { t: 'knapper', k: p.kl.map(k => ({ id: 'n' + k, i: C[k][1], c: C[k][0] })) } : { t: 'ingen', i: fase === 'godt' ? '🎉' : '👂' }) }
    const spil = k => { slag[k] = 1; g.sfx.tone(C[k][2] * 1.5, .5, { v: .35 }); g.sfx.tone(C[k][2] * 3, .3, { v: .12, type: 'sine' }) }, ny = () => { let k; do k = g.rand(n) | 0; while (mel.length > 1 && mel[mel.length - 1] === k && mel[mel.length - 2] === k); mel.push(k) }, lyt = () => { fase = 'lyt'; t = -.7; idx = 0; vis() }; del(); ny(); ny(); lyt()
    return {
      get fase() { return fase }, get naeste() { return mel[idx] }, join: del, leave() { if (g.players.length) { del(); lyt() } },
      tryk(p, id) { if (fase !== 'svar') return; const k = +String(id).slice(1); if (!p.kl.includes(k)) return; spil(k); t = 0; if (k === mel[idx]) { if (++idx >= mel.length) { fase = 'godt'; t = 0; g.sfx.win(); g.burst(W / 2, 300, g.KONF, 50, 600); g.progress = (mel.length - 1) / (MAAL - 1); g.stars = Math.floor(g.progress * 3 + .01); vis() } } else { fase = 'fejl'; t = 0; fejl++; g.sfx.oev(); vis() } },
      update(dt) {
        t += dt; slag = slag.map(s => Math.max(0, s - dt * 2.2)); const fart = Math.max(.48, .75 - mel.length * .03)
        if (fase === 'lyt' && t > idx * fart) { if (idx < mel.length) spil(mel[idx++]); else { fase = 'svar'; t = 0; idx = 0; vis() } }
        else if (fase === 'svar' && t > 9) lyt(); else if (fase === 'fejl' && t > 1.3) { if (fejl >= 10) g.finish(); else lyt() }
        else if (fase === 'godt' && t > 1.7) { if (mel.length >= MAAL) { g.stars = 3; g.finish() } else { ny(); lyt() } }
      },
      draw() {
        g.bg('sang', x => { g.grad(x, '#3b1a63', '#8c3fa8'); x.fillStyle = '#ffffff14'; for (let a = 0; a < 40; a++) { x.beginPath(); x.arc((a * 223) % W, (a * 131) % H, 5 + a % 12, 0, 7); x.fill() } x.fillStyle = '#5d2e86'; x.fillRect(60, 205, W - 120, 22) })
        const b = Math.min(270, 1140 / n); for (let k = 0; k < n; k++) { const x = W / 2 + (k - (n - 1) / 2) * b, s = slag[k], r = b * .36, y = 370; ctx.save(); ctx.translate(x, 226); ctx.rotate(Math.sin(g.t * 16) * s * .16); ctx.translate(-x, -226); ctx.fillStyle = '#d0b3e8'; ctx.fillRect(x - 4, 226, 8, 60); if (s) g.circle(x, y, r + 34 * s, '#ffffff55'); ctx.fillStyle = C[k][0]; ctx.beginPath(); ctx.moveTo(x - r, y + r); ctx.quadraticCurveTo(x - r * .8, y - r, x, y - r); ctx.quadraticCurveTo(x + r * .8, y - r, x + r, y + r); ctx.closePath(); ctx.fill(); ctx.strokeStyle = s > .2 ? '#fff' : '#ffffff80'; ctx.lineWidth = 6; ctx.stroke(); g.circle(x, y + r + 8, r * .2, '#ffe14d'); g.emoji(C[k][1], x, y + r * .15, r * (1 + s * .3)); ctx.restore(); const ej = g.players.filter(p => p.kl && p.kl.includes(k)); ej.forEach((p, a) => g.token(p, x + (a - (ej.length - 1) / 2) * 50, 545, 30)) }
        for (let a = 0; a < mel.length; a++) { const on = (fase === 'svar' || fase === 'fejl') ? a < idx : fase === 'godt' ? 1 : a < idx; g.circle(W / 2 + (a - (mel.length - 1) / 2) * 56, 640, 20, on ? (fase === 'lyt' ? '#ffffffb0' : '#ffe14d') : '#ffffff30') }
        g.emoji(fase === 'lyt' ? '👂' : fase === 'svar' ? '👇' : fase === 'godt' ? '🎉' : '🙉', W / 2, 125 + Math.sin(g.t * 5) * 6, 96)
      },
    }
  },
}
