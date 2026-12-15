---
title: How to choose a power station for an apartment
description: How to choose a power station for an apartment: list of appliances, power and starting current, capacity in Wh, pure sine wave, battery type, solar charging.
section: nakopychuvachi
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: na-skilky-vystachyt-zaryadnoyi-stanciyi; chysta-synusoyida; soniachna-panel-dlya-zaryadnoyi-stanciyi
---

A portable power station is chosen by three numbers: the power of the appliances that must run at the same time, the hours without grid power and the starting current of appliances with motors. For an apartment where a router, lights and a laptop run during an outage, a 600 W station of about 1 kWh is enough: an 865 Wh station runs this set for about {hours.basic.svit600} h.

## In short

- First list your appliances and their power — both the power and the capacity of the station depend on it.
- Station power (W) must exceed the total of the appliances, and peak power must cover the start of a fridge or pump.
- Capacity (Wh) sets the hours: usable capacity ÷ appliance power.
- A boiler, fridge and laptop need a station with a pure sine wave.
- To power a pump, a water heater or a whole house, an inverter with a battery is wired into the distribution board instead of a station.

## Step 1. List your appliances

Write down what must run when the grid goes off and how many watts each appliance uses. The power is on the case, the power adapter or in the datasheet. Typical figures for an apartment:

| Appliance | Power |
|---|---|
| Router | ≈ 8 W |
| Lighting, 10 LED bulbs | ≈ 100 W |
| Laptop | ≈ 60 W |
| TV | ≈ 100 W |
| Fridge | ≈ 150 W while running |
| Gas boiler | ≈ 60 W |

A router, lights and a laptop together use 168 W, with a fridge — 318 W. An electric kettle, microwave, water heater and iron each use 1–2 kW: if they must run during an outage, the station has to be much more powerful.

## Step 2. Power: what the station can run

The station's rated power is how many watts it delivers continuously. The total of appliances switched on at the same time must be lower, preferably with a 20–30 % margin.

Look at peak power separately. A fridge, pump or washing machine draw several times their running power for a second at start-up. If the station's peak is lower than the starting current, it shuts down from overload. For example, [SVIT 600](/svit-600/) has 600 W rated and 1,200 W peak power: enough for a router, lights, a laptop and a household fridge, but not for a 750 W well pump.

## Step 3. Capacity: how many hours

Capacity in watt-hours (Wh) shows how much energy the station stores. Run time is calculated like this:

**Hours = capacity, Wh × 0.9 ÷ appliance power, W.**

0.9 is the usable share of capacity: part of the energy goes to inverter losses and protecting the battery from deep discharge. An 865 Wh station runs a router, lights and a laptop for about {hours.basic.svit600} h, and with a fridge — about {hours.fridge.svit600} h. A table for 0.5 to 3 kWh stations is in [How long will a power station last during an outage](/blog/na-skilky-vystachyt-zaryadnoyi-stanciyi/).

Choose capacity for the longest outage in your schedule, not the average one: the station must last until power returns so it can recharge.

## Pure sine wave and battery type

The station's inverter converts battery energy into 220 V. If that voltage is a pure sine wave, like the grid, the station is safe for a boiler, fridge, laptop and router. A modified sine wave is cheaper, but motors heat up and hum on it, and the boiler's electronics may not start. More in [Pure sine wave: what it is and why an inverter needs it](/blog/chysta-synusoyida/).

Battery life is measured in charge-discharge cycles, given in the datasheet. LiFePO₄ (lithium iron phosphate) batteries usually have more cycles and are more resistant to overheating than NMC lithium-ion, but are heavier. If power goes off every day, each day is a cycle, so battery life matters as much as capacity.

## Charging: from a socket, the sun and a generator

The station must recharge between outages. Check the full charge time from a socket in the datasheet: if power comes back for 2–3 hours and the station takes 6 to charge, it will start the next outage half empty.

The second source is a solar panel: it charges the station during the day, even when the grid is off for a long time. How to match a panel to the station's input is covered in [Solar panel for a power station: how to choose](/blog/soniachna-panel-dlya-zaryadnoyi-stanciyi/). From a generator the station charges like from an ordinary socket.

It helps when a station can charge and power appliances at the same time — then it works like a UPS. Whether a model has this function and how fast it switches over is stated in its datasheet.

## When you need an inverter with a battery, not a station

A portable station only powers what is plugged into its sockets. For a house this is often not enough:

- a gas boiler with a pump and a well must run without moving extension cords — an inverter in the distribution board switches them over by itself;
- a well pump, an air conditioner and a water heater are more powerful than most portable stations;
- long outages need 5 kWh or more: the [SVIT HOME](/svit-home/) kit with a 5.12 kWh battery runs a house with a boiler, pump and fridge for about {hours.house.svitHome} h.

How to choose such an inverter is covered in [How to choose an inverter for an apartment and a house](/blog/yak-vybraty-invertor/).

## Questions and answers

### What power station does an apartment need?

For a router, lights, a laptop and phones — a 600 W station of about 1 kWh: an 865 Wh station runs them for about {hours.basic.svit600} h. If you need to run a fridge longer or use a kettle, choose more power and capacity.

### What matters more: station power or capacity?

Both numbers. Power sets which appliances the station can run at once, capacity — for how many hours. A 2 kW station with 500 Wh of capacity will start a kettle but run flat in a quarter of an hour.

### Can a power station be connected to the distribution board?

Only through a transfer switch installed by an electrician: a station must never be plugged straight into a socket — the voltage would go into the house wiring. To power the distribution board, it is more reliable to install an inverter with a battery right away.

### How long does a power station last?

It depends on the battery's cycle life and how often the station is discharged. For example, the SVIT 600 battery is rated for more than 2,000 cycles — over five years of daily outages.
