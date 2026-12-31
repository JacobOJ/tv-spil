// Hoppebanen: når den bagerste er blevet ramt (også midt i et for sent hop), skal man altid kunne nå at hoppe over den næste ting.
import hop from '../public/games/hop.js'
let ramt = 0, naaet = 0
for (let runde = 0; runde < 400; runde++) {
  const nix = () => {}, sfx = new Proxy({}, { get: () => nix }), p = { n: 'bagerst', score: 0 }, q = { n: 'forrest', score: 0 }
  const g = { W: 1280, H: 720, ctx: {}, players: [q, p], t: runde % 2 ? 0 : 45, left: 60, sfx, music: { start: nix }, buzz: nix, float: nix, burst: nix, rand: (a, b) => a + Math.random() * (b - a), pick: a => a[Math.random() * a.length | 0] }
  const spil = hop.create(g), nr = new Map(); let trykket = null
  while (g.left > 0) {
    const ting = spil.ting.filter(o => o.h); for (const o of ting) if (!nr.has(o)) nr.set(o, nr.size)
    for (const o of ting) {
      if (!o.set && [...o.ramt].includes(p)) { o.set = 1; ramt++ }
      if (o.over.has(p) && !o.talt) { o.talt = 1; if (nr.get(o) % 2 && !o.set) naaet++; else if (nr.get(o) % 2) { console.log('Kunne ikke nås ved', g.t.toFixed(1), 's'); process.exit(1) } }
      const fart = spil.fart * (o.e === '🐢' ? 1.08 : 1), tid = (o.x - p.x - 50) / fart
      // Hver anden rammes med vilje, halvdelen af gangene med et alt for sent hop. De andre skal nås. Den forreste hopper altid.
      if (o !== trykket && !o.over.has(p) && (nr.get(o) % 2 ? tid < .11 && tid > -.05 : nr.get(o) % 4 === 0 && tid < .01 && tid > -.05) && p.y <= 14) { trykket = o; spil.tryk(p) }
      const tq = (o.x - q.x - 50) / fart; if (tq < .11 && tq > 0) spil.tryk(q)
    }
    g.t += 1 / 60; g.left = 60 - g.t; spil.update(1 / 60)
  }
}
console.log(`ok: bagerste ramt ${ramt} gange, næste ting nået ${naaet} gange`)
