// Hvor mange? Tæl dyrene, og tryk på det rigtige tal. Prikkerne viser det samme som tallet.
const D = ['🐥', '🐸', '🐟', '🐞', '🐝', '🐢', '🐭', '🐰', '🦋', '🐧', '🐷', '🐌'], RUNDER = 8, KNAP = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣']
export default {
  navn: 'Hvor mange?', ikon: '🔢', farve: '#087f5b', mod: true, pad: { t: 'ingen', i: '👀' },
  bot(p, dt, g, game, tryk) { if (game.fase !== 'gaet' || p.gaet || p.vent > 0) return; p.bt -= dt; if (p.bt <= 0) { p.bt = g.rand(3, 5); tryk(p, 'n' + (Math.random() < .7 ? game.svar : g.pick(game.valg))) } },
  create(g) {
    const { W, H } = g; let r = 0, svar, valg, e, dyr = [], andre = [], fase, t = 0, rigtige = 0, pose = g.shuffle(D)
    const vis = p => g.pad(p, { t: 'knapper', kol: 2, k: valg.map(n => ({ id: 'n' + n, i: KNAP[n - 1], p: n, c: '#fff4dc' })) })
    const runde = () => { r++; fase = 'gaet'; t = 0; rigtige = 0; if (pose.length < 2) pose = g.shuffle(D); e = pose.pop(); const maks = r < 3 ? 4 : r < 6 ? 6 : 9; svar = 1 + (g.rand(maks) | 0); if (r > 5) svar = Math.max(4, svar); const m = new Set([svar]); while (m.size < 4) { const n = svar + (g.rand(7) | 0) - 3; if (n > 0 && n < 10) m.add(n) } valg = [...m].sort((a, b) => a - b)
      const f = g.shuffle([...Array(15).keys()]), ps = i => [330 + (i % 5) * 155 + g.rand(-22, 22), 215 + (i / 5 | 0) * 150 + g.rand(-18, 18)]; const lav = (i, e) => { const [x, y] = ps(i); return { x, y, e, f: g.rand(6) } }; dyr = f.slice(0, svar).map(i => lav(i, e)); const e2 = pose[0]; andre = r > 4 ? f.slice(svar, svar + 3).map(i => lav(i, e2)) : []; g.sfx.whoosh(); for (const p of g.players) { p.gaet = 0; p.vent = 0; p.bt = g.rand(3.5, 7); vis(p) } }; runde()
    return {
      get fase() { return fase }, get svar() { return svar }, get valg() { return valg }, join(p) { p.gaet = p.vent = 0; p.bt = 4; if (fase === 'gaet') vis(p) },
      tryk(p, id) { if (fase !== 'gaet' || p.gaet || p.vent > 0) return; if (+String(id).slice(1) === svar) { p.gaet = ++rigtige; const v = Math.max(1, 4 - rigtige); p.score += v; g.sfx.blip(880 + rigtige * 120); g.float('+' + v, p.sx || 640, 640, '#ffe14d', 54); g.pad(p, { t: 'ingen', i: '👍' }) } else { p.vent = 3; g.sfx.oev(); g.pad(p, { t: 'ingen', i: '🙈' }) } },
      update(dt) { const f = t; t += dt; if (fase === 'gaet') { for (const p of g.players) if (p.vent > 0) { p.vent -= dt; if (p.vent <= 0 && !p.gaet) vis(p) } if (t > 22 || (g.players.length && g.players.every(p => p.gaet))) { fase = 'svar'; t = 0; for (const p of g.players) g.pad(p, { t: 'ingen', i: KNAP[svar - 1] }) } } else { const q = .38; for (let i = 0; i < svar; i++) if (f <= .3 + i * q && t > .3 + i * q) { g.sfx.blip(440 * 2 ** (i / 7)); g.burst(dyr[i].x, dyr[i].y, '#ffe14d', 8) } if (t > svar * q + 2.2) r >= RUNDER ? g.finish() : runde() } },
      draw() {
        g.bg('tael', x => { g.grad(x, '#8ce0b0', '#38a37a'); x.fillStyle = '#ffffff25'; for (let i = 0; i < 40; i++) { x.beginPath(); x.arc((i * 233) % W, (i * 149) % H, 6 + i % 9, 0, 7); x.fill() } x.fillStyle = '#d3f9d8'; x.beginPath(); x.ellipse(W / 2, 365, 480, 265, 0, 0, 7); x.fill() })
        for (const a of andre) g.emoji(a.e, a.x, a.y + Math.sin(g.t * 3 + a.f) * 6, 80); const talt = fase === 'svar' ? Math.floor((t - .3) / .38) + 1 : 0; dyr.forEach((a, i) => { const paa = fase === 'svar' && i < talt; g.emoji(a.e, a.x, a.y + Math.sin(g.t * 3 + a.f) * 6, paa ? 112 : 92); if (paa) { g.circle(a.x + 38, a.y - 38, 24, '#e03131', '#fff', 4); g.text(i + 1, a.x + 38, a.y - 37, 30) } })
        g.rrect(W / 2 - 105, 60, 210, 88, 44, '#fff'); g.emoji(e, W / 2 - 44, 104, 62); g.text(fase === 'svar' && talt >= svar ? svar : '?', W / 2 + 46, 107, 64, '#087f5b')
        for (let i = 0; i < RUNDER; i++) g.circle(W / 2 + (i - (RUNDER - 1) / 2) * 30, 30, 9, i < r ? '#ffe14d' : '#ffffff60'); if (fase === 'gaet') { const k = 1 - t / 22; g.rrect(W / 2 - 180, 672, 360, 18, 9, '#0003'); if (k > .02) g.rrect(W / 2 - 178, 674, 356 * k, 14, 7, '#ffe14d') }
        g.players.forEach((p, i) => { const l = i % 2 === 0, x = p.sx = l ? 90 : W - 90, y = 300 + (i / 2 | 0) * 120; g.token(p, x, y - (p.gaet ? Math.abs(Math.sin(g.t * 6)) * 16 : 0), 42); g.emoji(p.gaet ? '✅' : p.vent > 0 ? '🙈' : fase === 'gaet' ? '🤔' : '👏', x + (l ? 66 : -66), y, 44) })
      },
    }
  },
}
