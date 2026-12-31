# Spil på tv

45 små spil til fjernsynet, hvor telefoner og tablets er controllere. Lavet, så selv små børn kan være med.

- **Man skal ikke kunne læse**: billeder, store knapper og en dansk stemme.
- **Ingen forskel på spillerne**: alle spiller på samme vilkår.
- **Med og mod hinanden**: ingen ryger ud undervejs, og alle kommer på podiet.
- **Ingen app på telefonen**: scan koden på fjernsynet, og vælg et dyr.
- Er man alene, spiller en robot med.

![Spiloversigten på fjernsynet](docs/billeder/menu.jpg)

## Nogle af spillene
<table>
<tr><td width="33%" align="center"><img src="docs/billeder/dyreraes.jpg" alt="Dyreræs" width="100%"><br><b>Dyreræs</b></td><td width="33%" align="center"><img src="docs/billeder/maler.jpg" alt="Malerkrig" width="100%"><br><b>Malerkrig</b></td><td width="33%" align="center"><img src="docs/billeder/fodbold.jpg" alt="Fodbold" width="100%"><br><b>Fodbold</b></td></tr>
<tr><td width="33%" align="center"><img src="docs/billeder/hop.jpg" alt="Hoppebanen" width="100%"><br><b>Hoppebanen</b></td><td width="33%" align="center"><img src="docs/billeder/racer.jpg" alt="Racerbiler" width="100%"><br><b>Racerbiler</b></td><td width="33%" align="center"><img src="docs/billeder/taarn.jpg" alt="Byg et tårn" width="100%"><br><b>Byg et tårn</b></td></tr>
<tr><td width="33%" align="center"><img src="docs/billeder/brand.jpg" alt="Brandbilen" width="100%"><br><b>Brandbilen</b></td><td width="33%" align="center"><img src="docs/billeder/tegn.jpg" alt="Tegn sammen" width="100%"><br><b>Tegn sammen</b></td><td width="33%" align="center"><img src="docs/billeder/fisk.jpg" alt="Fisketur" width="100%"><br><b>Fisketur</b></td></tr>
</table>

## På telefonen
<table>
<tr><td width="33%" align="center"><img src="docs/billeder/vaelg-dyr.jpg" alt="Vælg et dyr" width="100%"><br><b>Vælg et dyr</b></td><td width="33%" align="center"><img src="docs/billeder/maler-telefon.jpg" alt="Styr med fingeren" width="100%"><br><b>Styr med fingeren</b></td><td width="33%" align="center"><img src="docs/billeder/tegn-telefon.jpg" alt="Tegn" width="100%"><br><b>Tegn</b></td></tr>
</table>

## Sådan bruges det
**Med Chromecast** (også indbygget i fjernsynet): bed Claude Code på serveren om at vise spillene. Den finder jeres Chromecasts og spørger, hvilken en det skal være. Uden Claude: `node cast.js` viser dem, og `node cast.js "<navn>"` åbner spillene.
**Uden Chromecast**: åbn `http://<serverens adresse>:8010/tv` i fjernsynets browser.

Scan koden med telefonen, vælg dyr, vælg spil, og tryk ▶. Alt foregår på hjemmenettet.
Tryk på 🏠 og derefter på det store 🏠 for at stoppe spillet og gå til menuen (▶️ spiller videre). Tryk på sit eget dyr i menuen for at skifte dyr. Fjernbetjeningen virker også i menuen (pile, OK, tilbage).

## Kom i gang
Kræver [Node](https://nodejs.org) (kører på 26).
```
npm ci
node server.js
```
Serveren skriver adressen. Åbn den på telefonen, og åbn den med `/tv` bagefter på fjernsynet. Med `/tv?bots=4` spiller fire robotter med.
Skal det køre fast på en maskine, så se `AGENTS.md`.

## Sådan er det bygget
- `server.js`: sender siderne ud og beskeder mellem tv og telefoner. Selve spillet kører på fjernsynet.
- `public/tv.js`: spillemaskinen. `public/pad.js`: telefonens side. `public/games/`: ét spil pr. fil, se `LAESMIG.md` der.
- `cast.js`: finder Chromecasts på hjemmenettet og åbner spillene på dem.
- `app/`: valgfri app til Android-tv, en tom browser i fuld skærm.
- `stemmer.json`: det, stemmen siger. `lav-stemmer.py` laver det til lyd gennem Home Assistant.
- `test/`: prøver spillene i en skjult browser med robotter og telefon-sider.

Versionsnummeret står på spiloversigten og følger [semantisk versionering](https://semver.org/lang/da/).
