#!/bin/bash
# Gør den nyeste udgave klar for tjenesten (mappen ROOT i .env). Tv og telefoner henter den selv, næste gang de er i menuen.
set -e
cd "$(dirname "$0")"; [ -f .env ] && . ./.env; ud=${ROOT:-~/.local/share/tv-spil}; mkdir -p "$ud"
for f in public/*.js public/games/*.js; do node --check "$f"; done
# Tv'et (Android 8) kender kun emojis til og med Emoji 5
python3 - <<'PY'
import glob, sys
nye = [(0x1F94D,0x1F94F),(0x1F96C,0x1F97F),(0x1F998,0x1F9BF),(0x1F9C1,0x1F9CF),(0x1F9E7,0x1F9FF),(0x1FA70,0x1FAFF),(0x1F6F9,0x1F6FF),(0x1F7E0,0x1F7EB)]
d = {(f, c) for f in ['public/tv.js'] + glob.glob('public/games/*.js') for c in open(f).read() if any(a <= ord(c) <= b for a, b in nye)}
if d: sys.exit(f'For nye emojis: {d}')
PY
# Versionen (package.json og public/udgave.json) skal stige, hver gang der er noget nyt
python3 - "$ud" <<'PY'
import json, pathlib, sys
tal = lambda f: tuple(map(int, json.loads(f.read_text())['version'].split('.')))
ny, ude = pathlib.Path('public/udgave.json'), pathlib.Path(sys.argv[1]) / 'udgave.json'
if tal(ny) != tal(pathlib.Path('package.json')): sys.exit('package.json og public/udgave.json er ikke enige. Brug npm version.')
aendret = any(not (u := pathlib.Path(sys.argv[1]) / f.relative_to('public')).exists() or u.read_bytes() != f.read_bytes() for f in pathlib.Path('public').rglob('*') if f.is_file())
if ude.exists() and aendret and tal(ny) <= tal(ude): sys.exit('Versionen er ikke steget. Brug klar.sh, eller npm version <patch|minor|major> --no-git-tag-version.')
PY
rsync -a --exclude version.json public/ "$ud/"
date +%s%N > "$ud/version.json"
echo "Publiceret v$(node -p 'require("./package.json").version'): $(tr -d '\n' < public/games/index.json)"
