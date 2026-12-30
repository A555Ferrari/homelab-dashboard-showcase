#!/usr/bin/env python3
"""Dashboard fuer einen Proxmox-Heimserver: Uebersicht, Schalter, VM-Konsolen und Funke.

- Misst nichts selbst. Alle Werte kommen vom Monitoring (config.json: "quelle").
- Das Proxmox-Token darf nur Status, Konsole, Start und Stopp der VMs aus config.json.
  Der Schluessel bleibt auf dem Server (systemd LoadCredential), der Browser bekommt ihn nie.
- Erreichbar nur ueber "tailscale serve". Tailscale nennt den angemeldeten Benutzer im Kopf der Anfrage,
  andere Konten und Geraete ohne Konto bekommen 403.
"""
import asyncio, json, os, ssl, subprocess, time
from pathlib import Path
from urllib.parse import quote, urlencode

import httpx, uvicorn, websockets
from fastapi import FastAPI, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, HTMLResponse, JSONResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles

HIER = Path(__file__).parent
WEB = HIER.parent / "web"
CRED = Path(os.environ["CREDENTIALS_DIRECTORY"])
NOVNC = Path("/usr/share/novnc-pve")
K = json.loads((HIER / "config.json").read_text())          # Beispiel: config.beispiel.json
NODE, ADRESSE, PVE, PROXY = K["node"], K["adresse"], K["proxmox"], K["quelle"]
VMS = {a["vm"]: a["n"] for a in K["apps"] if a.get("vm")}
AUS_FRIST = {a["vm"]: a["frist"] for a in K["apps"] if a.get("frist")}   # Sekunden sauber herunterfahren, danach hart. Ohne Frist sofort aus
HOECHSTENS = K["vms_gleichzeitig"]
NTFY = K["ntfy"] + "/" + (CRED / "ntfy").read_text().strip() if K.get("ntfy") and (CRED / "ntfy").exists() else None
WETTER = (f"https://api.open-meteo.com/v1/forecast?latitude={K['ort']['breite']}&longitude={K['ort']['laenge']}&timezone={quote(K['ort']['zeitzone'], safe='')}&forecast_days=2"
          "&current=temperature_2m,weather_code,cloud_cover&daily=temperature_2m_min,temperature_2m_max,weather_code"
          "&hourly=precipitation,precipitation_probability&timeformat=unixtime")
MERKER = Path(os.environ["STATE_DIRECTORY"]) / "meldungen.json"

_t = json.loads((CRED / "token").read_text())
KOPF = {"Authorization": f"PVEAPIToken={_t['full-tokenid']}={_t['value']}"}
TLS = ssl.create_default_context(cafile=str(CRED / "ca"))
pve = httpx.AsyncClient(base_url=f"https://{PVE}/api2/json/nodes/{NODE}", headers=KOPF, verify=TLS, timeout=10)
lokal = httpx.AsyncClient(timeout=15)
app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
_wetter = {"t": 0, "d": None}
_meld = json.loads(MERKER.read_text()) if MERKER.exists() else {"brief": None, "liste": []}
_besitzer, _cache, _lock, _schalt = None, {"t": 0, "d": None}, asyncio.Lock(), asyncio.Lock()


def besitzer():
    """Konto, dem dieser Server im Tailnet gehoert."""
    global _besitzer
    if not _besitzer:
        s = json.loads(subprocess.run(["tailscale", "status", "--json"], capture_output=True, text=True, timeout=10).stdout)
        _besitzer = s["User"][str(s["Self"]["UserID"])]["LoginName"]
    return _besitzer


def darf(headers):
    try:
        return headers.get("tailscale-user-login", "") == besitzer()
    except Exception:
        return False


@app.middleware("http")
async def schutz(req: Request, weiter):
    if not darf(req.headers):
        return HTMLResponse("Kein Zugriff mit diesem Gerät.", 403)
    if req.method != "GET" and req.headers.get("origin") != ADRESSE:
        return JSONResponse({"message": "Falsche Herkunft"}, 403)
    r = await weiter(req)
    r.headers["X-Frame-Options"] = "DENY"
    r.headers["Referrer-Policy"] = "no-referrer"
    return r


async def _vms():
    try:
        d = (await pve.get("/qemu")).json()["data"]
        return {str(v["vmid"]): v["status"] for v in d if v["vmid"] in VMS}
    except Exception:
        return None


