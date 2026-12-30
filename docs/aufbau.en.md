# How it works

[Deutsch](aufbau.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · [Overview](../README.en.md) · [Install](installieren.en.md) · [Customise](einstellungen.en.md) · [Funke](funke.en.md) · **How it works** · [Security](sicherheit.en.md) · [Testing](testen.en.md)

```
Phone, Mac, PC
     │  Tailscale (HTTPS)
     ▼
dashboard.py  ──►  messwerte.py   readings, PC on/off, questions for the AI
              ──►  Proxmox        start and stop VMs, console
              ──►  ntfy           notifications and morning briefing
              ──►  Open-Meteo     weather, every 10 minutes
```

| Folder | Content |
|---|---|
| `server/dashboard.py` | The service behind the page |
| `server/messwerte.py` | Small monitoring, measures every two minutes |
| `web/teile/` | The page in seven parts. This is where you edit. |
| `web/index.html` | Finished page, built with `python3 bauen.py`. Never edit it by hand. |
| `tests/` | Interface test and test against the real server |
| `demo.py` | The page with made-up data |
| `vorschau.py` | Builds the live preview. GitHub does this on every push. |

## Why it is built this way

- **The dashboard measures nothing itself.** I already had a monitoring that belongs to JARVIS, and measuring twice is pointless. For everyone else, `messwerte.py` is included.
- **Its own service:** if the page fails, everything else keeps running.
- **One file for the browser:** nothing comes from other servers, not even the font.
- **Notifications are kept:** ntfy deletes them after 12 hours. The service keeps the last briefing and the notifications of the last 24 hours.

## The parts of the page

| File | Job |
|---|---|
| `01-kopf.html` | Styling and structure, both layouts |
| `02-symbole.js` | Settings and icons |
| `03-grundlagen.js` | Switches, applications, position of sun and moon |
| `04-mond-und-linie.js` | Moon phase and the smooth curve |
| `05-szene.js` | Weather, colours, seasons, lake, rain and snow |
| `06-funke.js` | Funke and the time lapse |
| `07-briefing-und-daten.js` | Briefing, notifications, fetching data, phone bar |

## Connect your own monitoring

Enter its address as `quelle` in `config.json`. It has to offer the following:

**`GET /api/monitor?hours=24`** returns `series` and `report.now`:

- `series`: a list with `t`, `temp`, `cpu`, `disk` (percent)
- `report.now`: `t`, `temp`, `cpu`, `ram`, `ram_gb`, `ram_total_gb`, `disk`, `disk_free_gb`, `uptime_h`
- `report.now.status`: `stufe` (`ok`, `warn`, `bad`), `satz`, `naechstes_backup`, `bereiche`. Each area has `id`, `name`, `stufe`, `wert`, `details`.

**`GET /api/pc`** returns `host`: `true`, `false` or `null`. **`POST /api/pc/wake`** and **`/api/pc/shutdown`** answer with `ok`.

**`POST /api/chat`** takes a question in Ollama format and answers with `message.content`.
