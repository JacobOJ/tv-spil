#!/usr/bin/env python3
"""Prøver et spil i en skjult browser med robotter og rigtige telefon-sider. Brug: proev.py <spil> [robotter] [sekunder,til,billede]
Kører på sin egen server (port 8011), så et igangværende spil ikke bliver forstyrret."""
import os, pathlib, random, subprocess, sys, time
from playwright.sync_api import sync_playwright
her = pathlib.Path(__file__).resolve().parent.parent
spil = sys.argv[1]; bots = sys.argv[2] if len(sys.argv) > 2 else '2'
tider = [float(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '4,12').split(',')]
ud = pathlib.Path('/tmp/shot'); ud.mkdir(exist_ok=True)
srv = subprocess.Popen(['node', str(her / 'server.js')], env={**os.environ, 'HOST': '127.0.0.1', 'PORT': '8011'})
time.sleep(.8); fejl = []
def lyt(p, navn):
    p.on('pageerror', lambda e: fejl.append(f'{navn}: {e}')); p.on('console', lambda m: m.type == 'error' and 'ws://' not in m.text and fejl.append(f'{navn}: {m.text}'))
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        tv = b.new_page(viewport={'width': 960, 'height': 540}); lyt(tv, 'tv'); tv.goto(f'http://127.0.0.1:8011/tv?bots={bots}&auto'); tv.wait_for_timeout(700)
        pads = []
        for vp in ({'width': 1280, 'height': 800}, {'width': 412, 'height': 800}):
            c = b.new_context(viewport=vp, has_touch=True); p = c.new_page(); lyt(p, 'pad'); p.goto('http://127.0.0.1:8011/'); p.wait_for_selector('.dyr'); pads.append(p)
        pads[0].locator('.dyr').nth(0).click(); pads[1].wait_for_timeout(200); pads[1].locator('.dyr:not([disabled])').nth(0).click(); pads[0].wait_for_timeout(300)
        if spil == 'menu': tv.screenshot(path=ud / 'tv-menu.png'); [p.screenshot(path=ud / f'pad-menu{i}.png') for i, p in enumerate(pads)]
        else:
            pads[0].locator('.spil', has_text=tv.evaluate(f"__tv.spil.find(s=>s.id==='{spil}').navn")).first.click(); pads[0].locator('.start').click()
            tv.wait_for_function("__tv.state==='spil'", timeout=15000); t0 = time.time(); pads[0].wait_for_timeout(200)
            for i, p in enumerate(pads): p.screenshot(path=ud / f'pad{i}.png')
            maks = float(os.environ.get('MAKS', '150')); taget = 0
            while time.time() - t0 < maks and tv.evaluate('__tv.state') == 'spil':
                for p in pads:
                    k = p.locator('.kaempe'); f = p.locator('.felt'); n = k.count()
                    try:
                        if f.count():
                            r = f.bounding_box(timeout=300); x = r['x'] + r['width'] * random.uniform(.2, .8); y = r['y'] + r['height'] * random.uniform(.2, .8)
                            p.mouse.move(r['x'] + r['width'] / 2, r['y'] + r['height'] / 2); p.mouse.down(); p.mouse.move(x, y, steps=3); p.wait_for_timeout(120)
                            if random.random() < .4: p.mouse.up()
                        if n: k.nth(random.randrange(n)).click(timeout=300, force=True)
                    except Exception: pass
                if taget < len(tider) and time.time() - t0 > tider[taget]: tv.screenshot(path=ud / f'{spil}-{taget}.png'); taget += 1
            print('tilstand', tv.evaluate('__tv.state'), 'efter', round(time.time() - t0), 's; point', tv.evaluate('__tv.players.map(p=>p.e+p.score).join(" ")'))
            tv.wait_for_timeout(2500); tv.screenshot(path=ud / f'{spil}-slut.png')
        b.close()
finally: srv.terminate()
print('FEJL:' if fejl else 'ingen fejl', *dict.fromkeys(fejl), sep='\n')
sys.exit(1 if fejl else 0)