async def _pc():
    try:
        return (await lokal.get(PROXY + "/api/pc", timeout=5)).json()["host"]
    except Exception:
        return None


async def _hole_wetter():
    if time.time() - _wetter["t"] < 600:
        return
    try:
        j = (await lokal.get(WETTER)).raise_for_status().json(); c, d = j["current"], j["daily"]
        _wetter["d"] = {"temp": c["temperature_2m"], "code": c["weather_code"], "wolken": c["cloud_cover"],
                        "tage": [[d["temperature_2m_min"][i], d["temperature_2m_max"][i], d["weather_code"][i]] for i in (0, 1)],
                        "regen": [[t, m, w] for t, m, w in zip(j["hourly"]["time"], j["hourly"]["precipitation"], j["hourly"]["precipitation_probability"]) if t > time.time() - 3600][:18]}
        _wetter["t"] = time.time()
    except Exception:
        if time.time() - _wetter["t"] > 7200:              # lieber kein Wetter als ein altes
            _wetter["d"] = None


async def _hole_meldungen():
    """ntfy vergisst nach 12 Stunden, darum hier merken: das letzte Briefing und die Meldungen der letzten 24 Stunden."""
    if not NTFY:
        return
    try:
        t = (await lokal.get(NTFY + "/json", params={"poll": 1, "since": "12h"})).raise_for_status().text
    except Exception:
        return
    da, neu = {m["id"] for m in _meld["liste"]}, False
    for z in t.splitlines():
        m = json.loads(z)
        if m.get("event") != "message":
            continue
        e = {"id": m["id"], "t": m["time"], "titel": m.get("title", ""), "text": m.get("message", ""), "link": m.get("click", "")}
        if e["titel"] == K["briefing_titel"]:
            if not _meld["brief"] or e["t"] > _meld["brief"]["t"]:
                _meld["brief"], neu = e, True
        elif e["id"] not in da:
            _meld["liste"].append(e); neu = True
    frisch = sorted((m for m in _meld["liste"] if m["t"] > time.time() - 86400), key=lambda m: -m["t"])[:60]
    if neu or len(frisch) != len(_meld["liste"]):
        _meld["liste"] = frisch
        MERKER.write_text(json.dumps(_meld, ensure_ascii=False))


async def _sammeln():
    while True:
        await asyncio.gather(_hole_wetter(), _hole_meldungen(), return_exceptions=True)
        await asyncio.sleep(20)


@app.on_event("startup")
async def _start():
    app.state.sammler = asyncio.create_task(_sammeln())


@app.post("/vm/{vmid}/{was}")
async def vm_schalten(vmid: int, was: str):
    if vmid not in VMS or was not in ("start", "stop"):
        return JSONResponse({"ok": False, "text": "Unbekannt"}, 404)
    async with _schalt:
        st = await _vms()
        if st is None:
            return JSONResponse({"ok": False, "text": "Proxmox antwortet nicht"}, 502)
        jetzt = st.get(str(vmid))
        if jetzt is None:
            return JSONResponse({"ok": False, "text": f"{VMS[vmid]} gibt es noch nicht"}, 409)
        if (jetzt == "running") == (was == "start"):
            return {"ok": True}
        if was == "start":
            an = [VMS[int(k)] for k, v in st.items() if v == "running"]
            if len(an) >= HOECHSTENS:
                return JSONResponse({"ok": False, "text": f"Es laufen schon {len(an)}: {' und '.join(an)}. Stoppe zuerst eine."}, 409)
            r = await pve.post(f"/qemu/{vmid}/status/start")
        elif vmid in AUS_FRIST:
            r = await pve.post(f"/qemu/{vmid}/status/shutdown", data={"forceStop": 1, "timeout": AUS_FRIST[vmid]})
        else:
            r = await pve.post(f"/qemu/{vmid}/status/stop")
        _cache["t"] = 0
        if r.status_code != 200:
            return JSONResponse({"ok": False, "text": f"Proxmox meldet Fehler {r.status_code}"}, 502)
        for _ in range(20 if was == "start" else 0):       # kurz warten, damit die Regel oben beim naechsten Klick stimmt
            if ((await _vms()) or {}).get(str(vmid)) == "running":
                break
            await asyncio.sleep(0.5)
        return {"ok": True}


