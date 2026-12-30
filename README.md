# Homelab-Dashboard

**Deutsch** | [English](README.en.md)

[← Profil](https://github.com/A555Ferrari) · **Übersicht** · [Installieren](docs/installieren.md) · [Anpassen](docs/einstellungen.md) · [Funke](docs/funke.md) · [Aufbau](docs/aufbau.md) · [Sicherheit](docs/sicherheit.md) · [Testen](docs/testen.md)

![Das Dashboard am Computer, kurz nach Sonnenuntergang](docs/bilder/computer-abend.png)

**[Live-Vorschau öffnen](https://a555ferrari.github.io/homelab-dashboard-showcase/)**, geht auch am Handy.

*Alle Bilder hier zeigen die echte Oberfläche mit erfundenen Daten.*

## Warum es das gibt

Ich bin Ivan, im zweiten Lehrjahr als Informatiker (Plattformentwicklung). Zuhause läuft bei mir ein alter Laptop als [Server](https://github.com/A555Ferrari/homelab), mit meinem KI-Assistenten [JARVIS](https://github.com/A555Ferrari/jarvis-showcase), einem Dutzend Diensten und ein paar VMs zum Üben.

Jeder Dienst hat seine eigene Adresse. Die lagen alle als Lesezeichen im Browser, und irgendwann habe ich nichts mehr gefunden. Also habe ich mir eine einzige Seite gebaut, die drei Fragen beantwortet:

1. **Läuft alles?** Das will ich auf einen Blick sehen und nicht erst ein Monitoring öffnen.
2. **Wo ist was?** Alle Dienste an einem Ort.
3. **Was ist an?** Der Gaming-PC soll nur laufen, wenn ich ihn brauche, und auf dem Laptop haben höchstens zwei VMs gleichzeitig Platz. Beides schalte ich direkt hier.

Es ist ziemlich auf mich abgestimmt. Darum lässt sich auch so viel einstellen: Dienste, VMs, Ort und Adressen stehen alle in einer Datei. Wie du es für dich umbaust, steht unter [Anpassen](docs/einstellungen.md).

## Die Landschaft zeigt Daten

Die vorderste Bergkette ist die Temperatur vom Server in den letzten 24 Stunden. Ein Gipfel heisst: Da hat er gearbeitet. Sonne, Mond, Wetter und Jahreszeit sind echt.

![Frühling, Sommernacht, Herbst und Winter](docs/bilder/jahreszeiten.png)

Stimmt etwas nicht, steht es gross unter der Uhr, und Funke meldet sich.

![Eine Störung: Das Backup ist überfällig](docs/bilder/computer-stoerung.png)

## Die Leiste

Termine aus dem Morgen-Briefing, die letzten Meldungen, die Schalter und die drei Sachen, die ich am meisten öffne. Ausschalten fragt immer nach.

![Die Leiste mit Terminen, Meldungen, Schaltern und Schnellzugriff](docs/bilder/computer-leiste.png)

## Applications

Darunter kommen alle Dienste als Karten. Was ich oft brauche, ist grösser. Läuft eine VM, öffnet ihre Karte den Bildschirm direkt im Browser, ohne Login bei Proxmox.

![Alle Dienste als Karten](docs/bilder/computer-applications.png)

Oben rechts filtert man nach Gruppe, hier nur die VMs:

![Der Filter zeigt nur die VMs](docs/bilder/computer-filter.png)

## Funke

Der kleine Roboter im Boot meldet sich von selbst, wenn etwas ansteht: ein Termin, Regen, ein PC, der schon lange läuft. Man kann ihn auch fragen oder etwas schalten lassen. Was er nicht weiss, gibt er an eine KI weiter. [Mehr dazu](docs/funke.md)

![Funke beantwortet Fragen und schaltet](docs/bilder/computer-funke.png)

## Am Handy

Fürs Handy gibt es eine eigene Ansicht mit Leiste unten. Der Browser wählt selbst.

![Die Handy-Ansicht: Start, Schalter, Apps und Funke](docs/bilder/handy.png)

## Ausprobieren

Am schnellsten geht es in der [Live-Vorschau](https://a555ferrari.github.io/homelab-dashboard-showcase/). Die Schalter und Funke gehen dort auch, nur steht kein Server dahinter. Die Karten führen zur passenden Demo oder zum Repo, wo ich den Dienst beschreibe.

Auf dem eigenen Computer braucht es nur Python. Die Daten sind erfunden.

```
git clone https://github.com/A555Ferrari/homelab-dashboard-showcase
cd homelab-dashboard-showcase
python3 demo.py
```

Dann http://127.0.0.1:8099 öffnen. Andere Stimmungen gehen über die Adresse, zum Beispiel `/?zeit=6.5&datum=2027-04-22&wetter=1`.

Als Datei gibt es das Ganze unter [Releases](https://github.com/A555Ferrari/homelab-dashboard-showcase/releases/latest).

## Selbst benutzen

Gedacht ist es für einen Proxmox-Server mit Tailscale. Die Messwerte liefert ein kleines Programm, das dabei ist.

| | |
|---|---|
| **[Installieren](docs/installieren.md)** | Vom Download bis zur fertigen Adresse |
| **[Anpassen](docs/einstellungen.md)** | Eigene Dienste, VMs, Ort und Farben |
| **[Funke](docs/funke.md)** | Wann er sich meldet und was er versteht |
| **[Aufbau](docs/aufbau.md)** | Welche Teile es gibt und woher die Daten kommen |
| **[Sicherheit](docs/sicherheit.md)** | Wer rein darf und was offen bleibt |
| **[Testen](docs/testen.md)** | Was geprüft ist und was nicht |

## Wie es geworden ist

Ich bin super zufrieden damit. Es ist genau auf meine Sachen zugeschnitten, und trotzdem kann ich fast alles anpassen: Kommt ein neuer Dienst oder eine VM dazu, trage ich das in einer Datei ein, und die Karte ist da.

Mit Funke habe ich jetzt ein durchgehendes Interface für das ganze System. Für die meisten kleinen Aufgaben muss ich das Dashboard nicht einmal verlassen: den PC einschalten, eine VM starten und ihren Bildschirm öffnen, schauen was heute ansteht oder kurz etwas fragen.

Bis dahin gab es drei Runden mit 21 Entwürfen. Cockpits, Pixelgrafik und reine Textseiten sind rausgeflogen. Geblieben ist eine Mischung aus zweien: der See mit dem echten Wetter und die Schalter direkt daneben.

## Was drinsteckt

Python (FastAPI) für den Dienst, einfaches HTML, CSS und JavaScript für die Seite, die Proxmox-API für die VMs, systemd und Tailscale. Kein Framework, und der Browser lädt nichts von fremden Servern.

Das hier ist eine bereinigte Fassung von dem, was bei mir läuft. Persönliches ist raus.

Gebaut mit Hilfe von Claude. Lizenz: [MIT](LICENSE). Die Schrift Figtree steht unter der [SIL Open Font License](web/FIGTREE-LIZENZ.txt). Das Wetter kommt von [Open-Meteo](https://open-meteo.com/).
