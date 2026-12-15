---
title: BESS: what an industrial energy storage system is
description: BESS is an industrial energy storage system: what it consists of, how it works during outages and power limits, how to size it for a business.
section: biznes
author: TODO
published: 2026-12-15
updated: 2026-12-15
related: grafik-obmezhennya-potuzhnosti; generator-chy-nakopychuvach-dlya-biznesu; okupnist-ses-dlya-biznesu
---

A BESS (Battery Energy Storage System) is an industrial energy storage system: batteries of hundreds of kilowatt-hours, an inverter, and a control and protection system in one module. It keeps a business running during outages and power limitation schedules by switching equipment to batteries within milliseconds, stores the energy of a solar plant and reduces peak consumption from the grid.

## In short

- A BESS consists of LiFePO₄ battery blocks, an inverter (PCS), an energy management system (EMS), cooling and fire suppression.
- During an outage the system switches the load within milliseconds — equipment does not stop.
- Under power limitation schedules a BESS covers part of the load above the permitted limit.
- With a solar plant, the system stores daytime generation for the evening and weekends.
- Capacity is sized for the critical load and outage duration, power — for peak loads.

## What a BESS consists of

- **Battery blocks.** Usually LiFePO₄: thousands of cycles, stability when heated. Capacity ranges from a hundred to thousands of kilowatt-hours.
- **Inverter, or PCS (Power Conversion System).** Converts the batteries' direct current to three-phase alternating current and back, and charges the batteries from the grid, a solar plant or a generator.
- **EMS (Energy Management System).** Software that decides when to take energy from the grid, when from the batteries and when to charge; it also provides remote monitoring.
- **BMS.** Monitors each cell: voltage, temperature, charge balance.
- **Cooling and fire suppression.** Air or liquid cooling keeps the cells at operating temperature; an automatic suppression system works at the level of blocks and the whole module.

## What a BESS does for a business

### Backup during outages

When the grid goes off, the inverter transfers the load to the batteries within milliseconds — faster than a machine tool or server would stop. A generator does not even manage to start in that time; that is why a BESS is often installed together with a generator: the batteries cover the first hours, the generator — long outages. A comparison is in [Generator or battery storage for a business and a hotel](/blog/generator-chy-nakopychuvach-dlya-biznesu/).

### Operation under power limitation schedules

Under power limitation schedules a business must take no more than a set limit from the grid. A BESS covers the rest of the load from the batteries, and production runs at full capacity. What these schedules are and how to prepare for them is covered in [Power limitation schedules: what they mean for business](/blog/grafik-obmezhennya-potuzhnosti/).

### Storing solar plant energy

A business solar plant generates during the day, while consumption often continues in the evening and at night. A BESS stores the daytime surplus instead of selling it at a low price, and with panels the batteries charge even when the grid is off. How this affects payback is covered in [Solar plant payback for a business](/blog/okupnist-ses-dlya-biznesu/).

### Peak shaving

Businesses with short peaks — starting compressors, refrigeration units, pumps — can take peak energy from the batteries instead of the grid. This lowers the risk of exceeding the permitted connection capacity. Which modes to configure is decided by the engineer based on the site's consumption profile.

## How to choose a BESS

1. **Critical load, kW** — what must run during an outage or power limitation: production lines, cold rooms, servers, pumps. It sets the inverter power.
2. **Duration, h** — how many hours in a row the system must carry that load. Capacity ≈ load × hours ÷ 0.9.
3. **Solar plant and generator** — whether they are on site and whether the BESS must work with them.
4. **Location** — indoors or outdoors; outdoors requires a cabinet rated IP54 or higher with climate control.

For example, a 50 kW critical load for 4 hours needs about 222 kWh of usable capacity. The [LITHIUMVALLEY](/bess/) industrial system is a 208 or 261 kWh module with a SOLIS 50–125 kW hybrid inverter, expandable to 1,044 kWh.

## Questions and answers

### How is a BESS different from a UPS?

A UPS carries the load for minutes until a generator starts or work is finished. A BESS has capacity for hours of operation, works with a solar plant and a generator, and its EMS manages energy even when the grid is on: it stores solar energy and reduces peaks.

### How long does an industrial BESS last?

LiFePO₄ batteries in industrial systems are rated for thousands of cycles: in LITHIUMVALLEY — at least 8,000 cycles, a 10-year manufacturer warranty and a design life of up to 15 years.

### Can a BESS be installed outdoors?

Yes, if the module is factory-built, rated IP54 or higher, with its own cooling and fire suppression. Such modules are placed on a pad next to a substation or solar plant without a separate building.

### How does a BESS work together with a generator?

The batteries take the load instantly and cover short outages without starting the generator. If an outage drags on, the generator is started: it powers the site and charges the batteries — so the generator runs fewer hours and in an optimal mode.
