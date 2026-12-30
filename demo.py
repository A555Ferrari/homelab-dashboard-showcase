#!/usr/bin/env python3
"""Dashboard mit erfundenen Daten ausprobieren, ohne Server: python3 demo.py, dann http://127.0.0.1:8099 öffnen."""
import json, math, os, random, sys, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

H = Path(__file__).parent
VERSATZ = float(os.environ.get("DEMO_VERSATZ", 0))          # für Bilder: die Demo läuft zu einer anderen Uhrzeit
jetzt = lambda: time.time() + VERSATZ
K = json.loads((H / "server/config.beispiel.json").read_text())
an = {"101": False, "102": False, "103": True}; pc = [jetzt() - 7500]


def daten():
    t = jetzt(); r = random.Random(7); kurve = []
    for i in range(240):
        s = t - 86400 + i * 360; temp = 50 + 3 * math.sin(i / 19) + r.random() * 4
        for m, h, b in ((38, 26, 1.6), (120, 9, 5), (176, 14, 4), (210, 21, 3), (228, 17, 2.5)):
            temp += h * math.exp(-((i - m) / b) ** 2)
        kurve.append([int(s), round(temp, 1), round(14 + temp / 9, 1)])
    ok = lambda i, n, w: {"id": i, "name": n, "stufe": "ok", "wert": w, "details": [], "seit": None}
    b = [ok("jarvis", "JARVIS", "läuft"), ok("server", "Server", "läuft seit 5 Tagen"), ok("backups", "Backups", "heute 03:45"), ok("internet", "Internet", "stabil"),
         ok("pc", "Gaming-PC", f"an seit {int((t - pc[0]) // 3600)} Std." if pc[0] and t - pc[0] > 3600 else "an" if pc[0] else "aus")]
    tag = time.localtime(t); mitternacht = t - tag.tm_hour * 3600 - tag.tm_min * 60 - tag.tm_sec; bald = time.strftime("%H:%M", time.localtime(t + 2700)); ende = time.strftime("%H:%M", time.localtime(t + 6300))
    brief = f"Guten Morgen.\n\nWetter\nleichter Regen, 4 bis 9 °C\n\nHeute\n• {bald}-{ende} Training [Privat]\n• 23:00-23:30 Müll rausstellen\n\nMorgen\n• 08:00-09:00 Zahnarzt\n\nMails (3 ungelesen, letzte 2 Tage)\n• Beispiel: Hallo\n\nNews Schweiz\n• Beispielschlagzeile\n\nSystem\nalles in Ordnung"
    return {"t": int(t), "stufe": "ok", "satz": "Alles läuft", "bereiche": b, "an_h": 121, "cpu": 18, "temp": 53, "ram_gb": 9.4, "ram_total": 31.2, "ram": 30, "frei": 24, "disk": 74, "disk_alt": 69, "backup": int(mitternacht + 86400 + 13500),
            "vms": {k: "running" if v else "stopped" for k, v in an.items()}, "pc": bool(pc[0]), "kurve": kurve,
            "wetter": {"temp": 6.3, "code": 3, "wolken": 90, "tage": [[4, 9, 61], [0, 8, 3]], "regen": [[int(t // 3600 * 3600 + 3600 * i), .6 if 3 <= i < 6 else 0, 70 if 3 <= i < 6 else 5] for i in range(18)]},
            "brief": {"id": "b", "t": int(mitternacht + min(25200, t - mitternacht)), "titel": "Briefing", "text": brief, "link": ""},
            "meld": [{"id": "1", "t": int(t - 1500), "titel": "JARVIS", "text": "Der Gaming-PC läuft seit 2 Stunden. Soll er aus, Sir?", "link": ""}, {"id": "2", "t": int(t - 9000), "titel": "Backup", "text": "Backup fertig, alles in Ordnung.", "link": ""}]}


class S(BaseHTTPRequestHandler):
    def log_message(self, *a): pass
    def raus(self, b, typ="application/json", code=200):
        b = b if isinstance(b, bytes) else json.dumps(b).encode()
        self.send_response(code); self.send_header("Content-Type", typ); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)
    def do_GET(self):
        p = self.path.split("?")[0]
        if p == "/": return self.raus((H / "web/index.html").read_text().replace("/*CONFIG*/null", json.dumps({"ort": K["ort"], "apps": K["apps"]}), 1).encode(), "text/html; charset=utf-8")
        if p == "/daten": return self.raus(daten())
        if p in ("/figtree.woff2", "/icon.png"): return self.raus((H / "web" / p[1:]).read_bytes(), "font/woff2" if "woff2" in p else "image/png")
        self.raus({"text": "Gibt es in der Demo nicht"}, code=404)
    def do_POST(self):
        t = self.path.strip("/").split("/"); self.rfile.read(int(self.headers.get("Content-Length") or 0))
        if t[0] == "vm":
            if t[2] == "start" and sum(an.values()) >= 2: return self.raus({"ok": False, "text": "Es laufen schon zwei. Stoppe zuerst eine."}, code=409)
            an[t[1]] = t[2] == "start"
        elif t[0] == "pc": pc[0] = jetzt() if t[1] == "an" else 0
        elif t[0] == "funke": time.sleep(.4); return self.raus({"ok": True, "text": "In der Demo ist keine KI angeschlossen. Am echten Server antwortet hier JARVIS oder ein Modell in Ollama."})
        self.raus({"ok": True, "text": ""})


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8099
    print(f"Demo läuft: http://127.0.0.1:{port}"); ThreadingHTTPServer(("127.0.0.1", port), S).serve_forever()
