"""Kleines Monitoring fuer das Dashboard: misst den Server, auf dem es laeuft, und schaltet auf Wunsch einen zweiten PC.

Liefert genau die Adressen, die dashboard.py unter "quelle" erwartet. Wer schon ein Monitoring hat, kann es statt
dieser Datei anbinden, die Felder stehen in docs/aufbau.md. Braucht nur psutil.
"""
import json, os, re, socket, subprocess, threading, time, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

import psutil

K = json.loads((Path(__file__).parent / "config.json").read_text()).get("messen", {})
DATEI = Path(os.environ.get("STATE_DIRECTORY", "/tmp")) / "verlauf.json"
PORT, TAKT, HALTEN = 11435, 120, 26 * 3600
GB = 1024 ** 3
sperre = threading.Lock()
try:
    verlauf = json.loads(DATEI.read_text())
except (OSError, ValueError):
    verlauf = []


def temperatur():
    s = psutil.sensors_temperatures() if hasattr(psutil, "sensors_temperatures") else {}
    for name in ("coretemp", "k10temp", "zenpower", "cpu_thermal", "acpitz"):
        if s.get(name):
            return max(x.current for x in s[name])
    return None


def messen():
    r, d = psutil.virtual_memory(), psutil.disk_usage("/")
    return {"t": int(time.time()), "temp": temperatur(), "cpu": psutil.cpu_percent(interval=0.5), "ram": r.percent, "ram_gb": round((r.total - r.available) / GB, 1),
            "ram_total_gb": round(r.total / GB, 1), "disk": d.percent, "disk_free_gb": round(d.free / GB, 1), "uptime_h": round((time.time() - psutil.boot_time()) / 3600, 1)}


def sammeln():
    while True:
        try:
            m = messen()
            with sperre:
                verlauf.append({k: m[k] for k in ("t", "temp", "cpu", "disk")})
                while verlauf and verlauf[0]["t"] < m["t"] - HALTEN:
                    verlauf.pop(0)
                neu = DATEI.with_suffix(".neu"); neu.write_text(json.dumps(verlauf)); neu.replace(DATEI)
        except Exception as e:
            print("Messung fehlgeschlagen:", repr(e), flush=True)
        time.sleep(TAKT)


def pc_an():
    """True oder False, None ohne eingerichteten PC."""
    p = K.get("pc") or {}
    if not p.get("ip"):
        return None
    try:
        socket.create_connection((p["ip"], p.get("port", 22)), timeout=1).close()
        return True
    except OSError:
        return False


def wecken():
    mac = bytes.fromhex(re.sub(r"[^0-9A-Fa-f]", "", (K.get("pc") or {}).get("mac", "")))
    if len(mac) != 6:
        return False
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        s.setsockopt(socket.SOL_SOCKET, socket.SO_BROADCAST, 1)
        s.sendto(b"\xff" * 6 + mac * 16, ("255.255.255.255", 9))
    return True


def ausschalten():
    b = (K.get("pc") or {}).get("aus")
    return bool(b) and subprocess.run(b, timeout=20, capture_output=True).returncode == 0


def naechstes_backup():
    if not K.get("backup_timer"):
        return None
    r = subprocess.run(["systemctl", "show", K["backup_timer"], "-p", "NextElapseUSecRealtime"], capture_output=True, text=True, timeout=10).stdout
    m = re.search(r"\d{4}-\d\d-\d\d \d\d:\d\d:\d\d", r)
    return int(time.mktime(time.strptime(m.group(0), "%Y-%m-%d %H:%M:%S"))) if m else None


def bereiche(m):
    def b(id_, name, probleme, gut):
        return {"id": id_, "name": name, "stufe": max((s for s, _ in probleme), key=("ok", "warn", "bad").index, default="ok"), "wert": ", ".join(t for _, t in probleme) or gut, "details": []}
    p = []
    if m["disk"] >= 80: p.append(("bad" if m["disk"] >= 92 else "warn", f"nur noch {m['disk_free_gb']:.0f} GB frei"))
    if m["ram"] >= 90: p.append(("warn", f"Speicher zu {m['ram']:.0f} % voll"))
    if (m["temp"] or 0) >= 90: p.append(("warn", f"zu heiss, {m['temp']:.0f} °C"))
    B = [b("server", "Server", p, "läuft")]
    if K.get("dienste"):
        weg = [d for d in K["dienste"] if subprocess.run(["systemctl", "is-active", "--quiet", d]).returncode]
        B.append(b("dienste", "Dienste", [("bad", d + " läuft nicht") for d in weg], "laufen"))
    an = pc_an()
    if an is not None:
        B.append(b("pc", "Gaming-PC", [], "an" if an else "aus"))
    return B


def bericht(stunden):
    m = messen(); B = bereiche(m); n = sum(x["stufe"] != "ok" for x in B)
    stufe = max((x["stufe"] for x in B), key=("ok", "warn", "bad").index)
    m["status"] = {"stufe": stufe, "satz": "Alles läuft" if not n else f"{n} Hinweis" + ("e" if n > 1 else ""), "naechstes_backup": naechstes_backup(), "bereiche": B}
    with sperre:
        return {"series": [x for x in verlauf if x["t"] > m["t"] - stunden * 3600], "report": {"now": m}}


def fragen(d):
    ki = K.get("ki") or {}
    if not ki.get("modell"):
        return "Dafür ist noch keine KI eingerichtet."
    q = json.dumps({"model": ki["modell"], "stream": False, "messages": [{"role": "system", "content": "Du bist Funke, der Helfer im Dashboard eines Heimservers. Antworte auf Deutsch, kurz und natürlich. Wenn du etwas nicht weisst, sag es."}] + d["messages"]}).encode()
    r = urllib.request.Request(ki["adresse"] + "/api/chat", q, {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(r, timeout=180))["message"]["content"]


class Dienst(BaseHTTPRequestHandler):
    def log_message(self, *a): pass

    def raus(self, d, code=200):
        b = json.dumps(d, ensure_ascii=False).encode()
        self.send_response(code); self.send_header("Content-Type", "application/json"); self.send_header("Content-Length", str(len(b))); self.end_headers(); self.wfile.write(b)

    def do_GET(self):
        p, _, q = self.path.partition("?")
        if p == "/api/monitor":
            s = re.search(r"hours=(\d+)", q); return self.raus(bericht(min(int(s.group(1)), 26) if s else 24))
        if p == "/api/pc":
            return self.raus({"host": pc_an()})
        self.raus({}, 404)

    def do_POST(self):
        d = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        try:
            if self.path == "/api/pc/wake": return self.raus({"ok": wecken()})
            if self.path == "/api/pc/shutdown": return self.raus({"ok": ausschalten()})
            if self.path == "/api/chat": return self.raus({"message": {"content": fragen(json.loads(d))}})
        except Exception as e:
            print(self.path, repr(e), flush=True); return self.raus({"ok": False}, 502)
        self.raus({}, 404)


if __name__ == "__main__":
    threading.Thread(target=sammeln, daemon=True).start()
    ThreadingHTTPServer(("127.0.0.1", PORT), Dienst).serve_forever()
