# Sicherheit

**Deutsch** | [English](sicherheit.en.md)

[← Profil](https://github.com/A555Ferrari) · [Übersicht](../README.md) · [Installieren](installieren.md) · [Anpassen](einstellungen.md) · [Funke](funke.md) · [Aufbau](aufbau.md) · **Sicherheit** · [Testen](testen.md)

Die Seite kann VMs und einen PC schalten. Darum gilt:

- **Nur über Tailscale:** Der Dienst hört nur auf `127.0.0.1`. Im Heimnetz und im Internet ist er nicht erreichbar. Nutze `tailscale serve`, nie `tailscale funnel`, denn das macht die Seite öffentlich.
- **Nur ein Konto:** Tailscale nennt bei jeder Anfrage das angemeldete Konto. Alle ausser dem Besitzer des Servers bekommen 403.
- **Nur von der eigenen Seite:** Schalten, Fragen und Konsole gehen nur, wenn die Anfrage von der eingestellten Adresse kommt. Eine fremde Webseite kann nichts auslösen.
- **Kleines Token:** Es darf nur die eingetragenen VMs ansehen, schalten und ihre Konsole öffnen. Der Browser bekommt es nie.
- **Ohne root:** Beide Dienste laufen mit `DynamicUser`, das Dateisystem ist für sie schreibgeschützt. Schlüssel gibt ihnen systemd beim Start.

## Das bleibt offen

- Wer an einem angemeldeten Gerät sitzt, kann schalten. Es gibt bewusst kein Passwort, darum müssen die Geräte gesperrt sein.
- Ein Programm auf dem Server selbst könnte den Tailscale-Kopf fälschen oder `messwerte.py` direkt ansprechen. Der Schutz gilt gegen andere Geräte, nicht gegen den eigenen Server.
- Keinen anderen Webserver davorschalten. Der Schutz verlässt sich darauf, dass nur Tailscale den Kopf mit dem Konto setzt.

Etwas gefunden? Dann schreib mir ein [Issue](https://github.com/A555Ferrari/homelab-dashboard-showcase/issues).
