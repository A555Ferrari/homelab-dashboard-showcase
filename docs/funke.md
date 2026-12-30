# Funke

**Deutsch** | [English](funke.en.md)

[← Profil](https://github.com/A555Ferrari) · [Übersicht](../README.md) · [Installieren](installieren.md) · [Anpassen](einstellungen.md) · **Funke** · [Aufbau](aufbau.md) · [Sicherheit](sicherheit.md) · [Testen](testen.md)

![Funke beantwortet Fragen und schaltet](bilder/computer-funke.png)

Eine Übersicht hilft nur, wenn man hinschaut. Funke dreht das um: Er sitzt im Boot und sagt von sich aus, wenn etwas ansteht.

## Wann er sich meldet

| Anlass | Ab wann |
|---|---|
| Störung | sobald das Monitoring eine meldet |
| Termin | 2 Stunden vorher, nochmals ab 20 Minuten |
| Gaming-PC läuft lange | ab 2 Stunden, dann alle 2 Stunden |
| Server ist heiss | 18 Grad über dem üblichen Wert und mindestens 72 °C |
| Platte füllt sich | 3 GB mehr als vor 24 Stunden |
| VM läuft nachts noch | ab 22 Uhr |
| Regen | in den nächsten 6 Stunden |
| Glätte möglich | am Abend, wenn es am nächsten Tag 1 °C oder kälter wird |

Damit er nicht nervt, sagt er jede Sache nur einmal am Tag und höchstens alle vier Minuten etwas. Störungen und knappe Termine kommen sofort. Wo es passt, ist gleich ein Knopf dabei.

Die Regeln stehen in `rat()` in `web/teile/06-funke.js`. Eine neue ist eine Zeile.

## Was er selbst weiss

Zustand, Termine, Wetter, Temperatur, Speicher, Platz, Backups, Meldungen, Sonne und Mond. Dazu Befehle wie «starte Kali», «PC aus» oder «öffne Proxmox». Schalten bestätigst du immer mit einem Knopf.

Das alles geht sofort und ohne KI. Nur was er nicht kennt, gibt er weiter: bei mir an JARVIS, bei dir an ein Modell in Ollama, wenn du eines [einträgst](einstellungen.md#messwerte-pc-und-ki). Kleine Modelle liegen auch mal daneben.

## Das Briefing

Kommt am Morgen eine ntfy-Meldung mit dem Titel aus `briefing_titel`, zeigt das Dashboard sie als Briefing. Aus den Zeilen unter «Heute» und «Morgen» liest Funke die Termine.

![Das Morgen-Briefing](bilder/computer-briefing.png)

So muss sie aussehen, Uhrzeiten mit Bindestrich und eine Leerzeile zwischen den Abschnitten:

```
Heute
• 17:00-18:30 Training

Morgen
• 08:00-09:00 Zahnarzt
```

## Grenzen

- Er meldet sich nur, solange die Seite offen ist. Aufs Handy pusht ntfy.
- Er erkennt Wörter und versteht keine verschachtelten Sätze. Fragen über 70 Zeichen gehen direkt an die KI.

## Stimmungen

«Stimmungen zeigen» spielt je einen Tag in allen vier Jahreszeiten. Einzelne gehen auch über die Adresse:

| Angabe | Beispiel |
|---|---|
| Uhrzeit | `/?zeit=16.4` |
| Tag | `/?datum=2027-04-22` |
| Wetter ([Code](https://open-meteo.com/en/docs)) | `/?wetter=71` |
| Ansicht | `/?ansicht=handy` oder `gross` |
| Funke still | `/?stumm=1` |
