---
title: How to size a battery for an inverter
description: How to calculate battery capacity for an inverter: the formula, Wh and Ah, usable capacity of LiFePO₄ and AGM, examples for an apartment, a boiler and a house.
section: rezervne-zhyvlennya
author: TODO
published: 2026-12-04
updated: 2026-12-04
related: yak-vybraty-invertor; na-skilky-vystachyt-zaryadnoyi-stanciyi; generator-chy-zaryadna-stanciya
---

Battery capacity is calculated from two numbers: the power of the appliances that must run without grid power and the length of the outage in hours. Required capacity = power × hours ÷ usable share of capacity. Below are the formula, the conversion to amp-hours and ready examples for an apartment, a gas boiler and a house.

## In short

- Required capacity, Wh = appliance power, W × hours ÷ 0.9 (for LiFePO₄).
- Amp-hours are converted to watt-hours by multiplying by voltage: 48 V × 100 Ah ≈ 4.8 kWh.
- A lithium iron phosphate battery delivers about 90 % of its capacity, a lead-acid one (AGM, gel) — about half.
- A house with a boiler and a pump needs ≈ 4.7 kWh for a 4-hour outage — one ≈ 5 kWh battery.
- Take a margin: appliances get added and outages last longer than scheduled.

## How capacity is measured: Wh and Ah

Battery capacity is how much energy it stores. It is given in watt-hours (Wh, kWh) or amp-hours (Ah). Amp-hours mean nothing without voltage: 100 Ah at 12 V and at 48 V differ fourfold in energy.

**Wh = voltage, V × capacity, Ah.**

| Battery | Capacity, Ah | Energy |
|---|---|---|
| 12 V | 100 Ah | ≈ 1.2 kWh |
| 24 V | 100 Ah | ≈ 2.4 kWh |
| 48 V | 100 Ah | ≈ 4.8 kWh |

So compare batteries in kWh. For example, [SVIT PLUS 5000](/svit-plus-5000/) is 48 V and 100 Ah, i.e. 5.12 kWh (the nominal voltage of a lithium iron phosphate battery is 51.2 V).

## Usable capacity: LiFePO₄ and AGM

A battery must not be fully discharged, so the calculation uses usable capacity — a share of the rated one. How much depends on the battery type.

- **LiFePO₄ (lithium iron phosphate)** — about 90 %. This is the share used by the calculators on our site.
- **AGM and gel (lead-acid)** — roughly half: deep discharge quickly wears these batteries out.

So with the same rated capacity a lithium battery lasts almost twice as long. For the same hours a lead-acid battery has to be twice as large.

## Formula and examples

Add up the power of the appliances that must run at the same time, multiply by the outage hours and divide by the usable share of capacity.

**Required capacity = power × hours ÷ 0.9.**

| What runs | Power | Hours | Needed |
|---|---|---|---|
| Gas boiler | 60 W | 12 | ≈ 0.8 kWh |
| Apartment: router, lights, laptop, fridge | 318 W | 8 | ≈ 2.8 kWh |
| House: boiler, pump, fridge, lights, router | 1,068 W | 4 | ≈ 4.7 kWh |

A boiler needs a power station of 865 Wh for the night — like [SVIT 600](/svit-600/), which runs a boiler for about 13 hours. An apartment needs ≈ 2.8 kWh for 8 hours, and a house with a pump needs a ≈ 5 kWh battery for 4 hours, which runs it for about {hours.house.svitPlus5000} h.

Work out your own set of appliances and hours in the [backup calculator](/kalkulyator/okupnist-ses/#calculator) — it uses the same formula.

## From kWh to amp-hours

To convert the required capacity to amp-hours, divide watt-hours by the battery voltage: **Ah = Wh ÷ V.**

For the house in the example above (≈ 4.7 kWh) that is ≈ 93 Ah at 51.2 V — one 100 Ah battery. At 12 V it would be ≈ 400 Ah, i.e. several heavy batteries. Why houses use 48 V is explained in [How to choose an inverter for an apartment and a house](/blog/yak-vybraty-invertor/).

## How much margin to take

The formula gives a minimum. An engineer adds a margin because:

- outages last longer than the schedule says;
- the inverter itself uses part of the energy;
- over time appliances get added to the backup — an air conditioner, a second fridge, EV charging;
- if power goes off several times a day, the battery must manage to recharge between outages — whether it does depends on the gap and the charging power.

On a tight budget, choose a system you can add batteries to later: for example, SVIT PLUS 5000 batteries connect in parallel up to 16 units — up to 81.9 kWh.

## Questions and answers

### How long will a 100 Ah battery last?

It depends on voltage and type. A 12 V 100 Ah lithium iron phosphate battery (≈ 1.28 kWh) runs a router, lights and a laptop (168 W) for about 6.9 h, and with a fridge (318 W) for about 3.6 h. A 12 V 100 Ah lead-acid battery delivers only about half its capacity — roughly 3.6 and 1.9 h.

### How to size a battery for a gas boiler?

Multiply the boiler power by the outage hours and divide by 0.9. A boiler uses about 60 W, so for 12 hours it needs ≈ 0.8 kWh. If the heating system has a separate circulation pump, add its power too.

### Why is usable capacity lower than rated?

Deep discharge shortens battery life, so the battery management system (BMS) does not let it discharge completely. For lithium iron phosphate batteries the usable share is about 90 %, for lead-acid — roughly half.

### Can a battery be added later?

Yes, if the inverter and battery support it: the new battery is connected in parallel to the existing one. It is better to use the same model — different batteries in one system charge unevenly. An engineer checks what can be added to your system.