@app.post("/pc/{was}")
async def pc_schalten(was: str):
    weg = {"an": "/api/pc/wake", "aus": "/api/pc/shutdown"}.get(was)
    if not weg:
        return JSONResponse({"ok": False, "text": "Unbekannt"}, 404)
    r = await lokal.post(PROXY + weg, timeout=20)
    _cache["t"] = 0
    ok = r.status_code == 200 and r.json().get("ok")
    return JSONResponse({"ok": bool(ok), "text": "" if ok else "Der PC hat den Befehl nicht angenommen"}, 200 if ok else 502)


@app.get("/daten")
async def daten():
    async with _lock:
        if time.time() - _cache["t"] > 5:
            m, vms, pc = await asyncio.gather(lokal.get(PROXY + "/api/monitor", params={"hours": 24}), _vms(), _pc())
            m.raise_for_status()
            j = m.json(); n = j["report"]["now"]; s = n.get("status") or {}
            _cache["d"] = {"t": n["t"], "stufe": s.get("stufe"), "satz": s.get("satz"), "bereiche": s.get("bereiche", []),
                           "an_h": n.get("uptime_h"), "cpu": n.get("cpu"), "temp": n.get("temp"), "ram_gb": n.get("ram_gb"), "ram_total": n.get("ram_total_gb"),
                           "ram": n.get("ram"), "frei": n.get("disk_free_gb"), "disk": n.get("disk"), "disk_alt": j["series"][0].get("disk") if j["series"] else None, "backup": s.get("naechstes_backup"), "vms": vms, "pc": pc,
                           "kurve": [[p["t"], p["temp"], p["cpu"]] for p in j["series"] if p.get("temp") is not None]}
            _cache["t"] = time.time()
    return JSONResponse({**_cache["d"], "wetter": _wetter["d"], "brief": _meld["brief"], "meld": _meld["liste"]}, headers={"Cache-Control": "no-store"})


@app.get("/")
async def seite():
    k = json.dumps({"ort": K["ort"], "apps": K["apps"]}, ensure_ascii=False).replace("</", "<\\/")
    return HTMLResponse((WEB / "index.html").read_text().replace("/*CONFIG*/null", k, 1), headers={"Cache-Control": "no-cache"})


@app.post("/funke")
async def funke(req: Request):
    """Was Funke nicht selbst weiss, beantwortet die KI hinter «quelle»."""
    f = str((await req.json()).get("frage", "")).strip()[:600]
    if not f:
        return JSONResponse({"ok": False, "text": "Leer"}, 400)
    try:
        r = await lokal.post(PROXY + "/api/chat", timeout=200, json={"stream": False, "session": "funke", "messages": [{"role": "user", "content": f}]})
        t = r.raise_for_status().json()["message"]["content"].strip()
        return {"ok": bool(t), "text": t or "Darauf kam keine Antwort."}
    except Exception:
        return JSONResponse({"ok": False, "text": "Die KI antwortet gerade nicht."}, 502)


@app.get("/icon.png")
async def symbol():
    return FileResponse(WEB / "icon.png", headers={"Cache-Control": "max-age=86400"})


@app.get("/figtree.woff2")
async def schrift():
    return FileResponse(WEB / "figtree.woff2", media_type="font/woff2", headers={"Cache-Control": "max-age=31536000"})


def _hinweis(titel, text):
    return HTMLResponse(f"""<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{titel}</title>
<style>body{{background:#04060C;color:#CBD8E8;font:17px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;display:grid;place-content:center;min-height:100vh;margin:0;padding:24px}}
h1{{font-size:28px;font-weight:600;margin:0 0 8px;color:#E6EEF8}}p{{margin:0 0 20px;max-width:46ch}}a{{color:#3DD9F0}}button{{font:inherit;background:#0F1828;color:#3DD9F0;border:1px solid #1A2740;border-radius:8px;padding:10px 18px;margin-right:14px;cursor:pointer}}button:disabled{{opacity:.5}}</style>
<h1>{titel}</h1><div style="margin:8px 0 20px">{text}</div><p><a href="{K["proxmox_link"]}">Proxmox öffnen</a></p></html>""")


