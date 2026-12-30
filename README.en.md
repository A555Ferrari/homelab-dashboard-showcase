# Homelab dashboard

[Deutsch](README.md) | **English**

[← Profile](https://github.com/A555Ferrari/A555Ferrari/blob/main/README.en.md) · **Overview** · [Install](docs/installieren.en.md) · [Customise](docs/einstellungen.en.md) · [Funke](docs/funke.en.md) · [How it works](docs/aufbau.en.md) · [Security](docs/sicherheit.en.md) · [Testing](docs/testen.en.md)

![The dashboard on a computer, just after sunset](docs/bilder/computer-abend.png)

**[Open the live preview](https://a555ferrari.github.io/homelab-dashboard-showcase/)**, it works on a phone too.

*Every picture here shows the real interface with made-up data. The interface itself is in German.*

## Why it exists

I'm Ivan, a second-year IT apprentice (platform engineering) in Switzerland. At home an old laptop runs as my [server](https://github.com/A555Ferrari/homelab/blob/main/README.en.md), with my AI assistant [JARVIS](https://github.com/A555Ferrari/jarvis-showcase/blob/main/README.en.md), a dozen services and a few VMs to practise on.

Every service has its own address. They were all browser bookmarks, and at some point I couldn't find anything any more. So I built a single page that answers three questions:

1. **Is everything running?** I want to see that at a glance, without opening a monitoring tool.
2. **Where is what?** All services in one place.
3. **What is switched on?** The gaming PC should only run when I need it, and the laptop has room for two VMs at a time. I switch both right here.

It is made to fit me. That is also why so much can be set: services, VMs, location and addresses all live in one file. How to make it yours is explained under [Customise](docs/einstellungen.en.md).

## The landscape shows data

The front ridge is the server temperature over the last 24 hours. A peak means it was working. Sun, moon, weather and season are real.

![Spring, summer night, autumn and winter](docs/bilder/jahreszeiten.png)

If something is wrong, it says so in large type below the clock, and Funke speaks up.

![A problem: the backup is overdue](docs/bilder/computer-stoerung.png)

## The bar

Appointments from the morning briefing, the latest notifications, the switches and the three things I open most. Switching off always asks first.

![The bar with appointments, notifications, switches and shortcuts](docs/bilder/computer-leiste.png)

## Applications

Below that, every service has a card. The ones I use a lot are bigger. If a VM is running, its card opens the screen right in the browser, without a Proxmox login.

![All services as cards](docs/bilder/computer-applications.png)

The filter at the top right picks a group, here only the VMs:

![The filter shows only the VMs](docs/bilder/computer-filter.png)

## Funke

The little robot in the boat (Funke means spark) speaks up when something is due: an appointment, rain, a PC that has been on for hours. You can also ask him things or have him switch something. What he doesn't know, he passes on to an AI. [More about him](docs/funke.en.md)

![Funke answers questions and switches things](docs/bilder/computer-funke.png)

## On the phone

Phones get their own layout with a bar at the bottom. The browser picks it by itself.

![The phone layout: start, switches, apps and Funke](docs/bilder/handy.png)

## Try it

The quickest way is the [live preview](https://a555ferrari.github.io/homelab-dashboard-showcase/). The switches and Funke work there too, there is just no server behind them. The cards lead to the matching demo, or to the repo that describes the service.

On your own computer you only need Python. The data is made up.

```
git clone https://github.com/A555Ferrari/homelab-dashboard-showcase
cd homelab-dashboard-showcase
python3 demo.py
```

Then open http://127.0.0.1:8099. The address can set another mood, for example `/?zeit=6.5&datum=2027-04-22&wetter=1` (hour, date, weather code).

It is also available as a download under [Releases](https://github.com/A555Ferrari/homelab-dashboard-showcase/releases/latest).

## Use it yourself

It is meant for a Proxmox server with Tailscale. A small program that supplies the readings is included.

| | |
|---|---|
| **[Install](docs/installieren.en.md)** | From the download to the finished address |
| **[Customise](docs/einstellungen.en.md)** | Your own services, VMs, location and colours |
| **[Funke](docs/funke.en.md)** | When he speaks up and what he understands |
| **[How it works](docs/aufbau.en.md)** | The parts and where the data comes from |
| **[Security](docs/sicherheit.en.md)** | Who gets in and what stays open |
| **[Testing](docs/testen.en.md)** | What has been checked and what hasn't |

## How it turned out

I'm super happy with it. It is made exactly for my own setup, and I can still customise almost everything: when a new service or VM comes along, I add it to one file and the card is there.

With Funke I now have one interface for the whole system. For most small tasks I don't even have to leave the dashboard: switching the PC on, starting a VM and opening its screen, checking what's on today or asking a quick question.

Getting there took three rounds with 21 drafts. Cockpits, pixel art and plain text pages were thrown out. What stayed is a mix of two: the lake with the real weather, and the switches right next to it.

## What's inside

Python (FastAPI) for the service, plain HTML, CSS and JavaScript for the page, the Proxmox API for the VMs, systemd and Tailscale. No framework, and the browser loads nothing from other servers.

This is a cleaned-up version of what runs at my place. Personal details are removed.

Made with the help of Claude. Licence: [MIT](LICENSE). The Figtree font uses the [SIL Open Font License](web/FIGTREE-LIZENZ.txt). Weather data comes from [Open-Meteo](https://open-meteo.com/).
