# Install

[Deutsch](installieren.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · [Overview](../README.en.md) · **Install** · [Customise](einstellungen.en.md) · [Funke](funke.en.md) · [How it works](aufbau.en.md) · [Security](sicherheit.en.md) · [Testing](testen.en.md)

For a Proxmox server that runs Tailscale. Everything as root on the server. If you only want a look, the [demo](../README.en.md#try-it) is enough.

## 1. Download

```
cd /opt
git clone https://github.com/A555Ferrari/homelab-dashboard-showcase homelab-dashboard
cd homelab-dashboard
python3 -m venv venv
venv/bin/pip install -r server/requirements.txt
cp server/config.beispiel.json server/config.json
```

If `venv` is missing, `apt install python3-venv git` helps.

## 2. Settings

Open `server/config.json` and enter your server, your location and your services. [Customise](einstellungen.en.md) explains every field. To start, `node`, `adresse`, `proxmox_link`, `ort` and two or three apps are enough.

## 3. Access to Proxmox

The token may only view VMs, switch them and open their console.

```
mkdir -p /etc/homelab-dashboard && chmod 700 /etc/homelab-dashboard
pveum role add DashKonsole --privs "VM.Audit VM.Console VM.PowerMgmt"
(umask 077; pveum user token add root@pam dashboard --privsep 1 --output-format json > /etc/homelab-dashboard/token.json)
pveum acl modify /vms/101 --tokens 'root@pam!dashboard' --roles DashKonsole
```

Repeat the last line for each VM.

## 4. Notifications (if you use ntfy)

Write the name of your ntfy topic into `/etc/homelab-dashboard/ntfy`. It works like a password and doesn't belong in any repo.

Without ntfy: delete the `LoadCredential=ntfy` line in `server/homelab-dashboard.service` and set `"ntfy": ""` in `config.json`.

## 5. Start

```
cp server/*.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now homelab-messwerte homelab-dashboard
tailscale serve --bg --https=8447 http://127.0.0.1:8450
```

Now open `https://SERVER.TAILNET.ts.net:8447`. On an iPhone use Safari, then "Share" and "Add to Home Screen".

The ridge is flat at first. It fills up over the first 24 hours.

## If it doesn't work

| What you see | Usual reason |
|---|---|
| "Kein Zugriff mit diesem Gerät" (no access) | The device is signed in to a different Tailscale account than the server |
| The page loads but switching fails | `adresse` in `config.json` is not exactly the address in the browser |
| VMs are missing | `node` is wrong, or the token lacks the `pveum acl` line |
| Nothing at all | `journalctl -u homelab-dashboard -n 30` |

## Update and remove

```
cd /opt/homelab-dashboard
git pull
systemctl restart homelab-messwerte homelab-dashboard
```

`config.json` stays untouched. To remove it:

```
tailscale serve --https=8447 off
systemctl disable --now homelab-dashboard homelab-messwerte
rm /etc/systemd/system/homelab-dashboard.service /etc/systemd/system/homelab-messwerte.service
pveum user token remove root@pam dashboard
```
