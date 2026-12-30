# Customise

[Deutsch](einstellungen.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · [Overview](../README.en.md) · [Install](installieren.en.md) · **Customise** · [Funke](funke.en.md) · [How it works](aufbau.en.md) · [Security](sicherheit.en.md) · [Testing](testen.en.md)

Everything your server does differently from mine is in `server/config.json`. The file is listed in `.gitignore`, so it never ends up on GitHub by accident. After a change:

```
systemctl restart homelab-messwerte homelab-dashboard
```

The field names are German, like the code. This page explains each one.

## Your server

| Field | Meaning |
|---|---|
| `node` | Name of the Proxmox node |
| `adresse` | Address of the page, exactly as in the browser, without a trailing slash. Switching only works from there. |
| `ort` | Location: latitude (`breite`), longitude (`laenge`) and time zone for sun, moon and weather |
| `quelle` | Where the readings come from. Leave it if you use the included program. |
| `ntfy` | Address of your ntfy server, empty without ntfy |
| `briefing_titel` | An ntfy message with this title is shown as the morning briefing |
| `proxmox`, `proxmox_link` | Proxmox as seen from the server and from the browser |
| `vms_gleichzeitig` | How many VMs may run at once |

## An app

```json
{"n": "Pi-hole", "d": "Werbeblocker", "g": "infra", "i": "schild", "u": "http://SERVER-IP:8081/admin/", "k": "klein"}
```

| Field | Meaning |
|---|---|
| `n`, `d`, `u` | Name, description, address |
| `g` | Group for the filter: `jarvis`, `infra` or `vm` |
| `i` | Icon: `mikro`, `kurve`, `strom`, `fluegel`, `stapel`, `schluessel`, `drache`, `ziel`, `fenster`, `blase`, `knoten`, `schild`, `lupe`, `glocke`, `buch`, `handy` |
| `k` | Size: `gross` (large), `klein` (small) or leave it out |
| `direkt` | Position under "Öffnen" in the bar |
| `w` | Words by which Funke recognises the app |
| `pc` | `1` on the card that holds the PC switch |
| `p` | Area and line in your own monitoring, see [How it works](aufbau.en.md). A problem then shows on the card. |

To rename a group, look for `id="filter"` in `web/teile/01-kopf.html`.

## A VM

```json
{"n": "Kali", "d": "Konsole", "g": "vm", "i": "drache", "vm": 101, "frist": 60}
```

`vm` is the number in Proxmox. `frist` is the number of seconds for a clean shutdown, after that it is switched off hard. **Without `frist` the VM is switched off hard at once.** `"die": 1` is only German grammar: Funke then says the feminine article before the name.

For every new VM the token needs the `pveum acl` line from the [installation](installieren.en.md#3-access-to-proxmox).

## Readings, PC and AI

Under `messen`:

| Field | Meaning |
|---|---|
| `dienste` | systemd services that must be running. If one fails, you see it. |
| `backup_timer` | Name of your backup timer, for example `backup.timer`. The next backup then shows at the top. |
| `pc.ip`, `pc.port` | The program checks this port to see whether the PC is on |
| `pc.mac` | For waking it with Wake-on-LAN |
| `pc.aus` | Command to switch it off, as a list, for example `["ssh", "..."]`. The service runs without root, so your command has to work that way too. |
| `ki.modell` | A model from [Ollama](https://ollama.com/). Funke then answers other questions as well. Empty means no AI. |

No second PC? Write `"pc": {}` and leave out the card with `"pc": 1`.

## Colours and looks

The page is split into parts in `web/teile/`. The sky and the seasons are in `05-szene.js`, sizes and spacing in `01-kopf.html`. Then run `python3 bauen.py` and reload the page. With `python3 demo.py` you can look at it without touching the server. The interface texts are German and sit in the same files.
