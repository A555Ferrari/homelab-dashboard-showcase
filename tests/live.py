"""Volltest gegen das laufende Dashboard, von einem Gerät im Tailnet aus.

python3 tests/live.py https://SERVER.TAILNET.ts.net:8447               nur lesen
python3 tests/live.py https://SERVER.TAILNET.ts.net:8447 --schalten    startet und stoppt VMs, die gerade aus sind
python3 tests/live.py https://SERVER.TAILNET.ts.net:8447 --pc          schaltet den Gaming-PC ein und wieder aus
"""
import json, re, subprocess, sys, time
B = sys.argv[1].rstrip("/"); gut = schlecht = 0
def curl(pfad, *a, t=30):
    r = subprocess.run(["curl", "-s", "-k", "-m", str(t), "-w", "\n%{http_code}", *a, pfad if pfad.startswith("http") else B + pfad], capture_output=True, text=True).stdout
    k, _, c = r.rpartition("\n"); return int(c or 0), k
def ok(n, b, z=""):
    global gut, schlecht; gut += bool(b); schlecht += not b; print("OK  " if b else "FEHL", n, z, flush=True)
def post(p, d=None, h=B, t=200):
    a = ["-X", "POST"] + (["-H", "Origin: " + h] if h else []) + (["-H", "Content-Type: application/json", "-d", json.dumps(d)] if d else [])
    c, k = curl(p, *a, t=t)
    try: return c, json.loads(k)
    except ValueError: return c, {"text": k[:80]}
def daten(): time.sleep(5.2); return json.loads(curl("/daten")[1])
def warte(f, s):
    e = time.time() + s
    while time.time() < e:
        if f(daten()): return True
    return False
c, seite = curl("/"); ok("Seite", c == 200 and "Funke" in seite)
for p in ("/figtree.woff2", "/icon.png"):
    r = subprocess.run(["curl", "-s", "-o", "/dev/null", "-w", "%{http_code}", B + p], capture_output=True, text=True).stdout; ok("Datei " + p, r == "200")
d = daten()
ok("Messwerte frisch", time.time() - d["t"] < 240, f"{time.time()-d['t']:.0f} s alt")
ok("Werte vollständig", all(d[k] is not None for k in ("temp", "cpu", "ram_gb", "frei", "disk", "vms")), f"{d['temp']} °C, {d['frei']} GB frei")
ok("Kurve", len(d["kurve"]) > 4, f"{len(d['kurve'])} Punkte")
ok("Wetter", d["wetter"] and len(d["wetter"]["regen"]) > 10, d["wetter"] and f"{d['wetter']['temp']} °C")
ok("Meldungen", isinstance(d["meld"], list), len(d["meld"]))
print("     Zustand:", d["satz"], [b["name"] for b in d["bereiche"] if b["stufe"] != "ok"])
K = json.loads(re.search(r"const K=(\{.*?\});\n", seite).group(1))
for a in K["apps"]:
    if a.get("u"): c, _ = curl(a["u"], "-L", "-o", "/dev/null", t=15); ok("Link " + a["n"], c in (200, 401), c)
VM = [a for a in K["apps"] if a.get("vm")]
ok("Fremde Herkunft abgewiesen", post("/pc/an", h="https://boese.example")[0] == 403); ok("Ohne Herkunft abgewiesen", post(f"/vm/{VM[0]['vm']}/start", h=None)[0] == 403)
ok("Unbekannte VM abgewiesen", post("/vm/999/start")[0] == 404); ok("Konsole antwortet", all(curl(f"/konsole/{a['vm']}")[0] in (200, 302) for a in VM)); ok("Konsole fremde VM gesperrt", curl("/konsole/999")[0] == 404)
c, r = post("/funke", {"frage": "Wie viele Tage hat ein Schaltjahr? Antworte kurz."}); ok("Funke fragt die KI", c == 200 and "366" in r["text"], r["text"][:90])
if "--schalten" in sys.argv:
    for a in VM:
        v, n = str(a["vm"]), a["n"]
        if d["vms"].get(v) != "stopped": print("     ", n, "läuft schon oder fehlt, bleibt unberührt"); continue
        c, r = post(f"/vm/{v}/start"); ok(n + " startet", c == 200 and warte(lambda x: x["vms"][v] == "running", 40), r.get("text", ""))
        frei = [x for x in VM if daten()["vms"].get(str(x["vm"])) == "stopped"]
        if frei and list(daten()["vms"].values()).count("running") >= 2: c, r = post(f"/vm/{frei[0]['vm']}/start"); ok("Eine VM zu viel wird verweigert", c == 409, r["text"])
        c, r = post(f"/vm/{v}/stop"); ok(n + " stoppt", c == 200 and warte(lambda x: x["vms"][v] == "stopped", a.get("frist", 10) + 60), r.get("text", ""))
if "--pc" in sys.argv and d["pc"] is False:
    t = time.time(); c, r = post("/pc/an"); ok("Gaming-PC geht an", c == 200 and warte(lambda x: x["pc"], 200), f"{time.time()-t:.0f} s")
    time.sleep(30); t = time.time(); c, r = post("/pc/aus"); ok("Gaming-PC geht aus", c == 200 and warte(lambda x: x["pc"] is False, 150), f"{time.time()-t:.0f} s")
print(f"\n{gut} gut, {schlecht} schlecht")
sys.exit(bool(schlecht))
