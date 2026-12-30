#!/usr/bin/env python3
"""Alle spil: én spiller starter alene, en anden hopper ind midt i det, og den første går ud igen. Må ikke give fejl."""
import json, os, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
her = pathlib.Path(__file__).resolve().parent.parent; U = 'http://127.0.0.1:8013/'
srv = subprocess.Popen(['node', str(her / 'server.js')], env={**os.environ, 'HOST': '127.0.0.1', 'PORT': '8013'}, stdout=subprocess.DEVNULL); time.sleep(.8)
try:
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=['--autoplay-policy=no-user-gesture-required'])
        for s in sys.argv[1:] or json.loads((her / 'public/games/index.json').read_text()):
            fejl = []; tv = b.new_page(viewport={'width': 960, 'height': 540}); tv.on('console', lambda m: m.type == 'error' and fejl.append(m.text)); tv.on('pageerror', lambda e: fejl.append(str(e))); tv.goto(U + 'tv?auto')
            def pad(n):
                c = b.new_context(has_touch=True); p = c.new_page(); p.on('pageerror', lambda e: fejl.append('pad ' + str(e))); p.goto(U); p.wait_for_selector('.dyr'); p.locator('.dyr:not([disabled])').nth(n).click(); p.wait_for_selector('.mig'); return c, p
            c1, p1 = pad(0); tv.evaluate(f"__tv.start('{s}')"); tv.wait_for_function("__tv.state==='spil'", timeout=15000); n = tv.evaluate('__tv.players.length'); tv.wait_for_timeout(3000)
            c2, p2 = pad(3); tv.wait_for_timeout(2500); med = tv.evaluate('__tv.players.length')
            tv.evaluate("(()=>{const p=__tv.players[0];__tv.players.splice(0,1);__tv.game.leave&&__tv.game.leave(p)})()"); tv.wait_for_timeout(2500)
            print(f"{s:10} alene={n} efter ind={med} tilstand={tv.evaluate('__tv.state')} {'FEJL ' + str(fejl[:2]) if fejl else 'ok'}", flush=True); c1.close(); c2.close(); tv.close(); time.sleep(.3)
        b.close()
finally: srv.terminate()
