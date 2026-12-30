"""Prüft die Oberfläche mit Demo-Daten in Chrome- und Safari-Engine.

pip install playwright pillow && playwright install chromium webkit
python3 tests/oberflaeche.py [--bilder]      --bilder erneuert docs/bilder
"""
import io, os, subprocess, sys, time
from pathlib import Path
from playwright.sync_api import sync_playwright

H = Path(__file__).parent.parent; B = "http://127.0.0.1:8098"; gut = schlecht = 0
def ok(n, b, z=""):
    global gut, schlecht; gut += bool(b); schlecht += not b; print("OK  " if b else "FEHL", n, z)

demo = subprocess.Popen([sys.executable, str(H / "demo.py"), "8098"], stdout=subprocess.DEVNULL); time.sleep(1)
try:
    with sync_playwright() as pw:
        for name in ("chromium", "webkit"):
            b = getattr(pw, name).launch(); fehler = []
            def seite(w, h, q="", ua=None):
                c = b.new_context(viewport={"width": w, "height": h}, timezone_id="Europe/Zurich", locale="de-CH", **({"user_agent": ua} if ua else {}))
                p = c.new_page(); p.on("pageerror", lambda e: fehler.append(str(e))); p.goto(B + "/" + q); p.wait_for_timeout(700); return p
            p = seite(1440, 900); ok(name + ": Computer-Ansicht", not p.evaluate("istHandy()"))
            ok(name + ": Funke meldet sich selbst", p.is_visible("#wort"), p.inner_text("#wort").replace("\n", " | "))
            p.click("#boot")
            for q, soll in (("Läuft alles?", "Alles läuft"), ("ist der pc an?", "ist an"), ("Was steht an?", "Training"), ("Wie wird das Wetter?", "Draussen"), ("wie viel platz ist frei?", "24 GB"), ("starte kali", "Soll ich Kali starten"), ("übungs-vm starten", "die Übungs-VM"), ("öffne proxmox", "Proxmox"), ("Was lauft mein Bro", "Alles im grünen Bereich"), ("hey erzähl einen Witz", "Demo"), ("wetter", "°C, bedeckt"), ("Wer war der erste Mensch auf dem Mond?", "Demo")):
                p.fill("#frage input", q); p.press("#frage input", "Enter"); p.wait_for_function("!laufend"); p.wait_for_timeout(120)
                a = p.locator("#verlauf .er").last.inner_text(); ok(f"{name}: «{q}»", soll in a, "" if soll in a else a)
            p.keyboard.press("Escape"); ok(name + ": Escape schliesst Funke", not p.is_visible("#panel"))
            sw = p.locator("#schalter .sw").nth(2); sw.click(); p.wait_for_timeout(600); ok(name + ": VM starten", p.locator("#schalter .sw").nth(2).get_attribute("aria-checked") == "true")
            p.locator("#schalter .sw").nth(2).click(); p.wait_for_timeout(200); ok(name + ": Ausschalten fragt nach", "nochmals" in p.inner_text("#schalter"))
            p.locator("#schalter .sw").nth(2).click(); p.wait_for_timeout(600); ok(name + ": VM stoppen", p.locator("#schalter .sw").nth(2).get_attribute("aria-checked") == "false")
            p.click("#heute .mehr"); ok(name + ": Briefing öffnet", "Zahnarzt" in p.inner_text("#dialog")); p.keyboard.press("Escape")
            p.evaluate("zeitraffer()"); p.wait_for_function("document.querySelector('#satz').textContent==='Frühling'", timeout=15000); t = p.inner_text("#satz"); p.mouse.click(300, 300); p.wait_for_function("ZR===null", timeout=15000); ok(name + ": Zeitraffer", t == "Frühling" and p.evaluate("ZR===null"))
            for w, h in ((320, 450), (375, 553), (393, 852), (667, 331)):
                p = seite(w, h, ua="iPhone"); quer = p.evaluate("document.documentElement.scrollWidth>innerWidth"); ok(f"{name}: Handy {w}×{h}", p.evaluate("istHandy()") and not quer)
            for r in ("schalter", "apps", "funke"): p.click(f"[data-r={r}]"); p.wait_for_timeout(120)
            ok(name + ": Handy-Leiste", p.is_visible("#panel")); ok(name + ": keine Fehler im Skript", not fehler, fehler); b.close()
        if "--bilder" in sys.argv:
            from PIL import Image
            b = pw.chromium.launch(); Z = H / "docs/bilder"; Z.mkdir(exist_ok=True); ABEND = "?zeit=16.4&wetter=1"; STILL = ABEND + "&stumm=1"
            # Demo und Browser auf 16:24 Uhr stellen, damit Uhr, Termine und Meldungen zusammenpassen
            os.environ["TZ"] = "Europe/Zurich"; time.tzset(); l = time.localtime(); versatz = (16 * 60 + 24 - l.tm_hour * 60 - l.tm_min) * 60
            uhr = subprocess.Popen([sys.executable, str(H / "demo.py"), "8096"], stdout=subprocess.DEVNULL, env={**os.environ, "DEMO_VERSATZ": str(versatz)}); time.sleep(1)
            def bild(w, h, q, handy=False, scharf=1, daten=None):
                c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if handy else scharf, timezone_id="Europe/Zurich", locale="de-CH"); p = c.new_page()
                p.clock.install(time=time.time() + versatz)
                if daten: p.route("**/daten", daten)
                p.goto("http://127.0.0.1:8096/" + q + "&ansicht=" + ("handy" if handy else "gross")); p.wait_for_timeout(900); return p
            def stoerung(r):
                j = r.fetch().json(); j.update(stufe="warn", satz="1 Hinweis")
                for x in j["bereiche"]:
                    if x["id"] == "backups": x.update(stufe="warn", wert="Nachtlauf überfällig")
                r.fulfill(json=j)
            try:
                bild(1440, 900, ABEND).screenshot(path=str(Z / "computer-abend.png"))
                p = bild(1440, 900, STILL, scharf=1.5); p.locator("#apps").screenshot(path=str(Z / "computer-applications.png"))
                p.click("#filter [data-f=vm]"); p.wait_for_timeout(400); p.locator("#apps").screenshot(path=str(Z / "computer-filter.png"))
                bild(1440, 900, STILL, scharf=1.5).locator("#leiste").screenshot(path=str(Z / "computer-leiste.png"))
                bild(1440, 900, ABEND, daten=stoerung).screenshot(path=str(Z / "computer-stoerung.png"))
                p = bild(1440, 900, STILL); p.click("#boot"); p.wait_for_timeout(300)
                for q in ("Läuft alles?", "Wie wird das Wetter?", "starte kali"):
                    p.fill("#frage input", q); p.press("#frage input", "Enter"); p.wait_for_function("!laufend"); p.wait_for_timeout(250)
                p.evaluate("document.activeElement.blur()"); p.screenshot(path=str(Z / "computer-funke.png"))
                p = bild(1440, 900, STILL); p.click("#heute .mehr"); p.wait_for_timeout(400); p.screenshot(path=str(Z / "computer-briefing.png"))
                teile = {"handy": [], "jahreszeiten": []}
                for r in ("start", "schalter", "apps", "funke"):
                    p = bild(393, 800, STILL, True)
                    if r != "start": p.click(f"[data-r={r}]"); p.wait_for_timeout(300)
                    teile["handy"].append(p.screenshot())
                for q in ("?datum=2027-04-22&zeit=10&wetter=1", "?datum=2027-07-08&zeit=22.4&wetter=0", "?datum=2026-10-20&zeit=17&wetter=1", "?datum=2027-01-14&zeit=9&wetter=71"):
                    p = bild(960, 600, q + "&stumm=1"); p.add_style_tag(content="#unten{visibility:hidden}"); teile["jahreszeiten"].append(p.screenshot())
                for ziel, (mw, mh), spalten in (("handy", (393, 800), 4), ("jahreszeiten", (960, 600), 2)):
                    z = -(-len(teile[ziel]) // spalten); g = Image.new("RGB", (spalten * (mw + 12) - 12, z * (mh + 12) - 12), "white")
                    for i, x in enumerate(teile[ziel]): g.paste(Image.open(io.BytesIO(x)).convert("RGB").resize((mw, mh)), (i % spalten * (mw + 12), i // spalten * (mh + 12)))
                    g.save(Z / (ziel + ".png"))
                for f in Z.glob("*.png"): Image.open(f).convert("RGB").save(f, optimize=True)
            finally:
                uhr.terminate(); b.close()
finally:
    demo.terminate()
print(f"\n{gut} gut, {schlecht} schlecht"); sys.exit(bool(schlecht))
