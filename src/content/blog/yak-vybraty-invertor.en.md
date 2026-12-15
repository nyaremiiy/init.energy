---
title: How to choose an inverter for an apartment and a house
description: How to choose a home inverter: appliance power, pure sine wave for a boiler and pump, 12, 24 or 48 V, hybrid or backup, and how many hours it will last.
section: rezervne-zhyvlennya
author: TODO
published: 2026-12-03
updated: 2026-12-03
related: yak-rozrakhuvaty-yemnist-akumulyatora; generator-chy-zaryadna-stanciya; na-skilky-vystachyt-zaryadnoyi-stanciyi
---

An inverter is chosen by three things: the power of the appliances that must run without grid power, the voltage waveform (a gas boiler and a pump need a pure sine wave) and whether there will be solar panels. We go through each and show what to choose for an apartment and what for a house.

## In short

- Inverter power must exceed the total of appliances running at the same time, with a margin for starting a pump and a fridge.
- A gas boiler and a pump need a pure sine wave.
- How many hours the system lasts is set by battery capacity, not by the inverter.
- If you plan solar panels, choose a hybrid inverter, even if the panels come later.
- For an apartment without a boiler, a plug-in power station is often enough.

## What an inverter does

An inverter converts the battery's direct current into 230 V alternating voltage — the same as in a socket. It does not store energy itself: during an outage the appliances run on the battery, and the inverter only delivers its energy to the house wiring.

Backup inverters work like a UPS: when the grid is on, they pass grid power to the appliances and charge the battery, and when it goes off they switch to the battery automatically.

## How much power you need

Inverter power is chosen from the total of appliances that must run at the same time. List what you need without grid power and add up their power:

| Appliance | Power | What to consider |
|---|---|---|
| Router | ≈ 8 W | |
| Lighting, 10 LED bulbs | ≈ 100 W | |
| Laptop | ≈ 60 W | |
| TV | ≈ 100 W | |
| Fridge | ≈ 150 W | starting current |
| Gas boiler | ≈ 60 W | needs a pure sine wave |
| Well pump | ≈ 750 W | starting current, pure sine wave |
| Air conditioner | ≈ 750 W | starting current |
| Electric stove | ≈ 1,000 W | |

A fridge, a pump and an air conditioner draw several times their rated power at start-up. That is why an inverter is chosen with a margin: an apartment with a fridge usually needs 1–3 kW, a house with a well pump — several kW.

**Example.** A boiler, pump, fridge, lights and router together use 1,068 W. A 6.2 kW inverter, as in the [SVIT HOME](/svit-home/) kit, runs this set with a margin for starting the pump.

## Pure or modified sine wave

Choose an inverter with a pure sine wave if it will power a boiler, pump, fridge or air conditioner. On a modified sine wave, motors and pumps heat up and hum, and the gas boiler's controls may not start.

A modified sine wave only suits simple devices — lamps, chargers, a router. For a home today, a pure sine wave inverter is almost always the choice.

## Backup, hybrid or grid-tied

To keep running during outages you need an inverter that works with a battery: backup or hybrid. A grid-tied inverter shuts down during an outage — it is only for solar panels and daytime savings.

| | Backup (with battery) | Hybrid | Grid-tied |
|---|---|---|---|
| Works when the grid is off | yes | yes | no — shuts down with the grid |
| Solar panels | no | yes | yes |
| Battery | required | can be added now or later | none |
| Who it suits | apartment; a house for backup only | a house with panels now or later | daytime savings, no backup |

A hybrid inverter combines everything: grid, battery and solar panels. If panels are even in your plans, it is better to choose a hybrid right away so you don't have to replace the inverter later.

## Battery voltage: 12, 24 or 48 V

The more powerful the inverter, the higher the battery voltage it uses. 12 V means small inverters for a router and lights. A house with a boiler and pump uses 48 V systems: at the same power the current is two to four times lower, so cables are thinner and losses smaller.

The inverter and battery voltage must match. 48 V lithium iron phosphate (LiFePO₄) batteries are the most common choice for a house: they withstand thousands of charge cycles.

## How many hours it will last

How many hours appliances run is set by the battery capacity, not the inverter. Usable capacity is about 90 % of rated, so hours are calculated like this:

**Hours = usable capacity ÷ appliance power.** For example, a 5.12 kWh battery × 90 % = 4.6 kWh; the house set is 1,068 W; 4.6 ÷ 1.068 ≈ {hours.house.svitPlus5000} h.

| Appliances | Power | 865 Wh station | Battery ≈ 5 kWh | Battery ≈ 16 kWh |
|---|---|---|---|---|
| Router, lights, laptop | 168 W | ≈ {hours.basic.svit600} h | ≈ {hours.basic.svitPlus5000} h | ≈ {hours.basic.svitPlus16000} h |
| + fridge | 318 W | ≈ {hours.fridge.svit600} h | ≈ {hours.fridge.svitPlus5000} h | ≈ {hours.fridge.svitPlus16000} h |
| House: boiler, pump, fridge, lights, router | 1,068 W | — | ≈ {hours.house.svitPlus5000} h | ≈ {hours.house.svitPlus16000} h |

"—" means the station cannot run the pump: its output power is not enough. Calculate your own set of appliances in the [backup calculator](/kalkulyator/okupnist-ses/#calculator).

## What to choose for an apartment and what for a house

### Apartment

An apartment usually needs to power a router, lights, a laptop and a fridge — about 320 W. A plug-in [power station](/svit-600/) works without installation. If you want the apartment to switch over automatically and last longer, an inverter with a battery is wired into the distribution board.

### House

A house adds a gas boiler and a well pump, so it needs a pure sine wave inverter of several kW and a 48 V battery. A ≈ 5 kWh battery runs such a house for about {hours.house.svitPlus5000} h, ≈ 16 kWh — about {hours.house.svitPlus16000} h. If you plan solar panels, choose a hybrid inverter.

## How an inverter is connected

The inverter is connected to the distribution board: appliances that must run without grid power go on a separate line, and the rest stays on the grid. This way the inverter is not overloaded by an electric stove or water heater.

The connection is done by an electrician: they check the wiring and install breakers and grounding. The battery and inverter are mounted next to each other in a dry, ventilated place.

## Questions and answers

### What inverter does a gas boiler need?

One with a pure sine wave. The boiler itself uses little, about 60 W, but its controls and circulation pump are sensitive to the waveform: on a modified sine wave the boiler may not start or may hum.

### What is better for an apartment: an inverter or a power station?

A power station runs from a socket and needs no installation — enough for a router, lights, a laptop and a fridge for a few hours. An inverter with a battery is wired into the distribution board: it powers the chosen lines by itself and lasts longer, because the battery can be larger.

### Inverter or generator?

An inverter with a battery runs silently, without fuel, and switches over by itself. A generator needs fuel, ventilation and manual starting or separate automation, and it cannot be used in an apartment.

### Can solar panels be connected to an ordinary inverter?

No: panels are not connected directly to a battery inverter without a solar charge controller. Panels need a hybrid inverter — it can be installed now and the panels added later.

### How many batteries can be connected to an inverter?

It depends on the inverter and the battery: each model has a parallel connection limit. For example, 5.12 kWh batteries like [SVIT PLUS 5000](/svit-plus-5000/) connect up to 16 units — 81.9 kWh in total. An engineer checks how many your inverter supports.
