---
title: Inverter battery in winter: where to install it
description: Can a LiFePO₄ battery be installed in an unheated room: charge and discharge temperatures, battery heating, a garage, basement and boiler room in winter.
section: nakopychuvachi
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: akumulyator-lifepo4; paralelne-pidkliuchennya-akumulyatoriv; yak-vybraty-invertor
---

A LiFePO₄ inverter battery is best installed in a heated room or where the temperature does not drop below 0 °C in winter. In frost the battery discharges, but it must not be charged below zero without heating: the BMS blocks charging, and after an outage the battery will not recover. For a garage or an unheated boiler room, choose a battery with built-in heating or insulate the installation place.

## In short

- LiFePO₄ can discharge in frost, usually from −10 or −20 °C, but with less capacity.
- Charging below 0 °C without heating damages the cells — the BMS blocks it.
- The best place is a dry room with a temperature from +5 to +25 °C.
- Batteries with built-in heating are available for unheated rooms.
- The inverter also has its own operating temperature range — check the datasheets of both devices.

## What happens to a battery in frost

Cold slows down chemical reactions in the cells. During discharge the battery delivers less energy — in frost capacity drops by 10–30 %, and voltage under load sags faster.

Charging in frost is more dangerous: lithium cannot enter the anode in time and is deposited on it as metal. This irreversibly reduces capacity and can damage the cell. That is why the BMS does not allow charging below 0 °C until the battery warms up.

## Battery operating temperatures

The range is given separately for charge and discharge. For example:

| Battery | Discharge | Charge |
|---|---|---|
| [SVIT PLUS 5000](/svit-plus-5000/) | −10 … +50 °C | the datasheet gives a general operating range |
| [SVIT PLUS 16000](/svit-plus-16000/) | from −20 °C | from 0 °C, built-in heating as an option |

If the datasheet gives a single range, assume the battery can only be charged safely above 0 °C.

## Where to install a battery at home

- **A storeroom, basement or boiler room in the heated part of the house** — the best places: stable above-zero temperature, dry, close to the distribution board.
- **A garage, unheated boiler room or attic** — only with battery heating or an insulated cabinet; an attic also overheats in summer.
- **Outdoors** — only for systems in a cabinet rated IP54 or higher with their own climate control, like industrial BESS.

A LiFePO₄ battery does not emit gases, so no separate ventilation is needed. But there must be no boiler, radiators, water or direct sunlight next to it.

## How to protect a battery in a cold room

1. **A battery with heating.** A built-in heater warms the cells above zero before charging, using energy from the inverter or the grid.
2. **An insulated cabinet.** The battery warms up a little during operation; in an insulated cabinet it keeps the heat longer.
3. **A small heater with a thermostat** in the room with the battery, to keep it above 0 °C.

The [SVIT HOME](/svit-home/) kit with an SVIT PLUS 5000 battery is rated for −10 … +50 °C; in unheated rooms we recommend at least minimal frost protection for it.

## Questions and answers

### Can a LiFePO₄ battery be installed in an unheated garage?

Yes, if the temperature there does not drop below 0 °C in winter or the battery has built-in heating. Without heating, in frost the battery will discharge but not charge, so after the first outage it will stay empty.

### At what temperature can LiFePO₄ be charged?

From 0 °C and above, ideally from +10 to +30 °C. Below zero the BMS blocks charging until the cells warm up — by themselves or with a built-in heater.

### Does a battery lose capacity in winter?

In frost it delivers 10–30 % less energy, but after warming up the capacity returns. Irreversible losses come only from charging in frost without heating.
