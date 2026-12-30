// Vendespil: skiftes til at vende to kort. Alle samler par til den samme bunke.
const D = ['🐘', '🐬', '🐢', '🦋', '🐝', '🐙', '🦉', '🐞', '🦀', '🐳', '🐔', '🐑']
export default {
  navn: 'Vendespil', ikon: '🃏', farve: '#1f9bb5', pad: { t: 'ingen', i: '👀' },
  bot(p, dt, g, game, tryk) { if (game.tur !== p || game.vent > 0) return; p.bt = (p.bt || 1) - dt; if (p.bt <= 0) { p.bt = g.rand(.6, 1.2); const fri = game.kort.map((k, i) => i).filter(i => !game.kort[i].op && !game.kort[i].v); const a = game.aabne[0]; const kend = a !== undefined && Math.random() < .65 && fri.find(i => game.kort[i].e === game.kort[a].e); tryk(p, 'k' + (kend !== undefined && kend !== false ? kend : g.pick(fri))) } },
  create(g) {
    const { W, H } = g; let bane = 0, kort = [], kol = 4, aabne = [], tur = null, vent = 0, forsoeg = 0, faerdig = 0, sidst = 0; const PAR = [4, 6, 8]
    // Telefonen viser de samme kort på de samme pladser som tv'et
    const vis = () => { for (const p of g.players) g.pad(p, p === tur ? { t: 'knapper', kol, k: kort.map((k, i) => ({ id: 'k' + i, i: k.v ? '' : k.op ? k.e : '❔', c: k.v ? '#2b1b6b' : k.op ? '#fff4dc' : p.c })) } : { t: 'ingen', i: tur ? tur.e : '👀' }) }
    const naeste = () => { const ps = g.players; if (!ps.length) return; tur = ps[(ps.indexOf(tur) + 1) % ps.length]; g.buzz(tur, 120); sidst = 0; vis() }
    const nyBane = () => { const n = PAR[bane]; kol = n === 4 ? 4 : 4; const d = g.shuffle(D).slice(0, n); kort = g.shuffle([...d, ...d]).map(e => ({ e, op: 0, v: 0, f: 0 })); aabne = []; naeste() }; nyBane()
    return {
      get tur() { return tur }, get vent() { return vent }, get kort() { return kort }, get aabne() { return aabne }, join: vis, leave(p) { if (p === tur) { tur = null; aabne.forEach(i => { kort[i].op = 0 }); aabne = []; vent = 0; naeste() } },
      tryk(p, id) { const i = +String(id).slice(1), k = kort[i]; if (p !== tur || vent > 0 || !k || k.op || k.v || aabne.length > 1) return; k.op = 1; aabne.push(i); sidst = 0; g.sfx.blip(520 + aabne.length * 140); if (aabne.length === 2) { forsoeg++; vent = kort[aabne[0]].e === kort[aabne[1]].e ? .9 : 1.7 } vis() },
      update(dt) {
        sidst += dt; for (const k of kort) k.f += ((k.op ? 1 : 0) - k.f) * Math.min(1, dt * 10)
        if (faerdig) { faerdig += dt; if (faerdig > 1.6) { faerdig = 0; if (++bane >= PAR.length) { g.stars = 3; return g.finish() } nyBane() } return }
        if (vent > 0) { vent -= dt; if (vent <= 0) { const [a, b] = aabne; aabne = []; if (kort[a].e === kort[b].e) { for (const i of [a, b]) { kort[i].v = 1; const [x, y] = this.sted(i); g.burst(x, y, g.KONF, 18) } g.sfx.ding(); g.float(tur.e, W / 2, 330, '#fff', 120) } else { kort[a].op = kort[b].op = 0; g.sfx.oev() }
            const tot = PAR.reduce((q, v) => q + v), nu = PAR.slice(0, bane).reduce((q, v) => q + v, 0) + kort.filter(k => k.v).length / 2; g.progress = nu / tot; if (kort.every(k => k.v)) { faerdig = .01; g.sfx.win() } else naeste() } }
        else if (sidst > 25) { aabne.forEach(i => { kort[i].op = 0 }); aabne = []; naeste() }
      },
      sted(i) { const r = kort.length / kol, h = Math.min(170, 590 / r - 14), w = h * 1.12; return [W / 2 + 60 + (i % kol - (kol - 1) / 2) * (w + 16), 392 + ((i / kol | 0) - (r - 1) / 2) * (h + 14), w, h] },
      draw() {
        g.bg('vend', x => { g.grad(x, '#0f6f86', '#2bb39a'); x.fillStyle = '#ffffff10'; for (let i = 0; i < 40; i++) { x.save(); x.translate((i % 8) * 180, (i / 8 | 0) * 170); x.rotate(.7); x.fillRect(-30, -30, 60, 60); x.restore() } })
        kort.forEach((k, i) => { if (k.v) return; const [x, y, w, h] = this.sted(i), q = Math.abs(Math.cos(k.f * Math.PI)), op = k.f > .5; const { ctx } = g; ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(.05, q), 1); g.rrect(-w / 2, -h / 2 + 6, w, h, 20, '#0004'); g.rrect(-w / 2, -h / 2, w, h, 20, op ? '#fff' : '#ff8a3d', op ? '#ffe14d' : '#fff', 6); op ? g.emoji(k.e, 0, 0, h * .7) : g.star(0, 0, h * .26, '#ffffff90'); ctx.restore() })
        g.players.forEach((p, i) => { const er = p === tur, y = 110 + i * Math.min(105, 560 / g.players.length); g.token(p, er ? 110 + Math.sin(g.t * 6) * 8 : 80, y, er ? 52 : 34); if (er) g.emoji('👉', 208 + Math.sin(g.t * 6) * 8, y, 56) })
      },
    }
  },
}
