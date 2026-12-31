# Spil på tv

45 små spil til fjernsynet, hvor telefoner og tablets er controllere. Lavet, så selv små børn kan være med.

- **Man skal ikke kunne læse**: billeder, store knapper og en dansk stemme.
- **Ingen forskel på spillerne**: alle spiller på samme vilkår.
- **Med og mod hinanden**: ingen ryger ud undervejs, og alle kommer på podiet.
- **Ingen app på telefonen**: scan koden på fjernsynet, og vælg et dyr.
- Er man alene, spiller en robot med.

## Sådan bruges det
Åbn `http://<serverens adresse>:8010/tv` på fjernsynet, scan koden med telefonen, vælg dyr, vælg spil, og tryk ▶. Alt foregår på hjemmenettet.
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
- `app/`: valgfri app til Android-tv, en tom browser i fuld skærm.
- `stemmer.json`: det, stemmen siger. `lav-stemmer.py` laver det til lyd gennem Home Assistant.
- `test/`: prøver spillene i en skjult browser med robotter og telefon-sider.

Versionsnummeret står på spiloversigten og følger [semantisk versionering](https://semver.org/lang/da/).
