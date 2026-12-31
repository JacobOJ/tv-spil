#!/usr/bin/env python3
"""Tager billederne til README.md på en skjult testserver. Brug: readme-billeder.py <mappe> <spil[:sekunder]|menu> ...
En telefon og tre robotter spiller. For hvert spil gemmes tv'et som <spil>.jpg og telefonen som <spil>-telefon.jpg."""
import os, pathlib, random, subprocess, sys, time
from playwright.sync_api import sync_playwright
her = pathlib.Path(__file__).resolve().parent.parent; U = 'http://127.0.0.1:8015/'
ud = pathlib.Path(sys.argv[1]); ud.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(['node', str(her / 'server.js')], env={**os.environ, 'HOST': '127.0.0.1', 'PORT': '8015'}, stdout=subprocess.DEVNULL); time.sleep(.8)
def tegning(p):
    r = p.locator('canvas.tegn').bounding_box(); P = lambda x, y: (r['x'] + r['width'] * x, r['y'] + r['height'] * y)
    for streg in ([(.25, .8), (.25, .5), (.5, .25), (.75, .5), (.75, .8), (.25, .8)], [(.25, .5), (.75, .5)], [(.44, .8), (.44, .62), (.56, .62), (.56, .8)]):
        p.mouse.move(*P(*streg[0])); p.mouse.down()
        for q in streg[1:]: p.mouse.move(*P(*q), steps=12)
        p.mouse.up(); p.wait_for_timeout(150)
def leg(p):
    f, k = p.locator('.felt'), p.locator('.kaempe')
    try:
        if f.count():
            r = f.bounding_box(timeout=300); p.mouse.move(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); p.mouse.down()
            p.mouse.move(r['x'] + r['width'] * random.uniform(.2, .8), r['y'] + r['height'] * random.uniform(.2, .8), steps=3)
        if k.count(): k.nth(random.randrange(k.count())).click(timeout=300, force=True)
    except Exception: pass
    p.wait_for_timeout(250)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for a in sys.argv[2:]:
            s, _, t = a.partition(':'); gem = lambda p, n: p.screenshot(path=ud / f'{n}.jpg', type='jpeg', quality=85)
            tv = b.new_page(viewport={'width': 960, 'height': 540}, device_scale_factor=2); tv.goto(U + 'tv?bots=3&auto'); tv.wait_for_timeout(700)
            c = b.new_context(viewport={'width': 800, 'height': 412}, device_scale_factor=2, has_touch=True); p = c.new_page(); p.goto(U); p.wait_for_selector('.dyr')
            if s == 'menu': gem(p, 'vaelg-dyr')
            p.locator('.dyr').nth(0).click(); p.wait_for_selector('.mig'); p.wait_for_timeout(1500)
            if s != 'menu':
                tv.evaluate(f"__tv.start('{s}')"); tv.wait_for_function("__tv.state==='spil'", timeout=15000); t0 = time.time()
                if s == 'tegn': tegning(p)
                while time.time() - t0 < float(t or 12):
                    p.wait_for_timeout(250) if s == 'tegn' else leg(p)
            gem(tv, s); gem(p, s + '-telefon'); print(s, tv.evaluate('__tv.state'), flush=True); c.close(); tv.close(); time.sleep(.3)
        b.close()
finally: srv.terminate()
