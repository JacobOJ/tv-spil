// Hvem er det? Et dyr gemmer sig, og alle gætter på deres egen skærm.
const D = ['🐘', '🐬', '🐢', '🦋', '🐝', '🐙', '🦉', '🐞', '🦀', '🐳', '🐔', '🐑', '🦆', '🐍', '🐌', '🐊', '🐪', '🐓', '🐇', '🐅', '🐎', '🐖', '🐁', '🐧'], RUNDER = 10
export default {
  navn: 'Find dyret', ikon: '🔍', farve: '#6741d9', mod: true, pad: { t: 'ingen', i: '🔍' },
  bot(p, dt, g, game, tryk) { if (game.fase !== 'gaet' || p.gaet) return; p.bt = (p.bt || 0) - dt; if (p.bt <= 0) { p.bt = g.rand(3, 6); if (game.t > 2) tryk(p, Math.random() < .6 ? game.svar : g.pick(game.valg)) } },
  create(g) {
    const { W, H, ctx } = g; let r = 0, svar, valg, type, fase, t = 0, rigtige = 0, felter = [], pose = g.shuffle(D); const S = 420, X = W / 2, Y = 375
    const lav = (e, sort) => { const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'); x.font = `${S * .74}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, S / 2, S / 2 + S * .045); if (sort) { x.globalCompositeOperation = 'source-in'; x.fillStyle = '#1c1040'; x.fillRect(0, 0, S, S) } return c }; let farvet, skygge
    const runde = () => { r++; fase = 'gaet'; t = 0; rigtige = 0; if (!pose.length) pose = g.shuffle(D); svar = pose.pop(); valg = g.shuffle([svar, ...g.shuffle(D.filter(d => d !== svar)).slice(0, 3)]); type = ['skygge', 'felter', 'zoom'][(r - 1) % 3]; farvet = lav(svar); skygge = lav(svar, 1); felter = g.shuffle([...Array(16).keys()]); g.sfx.whoosh(); for (const p of g.players) { p.gaet = 0; p.vent = 0; p.bt = g.rand(3, 7); vis(p) } }
    const vis = p => g.pad(p, { t: 'knapper', kol: 2, k: valg.map(e => ({ id: e, i: e, c: '#fff4dc' })) }); runde()
    const slutRunde = () => { fase = 'svar'; t = 0; g.sfx.ding(); g.burst(X, Y, g.KONF, 40, 500); for (const p of g.players) g.pad(p, { t: 'ingen', i: p.gaet ? '🎉' : svar }) }
    return {
      get fase() { return fase }, get svar() { return svar }, get valg() { return valg }, get t() { return t }, join(p) { p.gaet = p.vent = 0; if (fase === 'gaet') vis(p) },
      tryk(p, e) { if (fase !== 'gaet' || p.gaet || p.vent > 0) return; if (e === svar) { p.gaet = ++rigtige; const v = Math.max(1, 4 - rigtige); p.score += v; g.float('+' + v, p.sx || X, 610, '#ffe14d', 56); g.sfx.blip(880 + rigtige * 120); g.buzz(p, 80); g.pad(p, { t: 'ingen', i: '👍' }) } else { p.vent = 3; g.sfx.oev(); g.pad(p, { t: 'ingen', i: '🙈' }) } },
      update(dt) { t += dt; if (fase === 'gaet') { for (const p of g.players) if (p.vent > 0) { p.vent -= dt; if (p.vent <= 0 && !p.gaet) vis(p) } if (t > 18 || (g.players.length && g.players.every(p => p.gaet))) slutRunde() } else if (t > 2.8) r >= RUNDER ? g.finish() : runde() },
      draw() {
        g.bg('find', x => { g.grad(x, '#5f3dc4', '#22b8cf'); x.fillStyle = '#ffffff12'; for (let i = 0; i < 12; i++) { x.beginPath(); x.moveTo(W / 2, 375); x.arc(W / 2, 375, 900, i * Math.PI / 6, i * Math.PI / 6 + .26); x.fill() } })
        g.rrect(X - S / 2 - 14, Y - S / 2 - 14, S + 28, S + 28, 44, '#fff'); g.rrect(X - S / 2, Y - S / 2, S, S, 32, '#ffe9a8'); const a = X - S / 2, b = Y - S / 2
        if (fase === 'svar') { const k = 1 + Math.sin(t * 7) * .04; ctx.drawImage(farvet, X - S * k / 2, Y - S * k / 2, S * k, S * k) }
        else if (type === 'skygge') { ctx.drawImage(skygge, a, b); if (t > 9) { ctx.globalAlpha = Math.min(1, (t - 9) / 7); ctx.drawImage(farvet, a, b); ctx.globalAlpha = 1 } }
        else if (type === 'felter') { ctx.drawImage(farvet, a, b); const n = Math.min(16, 1 + Math.floor(t * 1.1)); felter.slice(n).forEach(f => { const q = S / 4; ctx.fillStyle = (f + (f / 4 | 0)) % 2 ? '#ff922b' : '#f76707'; ctx.fillRect(a + (f % 4) * q, b + (f / 4 | 0) * q, q + .5, q + .5); g.star(a + (f % 4 + .5) * q, b + ((f / 4 | 0) + .5) * q, 24, '#ffffff70') }) }
        else { const z = Math.max(1, 5 - t * .32), q = S / z, o = (S - q) * .5; ctx.drawImage(farvet, o, o * .9, q, q, a, b, S, S); g.emoji('🔍', a + S, b + S, 120) }
        if (fase === 'gaet') { const k = 1 - t / 18; g.rrect(X - 180, 660, 360, 18, 9, '#0004'); if (k > .02) g.rrect(X - 178, 662, 356 * k, 14, 7, '#ffe14d') }
        for (let i = 0; i < RUNDER; i++) g.circle(X + (i - (RUNDER - 1) / 2) * 30, 34, 9, i < r ? '#ffe14d' : '#ffffff40')
        g.players.forEach((p, i) => { const l = i % 2 === 0, x = p.sx = l ? 150 : W - 150, y = 270 + (i / 2 | 0) * 120; g.token(p, x, y - (p.gaet ? Math.abs(Math.sin(g.t * 6)) * 18 : 0), 46); g.emoji(p.gaet ? '✅' : p.vent > 0 ? '🙈' : fase === 'gaet' ? '🤔' : svar, x + (l ? 74 : -74), y, 52) })
      },
    }
  },
}
