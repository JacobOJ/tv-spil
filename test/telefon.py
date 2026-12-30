#!/usr/bin/env python3
"""Rigtig telefon-berøring i Tegn sammen: tegne, viske, to fingre, vende skærmen, skifte visning og gå hjem."""
import os, pathlib, subprocess, time
from playwright.sync_api import sync_playwright
her = pathlib.Path(__file__).resolve().parent.parent; U = 'http://127.0.0.1:8014/'; ud = '/tmp/shot/'; os.makedirs(ud, exist_ok=True)
srv = subprocess.Popen(['node', str(her / 'server.js')], env={**os.environ, 'HOST': '127.0.0.1', 'PORT': '8014'}, stdout=subprocess.DEVNULL); time.sleep(.8); fejl = []
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        tv = b.new_page(viewport={'width': 960, 'height': 540}); tv.on('console', lambda m: m.type == 'error' and fejl.append(m.text)); tv.goto(U + 'tv?auto')
        P = []
        for vp in ((412, 800), (1280, 752), (412, 800)):
            c = b.new_context(viewport={'width': vp[0], 'height': vp[1]}, has_touch=True, is_mobile=True); p = c.new_page(); p.on('pageerror', lambda e: fejl.append(str(e))); p.goto(U); p.wait_for_selector('.dyr'); p.locator('.dyr:not([disabled])').first.tap(); p.wait_for_selector('.spil'); P.append((p, c.new_cdp_session(p)))
        P[0][0].locator('.spil', has_text='Tegn sammen').tap(); P[0][0].locator('.start').tap(); tv.wait_for_function("__tv.state==='spil'", timeout=15000)
        def streg(i, pkt, farve=0):
            p, d = P[i]; p.locator('.farver button').nth(farve).tap(); r = p.locator('canvas.tegn').bounding_box(); q = [{'x': r['x'] + r['width'] * x, 'y': r['y'] + r['height'] * y} for x, y in pkt]
            d.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': [q[0]]}); [d.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': [k]}) for k in q[1:]]; d.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
        streg(0, [(.2, .8), (.2, .4), (.5, .15), (.8, .4), (.8, .8), (.2, .8)], 0); streg(1, [(.1, .9), (.4, .5), (.9, .9)], 3); streg(2, [(.1, .1), (.9, .9)], 4); streg(2, [(.4, .4), (.6, .6)], 9)
        P[0][0].wait_for_timeout(400); tv.screenshot(path=ud + 't1.png'); P[0][0].screenshot(path=ud + 'p1.png'); P[1][0].screenshot(path=ud + 'p2.png')
        P[0][0].set_viewport_size({'width': 800, 'height': 380}); P[0][0].wait_for_timeout(500); P[0][0].screenshot(path=ud + 'p3.png'); streg(0, [(.4, .6), (.6, .6)], 5)
        P[2][0].locator('.visning').tap(); tv.wait_for_timeout(1200); tv.screenshot(path=ud + 't2.png')
        P[0][0].locator('.hjem').tap(); P[0][0].wait_for_timeout(200); P[0][0].screenshot(path=ud + 'p4.png'); P[0][0].locator('.spoerg button').first.tap(); tv.wait_for_timeout(500); print('efter 🏠:', tv.evaluate('__tv.state'))
        # Husk melodien klaret af robotter alene
        t = b.new_page(); t.goto(U + 'tv?auto&bots=4'); t.evaluate("__tv.start('sang')"); t.wait_for_function("__tv.state==='slut'", timeout=150000); print('sang klaret'); b.close()
finally: srv.terminate()
print('FEJL', fejl) if fejl else print('ingen fejl')
