---
title: Hybrid inverter: what it is and how it works
description: A hybrid inverter combines the grid, a battery and solar panels: how it works during outages, how it differs from an ordinary one, what UPS mode and MPPT are.
section: rezervne-zhyvlennya
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: yak-vybraty-invertor; ses-pid-chas-vidkliuchennia; paralelne-pidkliuchennya-akumulyatoriv
---

A hybrid inverter is an inverter that works with the grid, a battery and solar panels at the same time. While the grid is on, it powers the house from the grid or the sun and charges the battery; when the grid goes off, it switches the house to the battery by itself. An ordinary backup inverter can only do the first and the last, without panels, and a grid-tied solar inverter shuts down completely without the grid.

## In short

- A hybrid inverter combines three sources: the grid, a battery and solar panels.
- During an outage it switches the connected appliances to the battery by itself — in UPS mode within a fraction of a second.
- A built-in MPPT controller charges the battery from the panels and powers the house with sunlight during the day.
- Panels can be added to a hybrid inverter later: the backup system becomes a solar plant.
- Inverter power sets which appliances run at once, battery capacity — for how many hours.

## How a hybrid inverter works

The inverter sits between the house distribution board, the grid, the battery and the panels, and decides every moment where to take energy from:

- **Grid on, no sun** — the house runs on the grid, the battery charges and waits.
- **Grid on and sun** — the house runs on the panels, surplus charges the battery and, depending on settings, goes to the grid.
- **No grid** — the inverter disconnects the house from the grid and powers it from the battery and panels.

Disconnecting from the grid is mandatory: the inverter must not feed voltage into a line where electricians may be working. That is why a hybrid inverter is connected through the distribution board, not into a socket.

## How a hybrid inverter differs from others

| | Inverter with battery (UPS) | Grid-tied solar inverter | Hybrid inverter |
|---|---|---|---|
| Works without the grid | yes | no | yes |
| Battery | yes | no | yes |
| Solar panels | no | yes | yes |
| Selling surplus to the grid | no | yes | yes, if settings and the contract allow |

A grid-tied inverter is cheaper, but during an outage a plant with it does not work even on a sunny day. More in [Does a solar plant work during a power outage](/blog/ses-pid-chas-vidkliuchennia/).

## UPS mode: how fast the inverter switches

In UPS mode the inverter constantly monitors the grid and switches to the battery as soon as the voltage disappears or goes out of range. Switching takes a fraction of a second: a computer, router and boiler do not shut off, the lights only barely flicker. The exact switching time is stated in the inverter's datasheet.

In normal mode the inverter may switch more slowly, but spends less energy idling. The mode is chosen for the appliances: for a boiler and computers — UPS.

## MPPT: charging from solar panels

The MPPT controller is the part of a hybrid inverter that takes the maximum power from the panels in the current sunlight. Its parameters set how many panels can be connected: maximum input voltage, current and power. How to calculate panels for an inverter is covered in [How many panels can be connected to an inverter](/blog/skilky-paneley-do-invertora/).

For example, the [SVIT HOME](/svit-home/) kit has a 6.2 kW VICTOR hybrid inverter with UPS mode and a 120 A charge controller, together with a 5.12 kWh SVIT PLUS 5000 battery. Without panels it works as a backup power system: it runs a house with a boiler, pump, fridge, lights and router for about {hours.house.svitHome} h. Panels can be added later without replacing the inverter.

## How to choose hybrid inverter power

List the appliances that must run at the same time during an outage and add a margin for the starting current of a pump or fridge. An apartment needs 1–3 kW, a house with a boiler and pump — 5–6 kW, a house with an electric stove, water heater and air conditioner — 8–10 kW or a three-phase inverter. More in [How to choose an inverter for an apartment and a house](/blog/yak-vybraty-invertor/).

## Questions and answers

### Can a hybrid inverter be installed without solar panels?

Yes. Without panels it works as a backup power system: it charges the battery from the grid and powers the house during outages. Panels can be added later if the inverter's MPPT controller supports them.

### Does a hybrid inverter work without a battery?

Many models work without a battery, feeding panel energy into the house while the grid is on. But during an outage there will be no stable power without a battery — backup needs a battery.

### Is a permit needed for a hybrid inverter?

A backup power system that does not sell energy to the grid needs no separate permit. If panels are connected to the inverter and surplus is sold under the feed-in tariff or self-generation, a contract with the grid operator is required.
