---
title: Connecting batteries in parallel to an inverter
description: How to increase inverter battery capacity: connecting 48 V batteries in parallel, how many modules to link, adding a battery later and what to consider.
section: nakopychuvachi
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: akumulyator-lifepo4; yak-rozrakhuvaty-yemnist-akumulyatora; yak-vybraty-invertor
---

To increase the capacity of a backup power system, identical 48 V batteries are connected in parallel: the voltage stays the same, while capacity and run time add up. Two 5.12 kWh batteries give 10.24 kWh and run the same house twice as long. How many modules can be linked is set by the battery datasheet, and how much power they deliver — by the inverter.

## In short

- Batteries of the same voltage are connected in parallel: capacity adds up, voltage does not change.
- Identical modules of one model work best; the BMS may not combine different batteries.
- The maximum number of modules is in the datasheet: SVIT PLUS 5000 — up to 16 (81.9 kWh), SVIT PLUS 16000 — up to 16 (257.1 kWh).
- Batteries can be added later if the model is still produced and the inverter supports it.
- More batteries extend run time but do not increase power — the inverter limits it.

## Parallel and series connection

**In parallel** — plus to plus, minus to minus. Voltage stays at 48 V, capacity in kilowatt-hours adds up. This is how a backup power system is expanded.

**In series** — plus of one battery to minus of the next. Capacity stays the same, while voltage adds up: two 48 V batteries give 96 V. This is how high-voltage systems are built, but it does not suit a 48 V inverter.

Home 48 V systems use only parallel connection.

## How many batteries can be linked

The limit is set by the battery manufacturer: how many modules the BMS can combine into one system and coordinate with the inverter. For example:

| Battery | Module capacity | Modules in parallel, up to | Total |
|---|---|---|---|
| [SVIT PLUS 5000](/svit-plus-5000/) | 5.12 kWh | 16 | 81.9 kWh |
| [SVIT PLUS 16000](/svit-plus-16000/) | 16.07 kWh | 16 | 257.1 kWh |

With an inverter, one SVIT PLUS 5000 battery runs a house with a boiler, pump, fridge, lights and router (1,068 W) for about {hours.house.svitPlus5000} h, SVIT PLUS 16000 — about {hours.house.svitPlus16000} h. Each additional module adds the same number of hours.

## What to consider

- **Identical batteries.** Modules of one model have the same voltage and BMS algorithm. Batteries from different manufacturers or of different age may discharge unevenly; mixing them is not recommended.
- **Communication with the inverter.** One battery in the system is the master: it reports the state of all modules to the inverter via CAN or RS485. The inverter must support the battery's protocol.
- **Charge and discharge current.** The total current is shared between modules. The more modules, the lower the load on each.
- **Cables and busbar.** Cables from each battery to the busbar must be of equal length and cross-section, with a breaker or fuse — otherwise the modules are loaded unevenly.
- **Inverter power.** Ten batteries on a 6 kW inverter still give no more than 6 kW: they extend run time, not power.

## Can a battery be added later

Yes, it is convenient to start a system with one battery and add modules when outages get longer or consumption grows. Before that, check:

1. whether your model or a compatible one is still produced;
2. whether the maximum number of modules in the datasheet has not been reached;
3. whether the inverter supports the larger capacity and charging current.

Before connecting, a new module is charged to the same level as the existing ones to equalise voltage. The connection is done by an engineer, who updates the BMS and inverter settings.

## Questions and answers

### Can batteries of different capacity be connected in parallel?

Technically yes, if voltage and chemistry are the same, but BMS of different models may not coordinate, and the smaller battery will discharge more deeply. It is more reliable to expand the system with identical modules of one model.

### How many batteries can be connected to an inverter?

As many as the battery datasheet allows and the inverter supports: for SVIT PLUS 5000 and SVIT PLUS 16000 — up to 16 modules. Calculate the capacity for your house using [How to size a battery for an inverter](/blog/yak-rozrakhuvaty-yemnist-akumulyatora/).

### Will power increase if a battery is added?

No, the system's power is limited by the inverter. A second battery doubles run time, but appliances more powerful than the inverter will still not start.

### Can a new battery be added to an old one?

Yes, if it is the same model and the BMS combines them. The old battery has less remaining capacity, so the system will discharge according to it; an engineer checks the condition of the old module before connecting.
