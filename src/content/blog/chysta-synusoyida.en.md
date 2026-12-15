---
title: Pure sine wave: what it is and why an inverter needs it
description: A pure sine wave is voltage like the grid's. How it differs from a modified one, which appliances need it (boiler, fridge, laptop) and how to check a station.
section: nakopychuvachi
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: yak-vybraty-zaryadnu-stanciyu; yak-vybraty-invertor; na-skilky-vystachyt-zaryadnoyi-stanciyi
---

A pure sine wave is the shape of the output voltage of an inverter or power station that repeats the voltage in an ordinary socket: a smooth 220 V, 50 Hz wave. A boiler, fridge, pump, laptop and router run on it without restrictions. A modified sine wave is a stepped approximation of it: cheaper, but motors heat up and hum on it, and the boiler's electronics may not start.

## In short

- A pure sine wave (PSW) is voltage of the same shape as the grid's.
- A modified sine wave is "steps" instead of a wave; it only suits simple loads such as incandescent lamps and heaters.
- A boiler, fridge, pump, air conditioner and a laptop with a PFC power supply need a pure sine wave.
- The waveform is stated in the inverter or station datasheet: look for "pure sine wave".
- Most modern power stations have a pure sine wave; a modified one is found in cheap and older models.

## What the sine wave in a socket is

Grid voltage changes smoothly: 50 times a second it rises to a maximum, falls to zero, changes sign and returns. On a graph this is a wave — a sine wave. Motors, transformers and appliance power supplies are designed for exactly this shape.

A battery gives direct voltage, so the station's inverter "draws" an alternating one. How accurately it does this determines whether the output is a pure or a modified sine wave.

## How a modified sine wave differs

A modified sine wave consists of steps: the voltage jumps up, holds, then drops. The average value is the same 220 V, so simple appliances work. But the sharp transitions create extra harmonics — energy that does not turn the motor but heats it.

| | Pure sine wave | Modified sine wave |
|---|---|---|
| Voltage shape | like the grid | steps |
| Boiler, circulation pump | work | may not start or may hum |
| Fridge, air conditioner | work | compressor heats up, shorter life |
| Laptop, TV | work | power supply may hum or shut off |
| Incandescent lamps, heaters | work | work |
| Inverter price | higher | lower |

## Which appliances need a pure sine wave

Almost everything switched on during an outage needs a pure sine wave:

- **Gas boiler.** Its control board and circulation pump are sensitive to the waveform; boiler manufacturers usually require a pure sine wave source.
- **Fridge, pump, air conditioner.** Induction motors and compressors heat up and wear faster on a modified sine wave.
- **Laptop, monitor, TV.** Power supplies with active PFC may hum, heat up or shut off.
- **Router, LED lamps.** Mostly work on a modified sine wave too, but on a pure one without flicker or interference.

Only simple resistive loads run reliably on a modified sine wave: incandescent lamps, heaters, soldering irons.

## How to check a station or inverter

The waveform is in the datasheet or on the model page: "pure sine wave" or "PSW". If it says "modified sine wave", "quasi-sine" or nothing at all, assume the wave is modified.

The [SVIT 600](/svit-600/) portable station outputs a pure sine wave, so it suits a boiler, a fridge and a laptop within its 600 W. How to choose a station for your appliances is covered in [How to choose a power station for an apartment](/blog/yak-vybraty-zaryadnu-stanciyu/).

## Questions and answers

### Can a gas boiler be connected to a modified sine wave inverter?

It is not advisable. The boiler's control board and circulation pump are designed for a pure sine wave: on a modified one the boiler may not start, may show an error, or the pump will hum and overheat. For a boiler, choose a station or inverter with a pure sine wave.

### Will a fridge run on a modified sine wave?

It will usually start, but the compressor heats up more and lasts less, and inverter fridges may not start at all. A fridge powered from a station every day needs a pure sine wave.

### How do I find out which sine wave a power station has?

Check the specifications in the datasheet or on the model page: "pure sine wave" means the same shape as the grid. If the waveform is not stated, it is most likely modified.
