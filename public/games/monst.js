// Hvad kommer så? En række med et mønster, og det sidste mangler. Alle svarer på deres egen skærm.
const MOENSTRE = ['ABABA', 'ABABAB', 'AABAAB', 'ABBABB', 'ABCABC', 'ABCAB', 'AABBAAB', 'AABBAA', 'ABACABA', 'ABCCABC'], TING = [['🔴', '🔵', '⚫'], ['🍎', '🍌', '🍇'], ['🐶', '🐱', '🐸'], ['🚗', '🚌', '🚜'], ['⭐', '🌙', '☀️'], ['🍦', '🍩', '🍭'], ['🌻', '🌳', '🍄'], ['⚽', '🏀', '🎈']], RUNDER = 8
const NAESTE = { ABABA: 'B', ABABAB: 'A', AABAAB: 'A', ABBABB: 'A', ABCABC: 'A', ABCAB: 'C', AABBAAB: 'B', AABBAA: 'B', ABACABA: 'C', ABCCABC: 'C' }
export default {
  navn: 'Hvad kommer så?', ikon: '🔮', farve: '#7048e8', mod: true, pad: { t: 'ingen', i: '👀' },
  bot(p, dt, g, game, tryk) { if (game.fase !== 'svar' || p.svar) return; p.bt = (p.bt || g.rand(2.5, 6)) - dt; if (p.bt <= 0) { p.bt = 0; tryk(p, Math.random() < .75 ? game.rigtig : g.pick(game.valg)) } },
  create(g) {
    const { W, H } = g, saet = g.shuffle([...TING]); let r = 0, fase, t, raekke, rigtig, valg, foerste; const spec = () => ({ t: 'knapper', kol: 3, k: valg.map((e, i) => ({ id: e, i: e, c: ['#4263eb', '#0ca678', '#f76707'][i] })) })
    const runde = () => { const e = g.shuffle([...saet[r % saet.length]]), m = MOENSTRE[g.clamp(r + (Math.random() * 3 | 0) - 0, 0, MOENSTRE.length - 1)], b = q => e['ABC'.indexOf(q)]; raekke = [...m].map(b); rigtig = b(NAESTE[m]); valg = g.shuffle([...e]); r++; fase = 'svar'; t = 0; foerste = null; for (const p of g.players) { p.svar = null; p.fik = 0; g.pad(p, spec()) } }; runde()
    return {
      get fase() { return fase }, get rigtig() { return rigtig }, get valg() { return valg }, join(p) { p.svar = null; p.fik = 0; g.pad(p, fase === 'svar' ? spec() : { t: 'ingen', i: '👀' }) },
      tryk(p, id) { if (fase !== 'svar' || p.svar || !valg.includes(id) || t < raekke.length * .28) return; p.svar = id; if (id === rigtig) { p.fik = foerste ? 2 : 3; foerste = foerste || p } g.sfx.blip(600); g.pad(p, { t: 'ingen', i: id }) },
      update(dt) { const f = t; t += dt; if (fase === 'svar') { const i = Math.floor(t / .28); if (i !== Math.floor(f / .28) && i <= raekke.length) g.sfx.tone(380 + 90 * [...new Set(raekke)].indexOf(raekke[i - 1]), .16, { v: .2 }); if (g.players.length && (g.players.every(p => p.svar) || t > 18)) { fase = 'vis'; t = 0; for (const p of g.players) { p.score += p.fik; g.pad(p, { t: 'ingen', i: p.fik ? '⭐' : rigtig }); if (p.fik) { g.burst(p.sx, 560, p.c, 18); g.buzz(p, 100) } } g.players.some(p => p.fik) ? g.sfx.ding() : g.sfx.oev() } } else if (t > 3) r >= RUNDER ? g.finish() : runde() },
      draw() {
        g.bg('monst', x => { g.grad(x, '#5f3dc4', '#9775fa'); x.fillStyle = '#ffffff18'; for (let i = 0; i < 50; i++) { x.beginPath(); x.arc((i * 263) % W, (i * 151) % H, 2 + i % 7, 0, 7); x.fill() } }); const n = raekke.length + 1, b = Math.min(150, 1200 / n)
        for (let i = 0; i < n; i++) { const x = W / 2 + (i - (n - 1) / 2) * b, sidst = i === n - 1, a = g.clamp(t / .28 - i, 0, 1), vis = fase === 'vis'; g.rrect(x - b / 2 + 6, 280 - b / 2 + 6, b - 12, b - 12, 24, sidst ? '#ffe066' : '#ffffffe0', sidst ? '#fff' : null, 6); if (sidst) g.emoji(vis ? rigtig : '❓', x, 280, vis ? 90 + Math.sin(t * 9) * 10 : 76 + Math.sin(g.t * 4) * 6); else g.emoji(raekke[i], x, 280, 86 * (vis ? 1 : a)) }
        g.players.forEach((p, i) => { const x = p.sx = W / 2 + (i - (g.players.length - 1) / 2) * 190; g.token(p, x, 580 - (fase === 'vis' && p.fik ? Math.abs(Math.sin(t * 7)) * 26 : 0), 46); if (fase === 'svar') g.emoji(p.svar ? '✅' : '🤔', x, 490, 52); else { g.emoji(p.svar || '❓', x, 480, 62); if (p.fik) g.text('+' + p.fik, x + 66, 580, 44, '#ffe066') } })
        for (let i = 0; i < RUNDER; i++) g.circle(W / 2 + (i - (RUNDER - 1) / 2) * 30, 30, 9, i < r ? '#fff' : '#0003')
      },
    }
  },
}
