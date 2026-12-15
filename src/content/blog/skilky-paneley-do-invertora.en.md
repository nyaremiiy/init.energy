---
title: How many solar panels can you connect to an inverter?
description: How many solar panels you can connect to an inverter: power, voltage and current from the datasheet, how to size a string, an example for a 6 kW inverter.
section: ses
author: TODO
published: 2026-12-07
updated: 2026-12-07
related: yak-vybraty-soniachni-paneli; skilky-paneley-dlya-budynku; yak-vybraty-invertor
---

How many panels an inverter takes is set by three figures in its datasheet: the maximum PV power, the maximum input voltage and MPPT voltage range, and the current per input. For example, a common single-phase 6 kW hybrid inverter has a maximum input voltage of 500 V, so one string can hold only a handful of panels, and there are two inputs.

## In short

- The number of panels is limited by three inverter parameters: maximum PV power, maximum voltage and current per input (MPPT).
- A string's voltage is the sum of the panels' voltages; it must not exceed the inverter's maximum even in frost, when panel voltage rises.
- A panel's current must not exceed the MPPT input's maximum current.
- The total panel power can be somewhat higher than the inverter's power — within the limit the datasheet allows.
- The exact calculation is made from the datasheets of the specific panels and inverter.

## Three limits from the inverter datasheet

An inverter datasheet has a PV input section. Three lines matter:

| Datasheet parameter | What it limits |
|---|---|
| Max. PV input power | the total power of all panels |
| Max. PV input voltage, MPPT voltage range | how many panels can be connected in series in one string |
| Max. PV input current, number of MPPTs | how many strings and which panels can go to each input |

For example, Deye SUN-6K-SG04LP1 single-phase hybrid inverters have a maximum input voltage of 500 V, an MPPT range of 150–425 V and two MPPT inputs with one string each ([Deye datasheet](https://www.deyeinverter.com/deyeinverter/2023/06/27/datasheet_sun-%283-6%29k-sg04lp1_230626_en.pdf)).

## How to count panels in one string

Panels in a string are connected in series, and their voltages add up. So the number of panels in a string is limited by voltage.

**Maximum panels per string = inverter's maximum voltage ÷ panel's open-circuit voltage in frost.**

The open-circuit voltage (Voc) comes from the panel datasheet. It rises in frost, so a margin is added — roughly 10–15%, calculated more precisely with the temperature coefficient from the panel datasheet.

**An example with illustrative figures.** A 550 W panel with Voc ≈ 50 V may give ≈ 57 V in frost. 500 V ÷ 57 V ≈ 8.7 — so no more than 8 panels in one string. At the same time the string's working voltage must stay within the MPPT range, so a string that is too short won't work either.

## How many panels in total

The total number of panels is limited by the number of MPPT inputs and the maximum PV power in the inverter datasheet.

- **By inputs:** with two inputs and one string of up to 8 panels on each, the voltage allows up to 16 panels.
- **By power:** the total panel power may not exceed the Max. PV input power in the datasheet. For hybrid inverters it is usually higher than the inverter's rated power — they send part of the energy to the battery.
- **By current:** the panel's working current must be no higher than the MPPT input's maximum current.

The final number is the smallest of these limits. For a 5 kW plant on 550–570 W panels it is {ses.5.panels} panels, for 10 kW {ses.10.panels}; how many your house needs is calculated from consumption — see [How many solar panels does a house need?](/blog/skilky-paneley-dlya-budynku/).

## What happens if you exceed the limits

Exceeding the voltage is the most dangerous: on a frosty sunny morning the string voltage can go above the maximum and damage the inverter input — such a case is usually not covered by the warranty.

Exceeding the power is less critical: the inverter simply clips the excess in sunny hours, but part of the panels' energy is lost. That is why the calculation is made from the datasheets of the specific panels and inverter, not by eye. An engineer does it at the design stage — see [Turnkey solar power plants](/cec/).

## Questions and answers

### How many panels can be connected to a 6 kW inverter?

It depends on the inverter and panel models. For a single-phase 6 kW hybrid inverter with two MPPT inputs and a 500 V maximum, it is usually two strings of several panels each, and the total power is limited by the inverter datasheet. The exact number is calculated from the datasheets.

### Can I connect more panels than the inverter's power?

Yes, within what the datasheet allows (Max. PV input power). Hybrid inverters send part of the panels' energy to the battery, so this is common practice for them. But the voltage limit must never be exceeded.

### Can panels be connected in parallel?

Yes, a parallel connection increases current, not voltage. It is used when the inverter allows several strings per input, but the current must not exceed the MPPT input's maximum.

### What if I need more panels than the inverter can take?

Choose a more powerful inverter, an inverter with more MPPT inputs, or add a second inverter. How to choose an inverter — in the article [How to choose an inverter for an apartment or house](/blog/yak-vybraty-invertor/).