@app.get("/konsole/{vmid}")
async def konsole(vmid: int):
    if vmid not in VMS:
        return HTMLResponse("Unbekannte VM", 404)
    st = await _vms()
    if st is None:
        return _hinweis("Proxmox antwortet nicht", "Die Konsole lässt sich gerade nicht öffnen.")
    if str(vmid) not in st:
        return _hinweis(f"{VMS[vmid]} gibt es noch nicht", f"Sobald VM {vmid} angelegt ist, öffnet sich hier die Konsole.")
    if st[str(vmid)] != "running":
        return _hinweis(f"{VMS[vmid]} ist aus", f"""<button onclick="los()">Starten</button><span id="t"></span>
<script>const t=document.getElementById('t'),b=document.querySelector('button');
async function an(){{try{{return ((await(await fetch('/daten')).json()).vms||{{}})['{vmid}']==='running'}}catch(e){{return false}}}}
async function los(){{b.disabled=true;t.textContent='Startet, die Konsole öffnet sich gleich.';
 const r=await fetch('/vm/{vmid}/start',{{method:'POST'}}).then(r=>r.json()).catch(()=>({{ok:false,text:'Keine Verbindung'}}));
 if(!r.ok){{t.textContent=r.text;b.disabled=false}}}}
setInterval(async()=>{{if(await an())location.reload()}},2000)</script>""")
    return RedirectResponse("/konsole?" + urlencode({"console": "kvm", "novnc": 1, "vmid": vmid, "vmname": VMS[vmid], "node": NODE, "resize": "scale"}), 302)


@app.get("/konsole")
async def novnc():
    """Die noVNC-Oberflaeche von Proxmox selbst, ohne Ein/Aus-Knoepfe (dafuer hat das Token keine Rechte)."""
    h = (NOVNC / "index.html.tpl").read_text()
    h = h.replace("[% nodename %]", NODE).replace("[% username %]", "").replace("[% token %]", "")
    h = h.replace("</head>", "<style>#pve_commands_button,#noVNC_power_button,#pve_start_button{display:none!important}</style></head>")
    return HTMLResponse(h, headers={"Cache-Control": "no-store"})


@app.get("/api2/json/nodes/" + NODE + "/qemu/{vmid}/status/current")
async def vm_status(vmid: int):
    if vmid not in VMS:
        return JSONResponse({"message": "Unbekannte VM"}, 404)
    r = await pve.get(f"/qemu/{vmid}/status/current")
    return Response(r.content, r.status_code, media_type="application/json;charset=UTF-8")   # noVNC verlangt genau diesen Typ


@app.post("/api2/json/nodes/" + NODE + "/qemu/{vmid}/vncproxy")
async def vm_ticket(vmid: int):
    if vmid not in VMS:
        return JSONResponse({"message": "Unbekannte VM"}, 404)
    r = await pve.post(f"/qemu/{vmid}/vncproxy", data={"websocket": 1})
    return Response(r.content, r.status_code, media_type="application/json;charset=UTF-8")   # noVNC verlangt genau diesen Typ


@app.websocket("/api2/json/nodes/" + NODE + "/qemu/{vmid}/vncwebsocket")
async def vm_bild(ws: WebSocket, vmid: int, port: int, vncticket: str):
    if vmid not in VMS or not darf(ws.headers) or ws.headers.get("origin") != ADRESSE:
        return await ws.close(1008)
    url = f"wss://{PVE}/api2/json/nodes/{NODE}/qemu/{vmid}/vncwebsocket?port={port}&vncticket={quote(vncticket, safe='')}"
    try:
        ziel = await websockets.connect(url, ssl=TLS, additional_headers=KOPF, subprotocols=["binary"], max_size=None, compression=None)
    except Exception:
        return await ws.close(1011)
    await ws.accept(subprotocol="binary" if "binary" in ws.scope.get("subprotocols", []) else None)

    async def hin():
        while True:
            m = await ws.receive()
            if m["type"] == "websocket.disconnect":
                return
            await ziel.send(m["bytes"] if m.get("bytes") is not None else m["text"])

    async def her():
        async for m in ziel:
            await (ws.send_bytes(m) if isinstance(m, bytes) else ws.send_text(m))

    a = [asyncio.create_task(hin()), asyncio.create_task(her())]
    try:
        await asyncio.wait(a, return_when=asyncio.FIRST_COMPLETED)
    finally:
        for x in a:
            x.cancel()
        await asyncio.gather(*a, return_exceptions=True)
        await ziel.close()
        try:
            await ws.close()
        except (RuntimeError, WebSocketDisconnect):
            pass


app.mount("/novnc", StaticFiles(directory=NOVNC))

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8450, log_level="warning", proxy_headers=False, ws_max_size=2 ** 26)
