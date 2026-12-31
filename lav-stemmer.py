#!/usr/bin/env python3
"""Laver tv-spillenes danske stemme: teksterne i stemmer.json bliver til public/voice/<navn>.mp3 gennem Home Assistants oplæsning.
HA_URL og HA_TOKEN læses fra .env eller fra den fil, HA_ENV i .env peger på.
Laver kun dem, der er nye eller ændrede (husket i public/voice/tekster.json)."""
import json, os, pathlib, urllib.request
her = pathlib.Path(__file__).resolve().parent
laes = lambda f: dict(l.strip().split('=', 1) for l in open(os.path.expanduser(f)) if '=' in l and not l.startswith('#'))
env = laes(her / '.env'); env = {**(laes(env['HA_ENV']) if 'HA_ENV' in env else {}), **env}
base, tok = env['HA_URL'].strip('"\'').rstrip('/'), env['HA_TOKEN'].strip('"\'')
ud = her / 'public/voice'; husk = ud / 'tekster.json'
gamle = json.loads(husk.read_text()) if husk.exists() else {}
hdr = {'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json'}
for navn, tekst in json.loads((her / 'stemmer.json').read_text()).items():
    f = ud / f'{navn}.mp3'
    if gamle.get(navn) == tekst and f.exists(): continue
    body = json.dumps({'engine_id': 'tts.google_translate_en_com', 'message': tekst, 'language': 'da'}).encode()
    svar = json.load(urllib.request.urlopen(urllib.request.Request(base + '/api/tts_get_url', body, hdr), timeout=30))
    f.write_bytes(urllib.request.urlopen(base + svar['path'], timeout=30).read())
    gamle[navn] = tekst; husk.write_text(json.dumps(gamle, ensure_ascii=False, indent=1)); print(navn, f.stat().st_size)
