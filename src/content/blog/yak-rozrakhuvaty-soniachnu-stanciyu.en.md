---
title: How to size a solar power plant for a house
description: How to size a home solar plant step by step: consumption, the output of 1 kW in your region, power, inverter, battery and payback, with a worked example.
section: ses
author: TODO
published: 2026-12-10
updated: 2026-12-10
related: skilky-elektroenerhiyi-spozhyvaye-budynok; skilky-heneruye-soniachna-panel; skilky-paneley-dlya-budynku
---

A home solar plant is sized from annual consumption: divide it by how much energy 1 kW of panels gives in your region, and you get the plant power. The power then sets the number of panels and the inverter, the outage schedule sets the battery, and the tariff sets the payback. A house using 450 kWh a month in Lviv region needs a 5 kW plant — {ses.5.panels} panels.

## In short

- Step 1 — annual consumption from your electricity bills.
- Step 2 — how much 1 kW of panels gives in your region: from ≈ 1,050 to ≈ 1,360 kWh a year.
- Step 3 — plant power = annual consumption ÷ output of 1 kW.
- Step 4 — an inverter for the power and load, a battery for the hours without power.
- An online calculator gives an estimate; an engineer sizes the exact plant after inspecting the roof.

## Step 1: the house's consumption for a year

Start with your electricity bills for the last 12 months or the difference in meter readings over a year. A year works better than a single month: in winter a house usually uses more than in summer.

If you only have the bill amount, divide it by the tariff: 1,944 UAH a month at 4.32 UAH per kWh is 450 kWh. How to estimate consumption from appliances is covered in [How much electricity does a private house use](/blog/skilky-elektroenerhiyi-spozhyvaye-budynok/).

## Step 2: how much 1 kW of panels gives in your region

The annual output of 1 kW of panels depends on the region. According to [PVGIS](https://re.jrc.ec.europa.eu/pvg_tools/en/) — the European Commission service used by designers — it ranges from ≈ 1,050 kWh in Volyn region to ≈ 1,360 kWh in Kherson region, ≈ 1,180 kWh on average across Ukraine.

| Region | 1 kW of panels per year |
|---|---|
| Kherson | ≈ 1,360 kWh |
| Odesa | ≈ 1,320 kWh |
| Kyiv | ≈ 1,120 kWh |
| Lviv | ≈ 1,080 kWh |
| Volyn | ≈ 1,050 kWh |

Data for all regions is on the [Solar power plants](/cec/#ses-regions) page.

## Step 3: plant power and number of panels

**Plant power, kW = annual consumption, kWh ÷ output of 1 kW in your region.**

Example: a house in Lviv region uses 450 kWh a month, i.e. 5,400 kWh a year. 5,400 ÷ 1,080 = 5 kW. That is {ses.5.panels} panels of 550–570 W and ≈ {ses.5.area} m² of roof. The same house in Kherson region is covered by a ≈ 4 kW plant.

Number of panels = plant power ÷ power of one panel. A table for 5–20 kW plants is in [How many solar panels does a house need](/blog/skilky-paneley-dlya-budynku/).

## Step 4: inverter and battery

**The inverter** is chosen for the plant power and for the appliances that may run at the same time. If you need power during outages, choose a hybrid inverter, because a grid-tied one shuts down together with the grid. How many panels an inverter takes is set by its datasheet — see [How many panels can be connected to an inverter](/blog/skilky-paneley-do-invertora/).

**The battery** is sized not from the plant but from what must run without power and for how many hours:

**Battery capacity, kWh = appliance power, kW × hours without power ÷ 0.9.**

0.9 is the usable share of a lithium battery's capacity. Examples are in [How to size a battery for an inverter](/blog/yak-rozrakhuvaty-yemnist-akumulyatora/).

## Step 5: savings and payback

**Annual savings = plant energy you use yourself, kWh × tariff.**

Energy the house uses directly during the day or from the battery in the evening saves the full 4.32 UAH tariff. Surplus sent to the grid is paid at the selling price. That is why it pays to run the water heater, washing machine or air conditioner during the day.

**Payback, years = plant cost ÷ annual savings.** Examples for 5 and 10 kW plants are in [How long does a solar plant take to pay back](/blog/za-skilky-okupayetsya-ses/).

## What an online calculator does not see

A calculator uses the average output of the region, while a specific roof may give a different result. During an inspection the engineer checks:

- **Roof slopes.** Panels facing south give the most energy; east or west give less, but spread it more evenly over the day.
- **Shade.** Trees, chimneys and neighbouring houses shade the panels, especially in winter when the sun is low.
- **Roof area and structure.** They set how many panels fit and what mounting is needed.
- **Permitted power.** The plant cannot exceed the capacity allowed by your contract with the grid operator.

You can get an estimate for your house in the [payback calculator](/kalkulyator/okupnist-ses/#calculator): it calculates power, monthly generation, savings and a battery for outages.

## Questions and answers

### How accurate is an online solar plant calculator?

It gives an estimate: power and generation based on the average output of your region from PVGIS. On a specific roof the result depends on slopes, shade and tilt, so an engineer sizes the exact plant after an inspection.

### Can a plant be sized without inspecting the roof?

Power and approximate generation — yes, from consumption and region. How many panels fit, what mounting is needed and whether there is shade can only be checked on site.

### Should a plant be sized with a margin?

If you plan a heat pump, air conditioner or electric water heater, consumption will grow — size the plant with that in mind or leave roof space to add panels later.

### Should winter be taken into account?

Yes, which is why a plant is sized for a year: in summer it gives a surplus, in winter several times less, and the house takes part of its energy from the grid. More in [Do solar panels work in winter](/blog/soniachni-paneli-vzymku/).
