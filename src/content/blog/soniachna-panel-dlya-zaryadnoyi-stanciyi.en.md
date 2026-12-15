---
title: Solar panel for a power station: how to choose
description: How to choose a solar panel for a portable power station: input voltage and current, panel power, how long a station takes to charge from the sun, connectors.
section: nakopychuvachi
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: yak-vybraty-zaryadnu-stanciyu; na-skilky-vystachyt-zaryadnoyi-stanciyi; skilky-heneruye-soniachna-panel
---

A solar panel for a power station is chosen by the station's solar input: the panel voltage must fit the input range, and its power should not exceed the maximum the station accepts. On a clear day a panel actually gives 60–75 % of its rated power, so a 200 W panel charges an 865 Wh station in about 6 hours of sunshine.

## In short

- Check the solar input in the station's datasheet: voltage range, maximum current or power, and connector type.
- The panel's open-circuit voltage (Voc) must not exceed the input maximum — it rises in frost.
- In reality a panel gives 60–75 % of rated power at noon on a clear day, and much less in cloudy weather.
- A 100 W panel charges an 865 Wh station in ≈ 12 h of sun, 200 W — ≈ 6 h, 300 W — ≈ 4 h.
- Large rooftop panels (550–570 W) have a voltage of 40–50 V and may not suit a station with a low-voltage input.

## What to check in the station's datasheet

A station's solar input has three limits, and the panel must fit all of them:

1. **Voltage range**, for example 12–28 V or 12–60 V. Below it the station will not start charging; above it the input may fail.
2. **Maximum current or power**, for example 10 A or 200 W. A larger panel will not cause harm if the voltage is within range, but the station will only take its maximum.
3. **Connector**: DC 5.5 mm, XT60, Anderson or MC4. An adapter is bought separately if the panel's connector is different.

For example, [SVIT 600](/svit-600/) has a 24 V / 20 A solar input. Which panel to connect to it, a manager will advise at purchase.

## Panel voltage: Voc and Vmp

A panel's label shows two voltages:

- **Vmp** — voltage at the operating point, when the panel delivers maximum power;
- **Voc** — open-circuit voltage, when nothing is connected. It is 15–20 % higher than Vmp.

It is Voc that must be compared with the station's input maximum: the panel outputs it at the moment of connection. In frost the panel voltage rises further, so leave a margin. Two panels in series add up voltage, in parallel — current.

## How much power you need

A panel gives its rated power under laboratory conditions. In practice — sun at an angle, heating, dust, controller losses — at noon on a clear day it gives 60–75 % of rated power, several times less in cloudy weather.

Approximate time to charge an 865 Wh station from empty on a clear day (70 % of panel power):

| Panel | Real output at noon | Charge time |
|---|---|---|
| 100 W | ≈ 70 W | ≈ 12 h of sun |
| 200 W | ≈ 140 W | ≈ 6 h of sun |
| 300 W | ≈ 210 W | ≈ 4 h of sun |

In winter and on cloudy days the time grows several times: in December a panel produces about five times less than in June. How much a panel generates by month is covered in [How much does a solar panel and 1 kW of panels generate](/blog/skilky-heneruye-soniachna-panel/).

## Portable or fixed panel

**A folding portable panel** of 100–200 W weighs a few kilograms and folds like a suitcase: convenient on a balcony, on the road and camping. It usually already has a connector for power stations.

**A rigid fixed panel** is cheaper per watt and lasts longer, but has to be mounted. Small panels with 18–24 V suit a station; 550–570 W rooftop panels are designed for inverters with a high input voltage.

## How to charge a station from the sun

- Place the panel in direct sun, perpendicular to the rays; turn it to follow the sun a few times a day.
- Even partial shade from a branch or a balcony frame noticeably reduces charging.
- Do not charge through glass: it takes away part of the light.
- Keep the station in the shade: a battery in the sun heats up and the controller reduces the charging current.

If you need solar charging every day for the whole house, a hybrid system with rooftop panels and a battery is more effective — how it works is covered in [Does a solar plant work during a power outage](/blog/ses-pid-chas-vidkliuchennia/).

## Questions and answers

### Which solar panel can be connected to a power station?

One whose open-circuit voltage (Voc) does not exceed the station's solar input maximum, with a matching connector or an adapter. The panel's power can exceed the input maximum — the station will simply take its maximum.

### How long does a power station take to charge from a solar panel?

Divide the station's capacity by 70 % of the panel's power: a 200 W panel charges an 865 Wh station in about 6 hours of clear sun. In cloudy weather and in winter — several times longer.

### Can a panel from a rooftop solar plant be connected to a power station?

Usually not: 550–570 W panels have an open-circuit voltage of 40–50 V, while the solar inputs of many portable stations are designed for less. Check the maximum input voltage in the station's datasheet.

### Can a station charge from the sun and power appliances at the same time?

Many stations can, but then only what is left after the appliances goes to charging. Whether your model supports it is stated in its datasheet.
