# Testen

**Deutsch** | [English](testen.en.md)

[← Profil](https://github.com/A555Ferrari) · [Übersicht](../README.md) · [Installieren](installieren.md) · [Anpassen](einstellungen.md) · [Funke](funke.md) · [Aufbau](aufbau.md) · [Sicherheit](sicherheit.md) · **Testen**

## Oberfläche, mit erfundenen Daten

```
pip install playwright pillow && playwright install chromium webkit
python3 tests/oberflaeche.py
```

Prüft beide Ansichten in den Engines von Chrome und Safari: Funke, Schalter, Briefing, Zeitraffer und vier Handygrössen. Mit `--bilder` entstehen die Bilder in `docs/bilder` neu.

## Am echten Server

Von einem Gerät im Tailnet aus:

```
python3 tests/live.py https://SERVER.TAILNET.ts.net:8447
```

Ohne Zusatz liest es nur und stellt der KI eine Frage. Ohne KI schlägt diese eine Prüfung fehl. `--schalten` startet und stoppt die VMs, die gerade aus sind. `--pc` schaltet den PC ein und wieder aus. Vorher schauen, ob ihn gerade jemand braucht.

## Stand 30.12.2026

| Was | Ergebnis |
|---|---|
| Oberfläche | 52 von 52 gut, in Chromium und WebKit |
| Live-Vorschau | 30 von 30 gut, in Chromium und WebKit (`python3 tests/vorschau.py`) |
| Dieses Repo als Ganzes | Beide Programme zusammen gestartet, mit nachgebautem Proxmox und Tailscale: Zugriffsschutz, Messwerte, Schalten und die Grenze von zwei VMs gehen |
| Meine eigene Fassung | Läuft auf meinem Server: VMs, Konsole, PC ein und aus, KI und iPhone sind dort echt geprüft |

**Nicht geprüft:** Die Installation nach dieser Anleitung auf einem frischen Proxmox-Server, und `messwerte.py` über mehrere Tage. Klappt etwas nicht, freue ich mich über ein [Issue](https://github.com/A555Ferrari/homelab-dashboard-showcase/issues).
