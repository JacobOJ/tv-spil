// Hoppebanen: alle løber på samme bane. Hop over det, der kommer.
const G = 560
export default {
  navn: 'Hoppebanen', ikon: '🌵', farve: '#2aa7a0', mod: true, tid: 60, pad: { t: 'tryk', i: '⬆️' },
  bot(p, dt, g, game, tryk) { const o = game.ting.find(o => o.h && o.x > p.x && o.x - p.x < game.fart * .3); if (o && o !== p.set) { p.set = o; if (Math.random() < .8) tryk(p) } },
  create(g) {
    const { W, H, ctx } = g; let ting = [], nt = 2.2, fart = 360, vej = 0; const n0 = p => { p.y = 0; p.vy = 0; p.ramt = 0; p.tril = 0; p.x = 0 }; g.players.forEach(n0); // Køen: den forreste først. Bliver man ramt, rykker man en plads tilbage, når forhindringen er forbi alle.
    // Den bagerste kan ikke rykke tilbage og triller i stedet en tur. Kun for sjov: man står på jorden med det samme, og et hop afbryder turen.
    const TRIL = .6; let koe = [...g.players]; const px = i => 130 + (koe.length - 1 - i) * Math.min(115, 560 / koe.length), plads = () => { koe = koe.filter(p => g.players.includes(p)); g.players.forEach(p => { if (!koe.includes(p)) koe.push(p) }) }; koe.forEach((p, i) => { p.x = px(i) })
    const ryk = o => { for (let i = koe.length - 2; i >= 0; i--) if (o.ramt.has(koe[i]) && !o.ramt.has(koe[i + 1])) { const p = koe[i]; koe[i] = koe[i + 1]; koe[i + 1] = p; o.ramt.delete(p); g.sfx.whoosh(); g.float('⬅️', p.x, G - 150, '#fff', 54) } }; g.music.start(150, .05)
    return {
      get ting() { return ting }, get fart() { return fart }, join(p) { n0(p); plads(); p.x = 60 }, leave: plads,
      tryk(p) { if (p.y <= 14) { p.tril = 0; p.vy = 940; g.sfx.hop() } },
      update(dt) {
        fart = 360 + g.t * 3 + g.t * g.t * .045; koe.forEach((p, i) => { p.x += (px(i) - p.x) * Math.min(1, dt * 6) }); vej += fart * dt; nt -= dt
        if (nt <= 0 && g.left > 3) { nt = g.rand(1.25, 2.1) * 400 / fart + .25; const o = Math.random(); ting.push({ e: g.pick(['🌵', '🍄', '📦', '🐢', '⛄']), x: W + 60, h: 62, over: new Set(), ramt: new Set() }); if (o < .5) ting.push({ e: '⭐', x: W + 60, y: 165, tag: new Set() }) }
        for (const p of g.players) { p.vy -= 2350 * dt; p.y = Math.max(0, p.y + p.vy * dt); if (p.y === 0) p.vy = Math.max(0, p.vy); p.ramt = Math.max(0, p.ramt - dt); p.tril = Math.max(0, p.tril - dt) }
        for (const o of ting) { o.x -= fart * dt * (o.e === '🐢' ? 1.08 : 1); for (const p of g.players) { const d = Math.abs(o.x - p.x)
            if (o.h) { if (d < 50 && p.y < o.h - 8 && !o.ramt.has(p) && !o.over.has(p)) { o.ramt.add(p); g.sfx.skub(); g.buzz(p, 120); g.float('💥', p.x, G - 90, '#fff', 60); if (p === koe[koe.length - 1]) { p.tril = TRIL; p.ramt = p.y = p.vy = 0; g.sfx.whoosh(); g.burst(p.x, G - 20, '#ffe6b0', 10) } else p.ramt = .9 } else if (o.x < p.x - 52 && !o.over.has(p)) { o.over.add(p); if (!o.ramt.has(p)) { p.score++; g.float('+1', p.x, G - 130, '#fff', 40); g.sfx.blip(760) } } }
            else if (d < 55 && Math.abs(p.y - o.y + 20) < 75 && !o.tag.has(p)) { o.tag.add(p); p.score += 2; g.float('+2', p.x, G - 220, '#ffe14d', 48); g.burst(p.x, G - 180, '#ffe14d', 12); g.sfx.ding() } } }
        for (const o of ting) if (o.h && !o.faerdig && o.x < Math.min(...koe.map(p => p.x)) - 60) { o.faerdig = 1; ryk(o) } ting = ting.filter(o => o.x > -80)
      },
      draw() {
        g.bg('hop', x => { g.grad(x, '#ffb36b', '#ffe6b0', '#ffe6b0'); x.fillStyle = '#fff3c4'; x.beginPath(); x.arc(960, 200, 80, 0, 7); x.fill() })
        ctx.fillStyle = '#e8925a'; for (let i = 0; i < 6; i++) { const x = ((i * 330 - vej * .2) % 1980 + 1980) % 1980 - 330; ctx.beginPath(); ctx.moveTo(x - 60, G); ctx.lineTo(x + 170, 300 + (i % 3) * 50); ctx.lineTo(x + 400, G); ctx.fill() }
        for (let i = 0; i < 6; i++) g.emoji('🌴', ((i * 290 - vej * .5) % 1740 + 1740) % 1740 - 150, G - 62, 150)
        ctx.fillStyle = '#d98a45'; ctx.fillRect(0, G, W, H - G); ctx.fillStyle = '#7ac25a'; ctx.fillRect(0, G, W, 26); ctx.fillStyle = '#c47836'; for (let i = 0; i < 12; i++) ctx.fillRect(((i * 130 - vej) % 1560 + 1560) % 1560 - 130, G + 60 + (i % 3) * 32, 54, 12)
        for (const o of ting) if (o.h) g.emoji(o.e, o.x, G - 34, 84, 0, 1); else g.emoji('⭐', o.x, G - o.y - 34, 64, Math.sin(g.t * 5) * .3)
        for (const p of g.players) { const k = p.tril ? 1 - p.tril / TRIL : 0, op = p.y + Math.sin(k * Math.PI) * 80; ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(p.x, G + 8, Math.max(12, 38 - op * .1), 8, 0, 0, 7); ctx.fill(); if (!(p.ramt && Math.sin(g.t * 40) > .4)) g.token(p, p.x, G - 36 - op, 38, p.tril ? -k * Math.PI * 4 : p.ramt ? Math.sin(g.t * 30) * .4 : p.y ? -.2 : Math.sin(vej / 32) * .14); if (p === koe[0] && koe.length > 1) g.emoji('👑', p.x, G - 92 - op, 40) }
      },
    }
  },
}
