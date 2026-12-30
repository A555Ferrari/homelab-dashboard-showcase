# Security

[Deutsch](sicherheit.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · [Overview](../README.en.md) · [Install](installieren.en.md) · [Customise](einstellungen.en.md) · [Funke](funke.en.md) · [How it works](aufbau.en.md) · **Security** · [Testing](testen.en.md)

The page can switch VMs and a PC. That is why:

- **Only through Tailscale:** the service listens on `127.0.0.1` only. It can't be reached from the home network or the internet. Use `tailscale serve`, never `tailscale funnel`, because that makes the page public.
- **One account only:** Tailscale names the signed-in account with every request. Everyone except the owner of the server gets a 403.
- **Only from its own page:** switching, questions and the console only work if the request comes from the configured address. Another website can't trigger anything.
- **Small token:** it may only view the listed VMs, switch them and open their console. The browser never gets it.
- **No root:** both services run with `DynamicUser` and a read-only file system. systemd hands them the keys at start.

## What stays open

- Whoever sits at a signed-in device can switch things. There is deliberately no password, so the devices must be locked.
- A program on the server itself could fake the Tailscale header or talk to `messwerte.py` directly. The protection is against other devices, not against your own server.
- Don't put another web server in front. The protection relies on Tailscale being the only one that sets the account header.

Found something? Please open an [issue](https://github.com/A555Ferrari/homelab-dashboard-showcase/issues).
