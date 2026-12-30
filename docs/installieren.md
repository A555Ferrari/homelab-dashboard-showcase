# Installieren

**Deutsch** | [English](installieren.en.md)

[← Profil](https://github.com/A555Ferrari) · [Übersicht](../README.md) · **Installieren** · [Anpassen](einstellungen.md) · [Funke](funke.md) · [Aufbau](aufbau.md) · [Sicherheit](sicherheit.md) · [Testen](testen.md)

Für einen Proxmox-Server, auf dem Tailscale läuft. Alles als root auf dem Server. Willst du es nur ansehen, reicht die [Demo](../README.md#ausprobieren).

## 1. Herunterladen

```
cd /opt
git clone https://github.com/A555Ferrari/homelab-dashboard-showcase homelab-dashboard
cd homelab-dashboard
python3 -m venv venv
venv/bin/pip install -r server/requirements.txt
cp server/config.beispiel.json server/config.json
```

Fehlt `venv`, hilft `apt install python3-venv git`.

## 2. Einstellungen

Öffne `server/config.json` und trage deinen Server, deinen Ort und deine Dienste ein. Was wo hingehört, steht unter [Anpassen](einstellungen.md). Für den Anfang reichen `node`, `adresse`, `proxmox_link`, `ort` und zwei, drei Apps.

## 3. Zugang zu Proxmox

Das Token darf nur VMs ansehen, schalten und ihre Konsole öffnen.

```
mkdir -p /etc/homelab-dashboard && chmod 700 /etc/homelab-dashboard
pveum role add DashKonsole --privs "VM.Audit VM.Console VM.PowerMgmt"
(umask 077; pveum user token add root@pam dashboard --privsep 1 --output-format json > /etc/homelab-dashboard/token.json)
pveum acl modify /vms/101 --tokens 'root@pam!dashboard' --roles DashKonsole
```

Die letzte Zeile für jede VM wiederholen.

## 4. Meldungen (wer ntfy benutzt)

Schreib den Namen deines ntfy-Topics in `/etc/homelab-dashboard/ntfy`. Er wirkt wie ein Passwort und gehört in kein Repo.

Ohne ntfy: Lösche in `server/homelab-dashboard.service` die Zeile mit `LoadCredential=ntfy` und setze in der `config.json` `"ntfy": ""`.

## 5. Starten

```
cp server/*.service /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now homelab-messwerte homelab-dashboard
tailscale serve --bg --https=8447 http://127.0.0.1:8450
```

Jetzt `https://SERVER.TAILNET.ts.net:8447` öffnen. Am iPhone in Safari, dann «Teilen» und «Zum Home-Bildschirm».

Die Bergkette ist am Anfang flach. Sie füllt sich in den ersten 24 Stunden.

## Wenn es nicht geht

| Was du siehst | Woran es meistens liegt |
|---|---|
| «Kein Zugriff mit diesem Gerät» | Das Gerät ist mit einem anderen Tailscale-Konto angemeldet als der Server |
| Seite da, aber Schalten geht nicht | `adresse` in der `config.json` ist nicht genau die Adresse im Browser |
| VMs fehlen | `node` stimmt nicht, oder dem Token fehlt die Zeile mit `pveum acl` |
| Gar nichts | `journalctl -u homelab-dashboard -n 30` |

## Aktualisieren und entfernen

```
cd /opt/homelab-dashboard
git pull
systemctl restart homelab-messwerte homelab-dashboard
```

`config.json` bleibt dabei unberührt. Weg bekommst du es so:

```
tailscale serve --https=8447 off
systemctl disable --now homelab-dashboard homelab-messwerte
rm /etc/systemd/system/homelab-dashboard.service /etc/systemd/system/homelab-messwerte.service
pveum user token remove root@pam dashboard
```
