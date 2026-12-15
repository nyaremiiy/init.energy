---
title: How long will a power station last during an outage?
description: How long a portable power station lasts during an outage: the formula, a table of hours for 0.5–3 kWh stations and the difference between capacity and power.
section: rezervne-zhyvlennya
author: TODO
published: 2026-12-04
updated: 2026-12-04
related: generator-chy-zaryadna-stanciya; yak-rozrakhuvaty-yemnist-akumulyatora; yak-vybraty-invertor
---

A portable power station runs for as many hours as you get by dividing its usable capacity by the power of the appliances. An 865 Wh station runs a router, lights and a laptop for about {hours.basic.svit600} h, and with a fridge — about {hours.fridge.svit600} h. Below is a table for stations of different capacity and what "2 kW" in a station's name means.

## In short

- Hours = usable station capacity ÷ appliance power; usable capacity is about 90 % of rated.
- A 1 kWh station runs a router, lights and a laptop (168 W) for about 5.4 h, a 2 kWh station — about 10.7 h.
- Capacity (Wh) means how many hours; power (W) means which appliances the station can run.
- A fridge works in cycles, so with it the station lasts longer than the calculation shows.
- A portable station usually cannot run a pump, air conditioner or electric stove — they need an inverter with a battery.

## How to calculate run time

Find the station's capacity in watt-hours (Wh) on the case or in the datasheet, and add up the power of the appliances that will run at the same time.

**Hours = station capacity, Wh × 0.9 ÷ appliance power, W.**

For example, an 865 Wh station delivers about 778 Wh of usable energy. A router, lights and a laptop together use 168 W: 778 ÷ 168 ≈ 4.6 h.

## How long a station lasts: table

| Station capacity | Router (8 W) | Router, lights, laptop (168 W) | + fridge (318 W) |
|---|---|---|---|
| 500 Wh | ≈ 56 h | ≈ 2.7 h | ≈ 1.4 h |
| 865 Wh | ≈ 97 h | ≈ 4.6 h | ≈ 2.4 h |
| 1,000 Wh | ≈ 112 h | ≈ 5.4 h | ≈ 2.8 h |
| 2,000 Wh | ≈ 225 h | ≈ 10.7 h | ≈ 5.7 h |
| 3,000 Wh | ≈ 337 h | ≈ 16.1 h | ≈ 8.5 h |

The calculation is for appliances that run continuously. A fridge switches its compressor on periodically, so the real time with it is longer. Calculate your own set of appliances in the [backup calculator](/kalkulyator/okupnist-ses/#calculator).

## Capacity and power: what "2 kW" in the name means

Station names often say "1000 W", "2 kW" or "3 kW" — that is output power, not capacity. These numbers must not be confused:

- **Capacity, Wh or kWh** — how much energy the station stores. It sets how many hours it will run.
- **Power, W or kW** — how many appliances the station can run at once. It sets whether it can handle a kettle, a pump or an air conditioner.

A station with 2 kW of power and 1 kWh of capacity can run a kettle, but only for half an hour. A 600 W station will not start a 750 W pump, however large its battery.

## When a power station is not enough

A portable station suits an apartment well: router, lights, laptop, phones, fridge. But for a house it is often not enough:

- **A gas boiler with a pump and a well** need steady power and long run time — an inverter with a battery wired into the distribution board is better.
- **Long outages** — a portable station has to be recharged often; a 5 kWh battery runs a house with a boiler and pump (1,068 W) for about {hours.house.svitPlus5000} h.
- **Automatic switching** — a station only powers what is plugged into it; an inverter in the distribution board switches the house over by itself.

What to choose is covered in [Generator or power station: which is better](/blog/generator-chy-zaryadna-stanciya/) and [How to choose an inverter for an apartment and a house](/blog/yak-vybraty-invertor/).

## Questions and answers

### How long will a power station run a fridge?

A fridge uses about 150 W on average but works in cycles. An 865 Wh station together with a router, lights and a laptop runs it for about {hours.fridge.svit600} h by calculation, and longer in reality — the compressor does not run constantly.

### How long does a power station take to charge?

It depends on the charging power the station supports and on the source: a socket, a car or a solar panel. The charging time is in the station's datasheet; from a socket it is usually the shortest.

### Can a gas boiler be connected to a power station?

Yes, if the station outputs a pure sine wave and has enough power: the boiler itself uses about 60 W. But for a boiler with a pump and long outages, an inverter with a battery wired into the distribution board is more reliable.
