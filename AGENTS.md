# Spil på tv: til agenter

45 små spil i en browser på fjernsynet, med telefoner og tablets på hjemmenettet som controllere. Små børn skal kunne være med.
**Læs først `README.md`.** Skal du lave eller ændre et spil, så læs også `public/games/LAESMIG.md`.

## Regler
- **Repoet er offentligt. Intet personligt må i filer, commits eller billeder**: ingen IP-adresser, navne, mailadresser, brugernavne, mapper, enheder eller oplysninger om et bestemt hjem. Den slags hører til i `.env`, som ikke er i git. `.env.example` viser, hvad der kan stå.
- Commit med en `noreply`-adresse. Tjek `git config user.email`, før du committer i en ny kopi.
- Commit-beskeder i letlæseligt dansk: titlen siger, hvad ændringen betyder for dem, der spiller.
- **Versionen stiger, hver gang der laves noget**, også små ting. Vælg selv trinnet: `patch` = rettelser, justeringer og vejledning, `minor` = nyt spil eller noget nyt, man kan, `major` = noget, der før virkede, skal nu gøres på en anden måde. Brug `klar.sh`, så sker det af sig selv.
- Spillet må ikke kræve, at man kan læse, og ingen spiller får særlig hjælp.
- Kun emojis til og med Emoji 5. Ældre fjernsyn viser ellers en tom firkant. `publicer.sh` stopper ved de nyere, den kender.
- Tjek, at ingen spiller, før du genstarter tjenesten.
- Se selv på billederne fra testen, før du kalder et spil færdigt.
- Åbne opgaver står i `TODO.md`. Hold den opdateret.

## Prøv det lokalt
```
npm ci
HOST=127.0.0.1 PORT=8012 node server.js
```
Åbn `http://127.0.0.1:8012/tv?bots=4` som tv og `http://127.0.0.1:8012/` som telefon. Uden `ROOT` vises filerne direkte fra `public/`.
`HOST` er både den adresse, serveren lytter på, og den, QR-koden peger på. Uden `HOST` vælger serveren selv maskinens adresse på hjemmenettet. Testene bruger portene 8011 og 8013-8015.

## Sæt det op fast
1. `npm ci`, og kopiér `.env.example` til `.env`, og ret den.
2. Kør `./publicer.sh`. Tjenesten viser kopien i `ROOT`, ikke selve repoet, så den skal findes først.
3. Kopiér `tv-spil.service.example` til `/etc/systemd/system/tv-spil.service`, ret bruger og mappe, og kør `sudo systemctl daemon-reload && sudo systemctl enable --now tv-spil`.
4. Tjek: `systemctl status tv-spil`, og åbn `/tv` på serverens adresse.

Derudover bruges:
- **Test**: Python med Playwright og Chromium (`PYTHON` i `.env`) og `ffmpeg` til samlede billeder.
- **Nye stemmer**: Home Assistant (`HA_URL` og `HA_TOKEN`). De færdige lydfiler er i git, så det kræves kun for nye eller ændrede tekster.
- **Android-appen** (valgfri): JDK og Android SDK. `app/byg.sh` sætter adressen fra `.env` ind og lægger appen i `/tmp/tv-spil.apk`. Gem nøglen (`KEYSTORE`): uden den skal appen afinstalleres, før en ny kan lægges ind.

## Vis spillene på en Chromecast
Når brugeren vil have spillene på fjernsynet, så gør sådan her fra den maskine, serveren kører på:
1. Tjek, at serveren kører (`systemctl status tv-spil`, eller start den).
2. Kør `node cast.js`. Den finder alle Chromecasts med skærm på hjemmenettet (også fjernsyn med Chromecast indbygget) og viser, om de er ledige.
3. **Spørg brugeren, hvilken en af dem spillene skal vises på**, også hvis der kun er én. Er den valgte i gang med noget, så sig det, for det bliver afbrudt.
4. Kør `node cast.js "<navn>"`. Spillene er fremme efter 10-15 sekunder. Bed brugeren scanne koden på skærmen med telefonen.
5. Når de er færdige: `node cast.js "<navn>" stop`.

Navnene hører til et bestemt hjem, så skriv dem ikke i filer eller commits. Mangler fjernsynet på listen, er det som regel slukket eller på et andet netværk.
Kræver internet: siden åbnes gennem den åbne modtager-app DashCast. Skærmen skal kunne nå serverens adresse (`HOST`).
Koden er skrevet, så ældre Chromecasts kan være med: undgå `await` yderst i filerne i `public/`, og `?.`, `??` og anden syntaks fra efter Chrome 70 i `public/tv.js` og `public/games/`.

## Lav noget om
`python` er den, `PYTHON` i `.env` peger på.
1. Nyt spil: skriv `public/games/<id>.js`, og kør `test/nyt.sh <id> "<navn>" "<forklaring>"`. Den laver stemmen, sætter spillet på listen, prøver det og lægger et billede i `/tmp/shot/<id>.png`.
2. Ændret spil: `python test/proev.py <id>`. Billederne lander i `/tmp/shot/`. For Hoppebanen også `node test/hop.mjs`.
3. `python test/alle.py <id>`: alene, ind og ud midt i spillet. Uden id prøves alle spil (ca. 12 min.).
4. Er tegning eller berøring på telefonen ændret: `python test/telefon.py`.
5. Billederne i `README.md`: `python test/readme-billeder.py /tmp/billeder menu hop:9 …`, og læg de gode i `docs/billeder/`. De tages på en testserver, så der ikke står en rigtig adresse på dem.
6. `./klar.sh <patch|minor|major> "<commit-titel>" ["<uddybning>"]` prøver menuen, hæver versionen, udgiver, committer **alt** i mappen og pusher. Tjek `git status` og `git diff` for personlige oplysninger først. Den stopper, hvis en værdi fra `.env` eller en rigtig mailadresse er på vej med.

Tv og telefoner henter selv det nye, når de er i menuen, aldrig midt i et spil. Er `server.js` ændret, skal tjenesten genstartes: `sudo systemctl restart tv-spil`.
Fejl og billeder pr. sekund fra fjernsynet: `journalctl -u tv-spil`.

## Git
Repoet bruger SHA-256. `git clone` klarer det selv, men et nyt lokalt repo skal laves med `git init --object-format=sha256`.
