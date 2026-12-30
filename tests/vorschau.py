"""Prüft die Live-Vorschau: python3 tests/vorschau.py [ADRESSE]. Ohne Adresse baut es _site/ und prüft das."""
import functools, subprocess, sys, threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from playwright.sync_api import sync_playwright

H = Path(__file__).parent.parent; gut = schlecht = 0
def ok(n, b, z=""):
    global gut, schlecht; gut += bool(b); schlecht += not b; print("OK  " if b else "FEHL", n, z)

if len(sys.argv) > 1: B = sys.argv[1]
else:
    subprocess.run([sys.executable, str(H / "vorschau.py")], check=True)
    class Still(SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    s = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Still, directory=str(H / "_site"))); threading.Thread(target=s.serve_forever, daemon=True).start()
    B = f"http://127.0.0.1:{s.server_port}/"
with sync_playwright() as pw:
    for name in ("chromium", "webkit"):
        b = getattr(pw, name).launch()
        for art, w, h in (("Computer", 1440, 900), ("Handy", 390, 844)):
            c = b.new_context(viewport={"width": w, "height": h}, timezone_id="Europe/Zurich", locale="de-CH"); p = c.new_page(); f = []; n = f"{name} {art}: "
            p.on("pageerror", lambda e: f.append(str(e))); p.on("response", lambda r: r.status >= 400 and f.append(f"{r.status} {r.url}")); p.on("request", lambda r: r.url.startswith((B, "data:", "blob:")) or f.append("fremd " + r.url))
            p.goto(B); p.wait_for_function("D&&D.vms"); p.wait_for_timeout(600)
            ok(n + "zeigt Alles läuft", "Alles läuft" in p.inner_text("#satz")); ok(n + "Schrift geladen", p.evaluate("document.fonts.check('16px Figtree')"))
            if art == "Handy": p.click('#reiter [data-r="schalter"]')
            sw = p.locator("#schalter .sw"); sw.nth(1).click(); p.wait_for_function("D.vms[101]==='running'"); ok(n + "VM starten", True)
            p.evaluate("schalte('x',{url:'/vm/102/start'},true)"); p.wait_for_timeout(700); ok(n + "dritte VM abgelehnt", "schon zwei" in p.inner_text("#meldung"))
            if art == "Handy": p.click('#reiter [data-r="funke"]')
            else:
                with c.expect_page() as neu: p.click("#raster a >> nth=0")
                ok(n + "Karte öffnet die Demo in neuem Tab", "jarvis-showcase/demo" in neu.value.url or "chrome-error" in neu.value.url, neu.value.url); neu.value.close()
                ok(n + "alle Ziele echt", all(u.startswith(("https://github.com/", "https://a555ferrari.github.io/")) for u in p.eval_on_selector_all("a[target=_blank]", "l=>l.map(a=>a.href)")))
                p.click("#heute .mehr"); ok(n + "Briefing vollständig", p.locator("#inhalt h3").count() == 7, p.locator("#inhalt h3").all_inner_texts()); p.keyboard.press("Escape"); p.click("#boot")
            for q, soll in (("Was steht an?", "Training"), ("Erzähl einen Witz über Server", "keine KI")):
                p.fill("#frage input", q); p.press("#frage input", "Enter"); p.wait_for_function("!laufend"); p.wait_for_timeout(150); ok(n + "«" + q + "»", soll in p.locator("#verlauf .er").last.inner_text())
            ok(n + "keine Fehler, nichts Fremdes geladen", not f, f or ""); c.close()
        b.close()
print(gut, "gut,", schlecht, "schlecht"); sys.exit(bool(schlecht))
