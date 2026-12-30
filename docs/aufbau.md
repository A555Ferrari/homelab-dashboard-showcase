# Aufbau

**Deutsch** | [English](aufbau.en.md)

[← Profil](https://github.com/A555Ferrari) · [Übersicht](../README.md) · [Installieren](installieren.md) · [Anpassen](einstellungen.md) · [Funke](funke.md) · **Aufbau** · [Sicherheit](sicherheit.md) · [Testen](testen.md)

```
Handy, Mac, PC
     │  Tailscale (HTTPS)
     ▼
dashboard.py  ──►  messwerte.py   Messwerte, PC ein/aus, Fragen an die KI
              ──►  Proxmox        VMs starten, stoppen, Konsole
              ──►  ntfy           Meldungen und Morgen-Briefing
              ──►  Open-Meteo     Wetter, alle 10 Minuten
```

| Ordner | Inhalt |
|---|---|
| `server/dashboard.py` | Der Dienst hinter der Seite |
| `server/messwerte.py` | Kleines Monitoring, misst alle zwei Minuten |
| `web/teile/` | Die Seite in sieben Teilen. Hier wird geändert. |
| `web/index.html` | Fertige Seite, gebaut mit `python3 bauen.py`. Nie von Hand ändern. |
| `tests/` | Test der Oberfläche und Test am echten Server |
| `demo.py` | Die Seite mit erfundenen Daten |
| `vorschau.py` | Baut die Live-Vorschau. Bei jedem Push macht das GitHub selbst. |

## Warum so

- **Das Dashboard misst nichts selbst.** Bei mir gab es schon ein Monitoring, das zu JARVIS gehört. Zweimal messen bringt nichts. Für alle anderen ist `messwerte.py` dabei.
- **Eigener Dienst:** Fällt die Seite aus, läuft alles andere weiter.
- **Eine Datei für den Browser:** Nichts kommt von fremden Servern, auch die Schrift nicht.
- **Meldungen werden gemerkt:** ntfy löscht sie nach 12 Stunden. Der Dienst behält das letzte Briefing und die Meldungen der letzten 24 Stunden.

## Die Teile der Seite

| Datei | Aufgabe |
|---|---|
| `01-kopf.html` | Gestaltung und Gerüst, beide Ansichten |
| `02-symbole.js` | Einstellungen und Symbole |
| `03-grundlagen.js` | Schalter, Applications, Sonnen- und Mondstand |
| `04-mond-und-linie.js` | Mondphase und die weiche Kurve |
| `05-szene.js` | Wetter, Farben, Jahreszeiten, See, Regen und Schnee |
| `06-funke.js` | Funke und der Zeitraffer |
| `07-briefing-und-daten.js` | Briefing, Meldungen, Daten holen, Leiste am Handy |

## Eigenes Monitoring anbinden

Trage die Adresse als `quelle` in die `config.json` ein. Sie muss Folgendes können:

**`GET /api/monitor?hours=24`** liefert `series` und `report.now`:

- `series`: Liste mit `t`, `temp`, `cpu`, `disk` (Prozent)
- `report.now`: `t`, `temp`, `cpu`, `ram`, `ram_gb`, `ram_total_gb`, `disk`, `disk_free_gb`, `uptime_h`
- `report.now.status`: `stufe` (`ok`, `warn`, `bad`), `satz`, `naechstes_backup`, `bereiche`. Jeder Bereich hat `id`, `name`, `stufe`, `wert`, `details`.

**`GET /api/pc`** liefert `host`: `true`, `false` oder `null`. **`POST /api/pc/wake`** und **`/api/pc/shutdown`** antworten mit `ok`.

**`POST /api/chat`** nimmt eine Frage im Ollama-Format an und antwortet mit `message.content`.
