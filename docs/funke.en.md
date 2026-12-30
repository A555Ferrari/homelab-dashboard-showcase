# Funke

[Deutsch](funke.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · [Overview](../README.en.md) · [Install](installieren.en.md) · [Customise](einstellungen.en.md) · **Funke** · [How it works](aufbau.en.md) · [Security](sicherheit.en.md) · [Testing](testen.en.md)

![Funke answers questions and switches things](bilder/computer-funke.png)

An overview only helps if you look at it. Funke turns that around: he sits in the boat and tells you when something is due.

## When he speaks up

| Reason | From when |
|---|---|
| Problem | as soon as the monitoring reports one |
| Appointment | 2 hours before, and again from 20 minutes |
| Gaming PC on for a long time | after 2 hours, then every 2 hours |
| Server is hot | 18 degrees above its usual value and at least 72 °C |
| Disk filling up | 3 GB more than 24 hours ago |
| VM still running at night | from 10 pm |
| Rain | within the next 6 hours |
| Ice possible | in the evening, if the next day drops to 1 °C or colder |

So that he doesn't get annoying, he says each thing once a day and speaks at most every four minutes. Problems and imminent appointments come at once. Where it makes sense, there is a button right away.

The rules are in `rat()` in `web/teile/06-funke.js`. A new one is a single line.

## What he knows himself

State, appointments, weather, temperature, memory, disk space, backups, notifications, sun and moon. Plus commands such as "starte Kali", "PC aus" or "öffne Proxmox". You always confirm switching with a button. He understands German.

All of that is instant and works without AI. Only what he doesn't know is passed on: at my place to JARVIS, at yours to a model in Ollama if you [enter one](einstellungen.en.md#readings-pc-and-ai). Small models do get things wrong.

## The briefing

If an ntfy message with the title from `briefing_titel` arrives in the morning, the dashboard shows it as the briefing. Funke reads the appointments from the lines under "Heute" (today) and "Morgen" (tomorrow).

![The morning briefing](bilder/computer-briefing.png)

It has to look like this, times with a hyphen and an empty line between sections:

```
Heute
• 17:00-18:30 Training

Morgen
• 08:00-09:00 Zahnarzt
```

## Limits

- He only speaks up while the page is open. ntfy handles push to the phone.
- He recognises words and doesn't understand nested sentences. Questions over 70 characters go straight to the AI.

## Moods

"Stimmungen zeigen" plays one day in each of the four seasons. Single moods also work through the address:

| Setting | Example |
|---|---|
| Time | `/?zeit=16.4` |
| Day | `/?datum=2027-04-22` |
| Weather ([code](https://open-meteo.com/en/docs)) | `/?wetter=71` |
| Layout | `/?ansicht=handy` or `gross` |
| Funke silent | `/?stumm=1` |
