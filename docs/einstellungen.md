# Anpassen

**Deutsch** | [English](einstellungen.en.md)

[← Profil](https://github.com/A555Ferrari) · [Übersicht](../README.md) · [Installieren](installieren.md) · **Anpassen** · [Funke](funke.md) · [Aufbau](aufbau.md) · [Sicherheit](sicherheit.md) · [Testen](testen.md)

Alles, was dein Server anders macht als meiner, steht in `server/config.json`. Die Datei ist in `.gitignore`, sie landet also nie aus Versehen auf GitHub. Nach einer Änderung:

```
systemctl restart homelab-messwerte homelab-dashboard
```

## Dein Server

| Feld | Bedeutung |
|---|---|
| `node` | Name des Proxmox-Knotens |
| `adresse` | Adresse der Seite, genau wie im Browser, ohne Schrägstrich am Ende. Schalten geht nur von dort. |
| `ort` | Breite, Länge und Zeitzone für Sonne, Mond und Wetter |
| `quelle` | Woher die Messwerte kommen. So lassen, wenn du das mitgelieferte Programm benutzt. |
| `ntfy` | Adresse deines ntfy-Servers, leer ohne ntfy |
| `briefing_titel` | Kommt eine ntfy-Meldung mit diesem Titel, erscheint sie als Morgen-Briefing |
| `proxmox`, `proxmox_link` | Proxmox vom Server aus und vom Browser aus |
| `vms_gleichzeitig` | So viele VMs dürfen höchstens laufen |

## Eine App

```json
{"n": "Pi-hole", "d": "Werbeblocker", "g": "infra", "i": "schild", "u": "http://SERVER-IP:8081/admin/", "k": "klein"}
```

| Feld | Bedeutung |
|---|---|
| `n`, `d`, `u` | Name, Beschreibung, Adresse |
| `g` | Gruppe für den Filter: `jarvis`, `infra` oder `vm` |
| `i` | Symbol: `mikro`, `kurve`, `strom`, `fluegel`, `stapel`, `schluessel`, `drache`, `ziel`, `fenster`, `blase`, `knoten`, `schild`, `lupe`, `glocke`, `buch`, `handy` |
| `k` | Grösse: `gross`, `klein` oder weglassen |
| `direkt` | Platz unter «Öffnen» in der Leiste |
| `w` | Wörter, an denen Funke die App erkennt |
| `pc` | `1` bei der Karte mit dem Schalter für den PC |
| `p` | Bereich und Zeile im eigenen Monitoring, siehe [Aufbau](aufbau.md). Bei einer Störung steht sie auf der Karte. |

Eine Gruppe umbenennen: in `web/teile/01-kopf.html` nach `id="filter"` suchen.

## Eine VM

```json
{"n": "Kali", "d": "Konsole", "g": "vm", "i": "drache", "vm": 101, "frist": 60}
```

`vm` ist die Nummer in Proxmox. `frist` sind die Sekunden zum sauberen Herunterfahren, danach wird hart ausgeschaltet. **Ohne `frist` geht die VM sofort hart aus.** Mit `"die": 1` sagt Funke «die Übungs-VM» statt nur den Namen.

Das Token braucht für jede neue VM die Zeile mit `pveum acl` aus der [Installation](installieren.md#3-zugang-zu-proxmox).

## Messwerte, PC und KI

Unter `messen`:

| Feld | Bedeutung |
|---|---|
| `dienste` | systemd-Dienste, die laufen müssen. Fällt einer aus, siehst du es. |
| `backup_timer` | Name deines Backup-Timers, zum Beispiel `backup.timer`. Dann steht oben das nächste Backup. |
| `pc.ip`, `pc.port` | An diesem Port erkennt das Programm, ob der PC an ist |
| `pc.mac` | Zum Wecken per Wake-on-LAN |
| `pc.aus` | Befehl zum Ausschalten als Liste, zum Beispiel `["ssh", "..."]`. Der Dienst läuft ohne root, dein Befehl muss also auch so gehen. |
| `ki.modell` | Ein Modell aus [Ollama](https://ollama.com/). Damit beantwortet Funke auch andere Fragen. Leer heisst: ohne KI. |

Kein zweiter PC? Dann `"pc": {}` schreiben und die Karte mit `"pc": 1` weglassen.

## Farben und Aussehen

Die Seite liegt in Teilen unter `web/teile/`. Der Himmel und die Jahreszeiten stehen in `05-szene.js`, Grössen und Abstände in `01-kopf.html`. Danach `python3 bauen.py` und die Seite neu laden. Mit `python3 demo.py` siehst du es, ohne den Server anzufassen.
