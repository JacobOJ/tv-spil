# Sådan er et spil bygget
Én fil pr. spil, og spillets id står i `index.json` (rækkefølgen i menuen). Lærredet er altid 1280 × 720.

`export default { navn, ikon, farve, mod, tid, pad, bot, create(g) }`
- `mod: true` = mod hinanden (`p.score` afgør pladserne). Ellers samarbejde: sæt `g.progress` (0-1) og `g.stars` (1-3).
- `tid` = sekunder. Uden tid kalder spillet selv `g.finish()`.
- `pad` = hvad telefonen viser: `{t:'tryk',i}`, `{t:'pind',b?}`, `{t:'traek'}`, `{t:'knapper',k:[{id,i,c}]}`, `{t:'tegn',f} (kvadratisk papir)`, `{t:'ingen',i}`. `g.pad(p, spec)` skifter for én spiller.
- `create(g)` giver `{ update(dt), draw(dt), tryk(p,id), slip(p,id), streg(p,farve,punkter), join(p), leave(p) }`. Spillerens styring ligger i `p.inp` (`x`,`y` -1..1, `v` 0..1, `a` knap holdt).
- `bot(p, dt, g, game, tryk)` styrer robotten, der er med, når man er alene. Bruges også til test (`/tv?bots=4`).
- Kun emojis, som Android 8 kender (til og med Emoji 5), ellers viser tv'et en tom firkant.
- Stemmen: tekster i `stemmer.json`, laves til lyd med `lav-stemmer.py`.
