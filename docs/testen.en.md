# Testing

[Deutsch](testen.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · [Overview](../README.en.md) · [Install](installieren.en.md) · [Customise](einstellungen.en.md) · [Funke](funke.en.md) · [How it works](aufbau.en.md) · [Security](sicherheit.en.md) · **Testing**

## Interface, with made-up data

```
pip install playwright pillow && playwright install chromium webkit
python3 tests/oberflaeche.py
```

Checks both layouts in the engines of Chrome and Safari: Funke, switches, briefing, time lapse and four phone sizes. With `--bilder` the pictures in `docs/bilder` are made again.

## Against the real server

From a device in the tailnet:

```
python3 tests/live.py https://SERVER.TAILNET.ts.net:8447
```

Without options it only reads and asks the AI one question. Without an AI that single check fails. `--schalten` starts and stops the VMs that are currently off. `--pc` switches the PC on and off again. Check first that nobody is using it.

## State on 30 December 2026

| What | Result |
|---|---|
| Interface | 52 of 52 passed, in Chromium and WebKit |
| Live preview | 30 of 30 passed, in Chromium and WebKit (`python3 tests/vorschau.py`) |
| This repo as a whole | Both programs started together, with a simulated Proxmox and Tailscale: access protection, readings, switching and the limit of two VMs work |
| My own version | Runs on my server: VMs, console, PC on and off, AI and iPhone are tested for real there |

**Not tested:** the installation from this guide on a fresh Proxmox server, and `messwerte.py` over several days. If something doesn't work, I'm happy about an [issue](https://github.com/A555Ferrari/homelab-dashboard-showcase/issues).
