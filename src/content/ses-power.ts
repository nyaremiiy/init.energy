import type { HeroImage } from "@/components/sections/hero/hero-picture";
import type { Localized } from "@/i18n/config";

/**
 * «Solar plant by power» pages (/cec/5-kvt/ …): one template, one record per
 * power (owner, 2026-11-27). A new power = a record here + a hero photo; the
 * menu «Потужності», sitemap, `localizedPaths`, llms.txt and «Інші потужності»
 * read this list. Every number on the page is computed (lib/calc/ses-power.ts,
 * content/insolation.ts, tariffs.ts, backup.ts) — none is written here.
 *
 * Owner's rules for these pages: no prices («рахуємо під об'єкт»), no cases
 * yet, equipment of any brand to the client's budget, batteries described
 * neutrally (SVIT only next to Deye, Victron, Huawei).
 */

export type SesPowerSegment = "home" | "business";

export type SesPowerHero = { image: HeroImage; alt: Localized };

/**
 * One hero for every plant up to 50 kW (owner's decision 2026-11-27): a house
 * with panels on the roof (owner's file, 4608 × 3456). Cut like the /cec/ hero:
 * 3:2 for screens, the middle around the chimney for phones. New file names
 * (not 01-*) so cached copies of the previous photo are not reused (/images/* is cached for 7 days).
 */
export const smallPlantHero: SesPowerHero = {
  image: {
    desktop: "/images/cec/power/up-to-50/house-2560.avif",
    fallback: "/images/cec/power/up-to-50/house-1920.webp",
    wide: "/images/cec/power/up-to-50/house-1920.avif",
    laptop: "/images/cec/power/up-to-50/house-1440.avif",
    tablet: "/images/cec/power/up-to-50/house-1280.avif",
    mobile: "/images/cec/power/up-to-50/house-750.avif",
    mobilePortrait: "/images/cec/power/up-to-50/house-portrait.avif",
    // The roof with the panels is in the upper part: crop from the top (owner, 2026-11-27).
    position: "top",
    type: "image/avif",
  },
  alt: {
    uk: "Сонячні панелі на даху приватного будинку",
    en: "Solar panels on the roof of a private house",
  },
};

/** The largest plant that uses `smallPlantHero`, kW. */
const SMALL_PLANT_MAX_KW = 50;

/** A question of the page's own FAQ (placeholders as in `pitch`). */
export type SesPowerFaq = { question: Localized; answer: Localized };

export type SesPowerPage = {
  kw: number;
  /** /cec/{slug}/ and /en/cec/{slug}/; never one of the region slugs. */
  slug: string;
  segment: SesPowerSegment;
  /** Own hero photo; without it a plant up to 50 kW gets `smallPlantHero` (owner, 2026-11-27). */
  hero?: SesPowerHero;
  /** The consumption slider of the calculator, kWh a month. */
  consumption: { min: number; max: number; step: number; default: number };
  /**
   * The page's own copy (owner, 2026-11-30): pages built on one template must
   * not read as copies of each other, so each has its own sentence in the hero,
   * «Кому підходить» (three points) and three questions on top of the shared
   * eight. Placeholders (`{month}`, `{julyDay}`, `{prevKw}` …) are filled from
   * `powerValues` — no numbers are written here.
   */
  pitch: Localized;
  audience: { uk: string[]; en: string[] };
  faq: SesPowerFaq[];
  /**
   * Battery, «≈ N кВт·год» (owner, 2026-11-30): up to 10 kW it is optional —
   * `defaultBatteryKwh` is the preselected choice (0 none, 5, 16 or 32); above
   * 10 kW it is part of the kit — `includedBatteryKwh` (≈ 16 kWh for every 10 kW,
   * `includedBatteryKwhFor`; TODO(content): confirm the rule with the engineers).
   */
  defaultBatteryKwh?: 0 | 5 | 16 | 32;
  includedBatteryKwh?: number;
  /** Region preselected in the calculator (id in content/insolation.ts). */
  defaultRegionId: string;
  /** Revision date of the copy and numbers (sitemap, WebPage `dateModified`, «Оновлено»). */
  updatedAt: string;
};

/**
 * Home pages up to 20 kW, business from 30 kW (owner, 2026-11-30). The default
 * consumption of the calculator is the lower bound of «підходить» (`fits.low`
 * in lib/ses-power-facts.ts) — a test checks that they match.
 */
export const sesPowerPages: SesPowerPage[] = [
  {
    kw: 5,
    slug: "5-kvt",
    defaultBatteryKwh: 5,
    segment: "home",
    consumption: { min: 150, max: 1000, step: 10, default: 450 },
    pitch: {
      uk: "Стартова станція для будинку, який споживає ≈ {low}–{high} кВт·год на місяць.",
      en: "A starter plant for a house that uses ≈ {low}–{high} kWh a month.",
    },
    audience: {
      uk: [
        "Будинок на ≈ {low}–{high} кВт·год на місяць",
        "Невеликий дах: панелі займають ≈ {area} м²",
        "Ті, хто хоче почати з невеликої станції й додати батарею пізніше",
      ],
      en: [
        "A house using ≈ {low}–{high} kWh a month",
        "A small roof: the panels take ≈ {area} m²",
        "Those who want to start with a small plant and add a battery later",
      ],
    },
    faq: [
      {
        question: { uk: "Коли варто взяти більше, ніж {kw} кВт?", en: "When should I go for more than {kw} kW?" },
        answer: {
          uk: "Коли рахунок більший за ≈ {high} кВт·год на місяць: тоді подивіться {nextKw} кВт — вона дає ≈ {nextMonth} кВт·год на місяць. Калькулятор вище підкаже потужність для вашої області.",
          en: "When your bill is above ≈ {high} kWh a month: then look at {nextKw} kW, which gives ≈ {nextMonth} kWh a month. The calculator above suggests the size for your region.",
        },
      },
      {
        question: { uk: "Скільки СЕС {kw} кВт дає у грудні?", en: "How much does a {kw} kW plant give in December?" },
        answer: {
          uk: "≈ {december} кВт·год за місяць, тобто ≈ {decDay} кВт·год на день у середньому по Україні. Взимку частину енергії будинок бере з мережі, а влітку станція дає надлишок.",
          en: "≈ {december} kWh a month, or ≈ {decDay} kWh a day on the national average. In winter the house takes part of its energy from the grid, and in summer the plant gives a surplus.",
        },
      },
      {
        question: { uk: "Чи можна додати батарею до СЕС {kw} кВт пізніше?", en: "Can I add a battery to a {kw} kW plant later?" },
        answer: {
          uk: "Так, якщо станція гібридна: гібридний інвертор уже готовий до батареї. З батареєю ≈ {small} кВт·год будинок на {load} Вт протримається ≈ {smallHours} год.",
          en: "Yes, if the plant is hybrid: a hybrid inverter is ready for a battery. With a ≈ {small} kWh battery a {load} W house runs for ≈ {smallHours} h.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 6,
    slug: "6-kvt",
    defaultBatteryKwh: 5,
    segment: "home",
    consumption: { min: 200, max: 1200, step: 10, default: 550 },
    pitch: {
      uk: "Наступний крок після {prevKw} кВт — коли за місяць набігає ≈ {month} кВт·год.",
      en: "The next step after {prevKw} kW — when your bill reaches ≈ {month} kWh a month.",
    },
    audience: {
      uk: [
        "Будинок, якому {prevKw} кВт уже мало (≈ {low}–{high} кВт·год на місяць)",
        "Сім'я, що влітку вмикає кондиціонер",
        "Ті, хто хоче додати батарею й не залежати від графіків",
      ],
      en: [
        "A house that has outgrown {prevKw} kW (≈ {low}–{high} kWh a month)",
        "A family that runs an air conditioner in summer",
        "Those who want to add a battery and stop depending on outage schedules",
      ],
    },
    faq: [
      {
        question: { uk: "{prevKw} чи {kw} кВт: що обрати?", en: "{prevKw} or {kw} kW: which to choose?" },
        answer: {
          uk: "Дивіться на рахунок: {prevKw} кВт дає ≈ {prevMonth} кВт·год на місяць, {kw} кВт — ≈ {month}. Якщо ваше споживання ближче до {month} — беріть {kw} кВт; точно порахує калькулятор вище.",
          en: "Look at your bill: {prevKw} kW gives ≈ {prevMonth} kWh a month, {kw} kW — ≈ {month}. If your consumption is closer to {month}, take {kw} kW; the calculator above works it out exactly.",
        },
      },
      {
        question: { uk: "Чи можна почати з {kw} кВт і розширити станцію пізніше?", en: "Can I start with {kw} kW and expand the plant later?" },
        answer: {
          uk: "Так, якщо інвертор і дах мають запас. Скажіть про це на огляді — інженер підбере інвертор із запасом і залишить місце під панелі.",
          en: "Yes, if the inverter and the roof have room to spare. Mention it at the site survey — the engineer will pick an inverter with headroom and leave space for more panels.",
        },
      },
      {
        question: { uk: "Скільки дає СЕС {kw} кВт за день?", en: "How much does a {kw} kW plant give a day?" },
        answer: {
          uk: "У липні — ≈ {julyDay} кВт·год на день у середньому по Україні, у грудні — ≈ {decDay}.",
          en: "In July — ≈ {julyDay} kWh a day on the national average, in December — ≈ {decDay}.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 7,
    slug: "7-kvt",
    defaultBatteryKwh: 5,
    segment: "home",
    consumption: { min: 250, max: 1400, step: 10, default: 650 },
    pitch: {
      uk: "Середина між 5 і 10 кВт: ≈ {month} кВт·год на місяць без зайвих панелей.",
      en: "Halfway between 5 and 10 kW: ≈ {month} kWh a month without extra panels.",
    },
    audience: {
      uk: [
        "Будинок на ≈ {low}–{high} кВт·год на місяць",
        "Дім з бойлером і кондиціонером",
        "Дах, на який не вміщається 10 кВт",
      ],
      en: [
        "A house using ≈ {low}–{high} kWh a month",
        "A home with a water heater and an air conditioner",
        "A roof that cannot fit 10 kW",
      ],
    },
    faq: [
      {
        question: { uk: "{prevKw}, {kw} чи {nextKw} кВт — у чому різниця?", en: "{prevKw}, {kw} or {nextKw} kW — what is the difference?" },
        answer: {
          uk: "Між сусідніми потужностями — ≈ {panelDiff} панелі й ≈ {monthDiff} кВт·год на місяць: {prevKw} кВт дає ≈ {prevMonth}, {kw} кВт — ≈ {month}, {nextKw} кВт — ≈ {nextMonth} кВт·год на місяць.",
          en: "Between neighbouring sizes it is ≈ {panelDiff} panels and ≈ {monthDiff} kWh a month: {prevKw} kW gives ≈ {prevMonth}, {kw} kW — ≈ {month}, {nextKw} kW — ≈ {nextMonth} kWh a month.",
        },
      },
      {
        question: { uk: "Чи потягне СЕС {kw} кВт кондиціонер удень?", en: "Will a {kw} kW plant run an air conditioner in the daytime?" },
        answer: {
          uk: "Так: кондиціонер на {ac} Вт за {acHours} годин роботи бере ≈ {acDay} кВт·год, а станція в липні дає ≈ {julyDay} кВт·год на день.",
          en: "Yes: a {ac} W air conditioner running for {acHours} hours uses ≈ {acDay} kWh, and the plant gives ≈ {julyDay} kWh a day in July.",
        },
      },
      {
        question: { uk: "Чи вистачить {kw} кВт узимку?", en: "Is {kw} kW enough in winter?" },
        answer: {
          uk: "Повністю — ні: у грудні станція дає ≈ {december} кВт·год за місяць, приблизно в {ratio} разів менше, ніж у червні. Взимку частину енергії беремо з мережі, а літній надлишок можна продати.",
          en: "Not entirely: in December the plant gives ≈ {december} kWh a month, about {ratio} times less than in June. In winter part of the energy comes from the grid, and the summer surplus can be sold.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 8,
    slug: "8-kvt",
    defaultBatteryKwh: 16,
    segment: "home",
    consumption: { min: 300, max: 1600, step: 10, default: 750 },
    pitch: {
      uk: "Для будинку, де світло — це ще й плита, бойлер чи тепловий насос.",
      en: "For a house where electricity also means a cooker, a water heater or a heat pump.",
    },
    audience: {
      uk: [
        "Будинок на ≈ {low}–{high} кВт·год на місяць",
        "Дім з електроплитою або бойлером",
        "Ті, хто хоче продавати надлишок улітку",
      ],
      en: [
        "A house using ≈ {low}–{high} kWh a month",
        "A home with an electric cooker or a water heater",
        "Those who want to sell the surplus in summer",
      ],
    },
    faq: [
      {
        question: { uk: "{kw} кВт — це не забагато для будинку?", en: "Isn't {kw} kW too much for a house?" },
        answer: {
          uk: "≈ {year} кВт·год на рік — це ≈ {month} на місяць. Якщо споживаєте менше, улітку буде надлишок, який можна продати за «зеленим тарифом»; калькулятор покаже, скільки саме.",
          en: "≈ {year} kWh a year is ≈ {month} a month. If you use less, there will be a surplus in summer that you can sell under the feed-in («green») tariff; the calculator shows how much.",
        },
      },
      {
        question: { uk: "Чи можна з {kw} кВт і батареєю пережити відключення?", en: "Can {kw} kW with a battery get me through outages?" },
        answer: {
          uk: "Так, якщо станція гібридна: удень будинок живиться від сонця й заряджає батарею, увечері — від батареї. Будинок на {load} Вт протримається ≈ {smallHours} год з батареєю ≈ {small} кВт·год і ≈ {bigHours} год з ≈ {big} кВт·год.",
          en: "Yes, if the plant is hybrid: in the daytime the house runs on the sun and charges the battery, in the evening — on the battery. A {load} W house runs for ≈ {smallHours} h on a ≈ {small} kWh battery and ≈ {bigHours} h on ≈ {big} kWh.",
        },
      },
      {
        question: { uk: "Скільки дає {kw} кВт у різних областях?", en: "How much does {kw} kW give in different regions?" },
        answer: {
          uk: "Від ≈ {min} кВт·год на рік ({minRegion}) до ≈ {max} ({maxRegion}).",
          en: "From ≈ {min} kWh a year ({minRegion}) to ≈ {max} ({maxRegion}).",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 9,
    slug: "9-kvt",
    defaultBatteryKwh: 16,
    segment: "home",
    consumption: { min: 300, max: 1800, step: 10, default: 850 },
    pitch: {
      uk: "{panels} {panelsWord} по {panelMin}–{panelMax} Вт — {kwMin}–{kwMax} кВт для будинку, якому {prevKw} кВт уже мало.",
      en: "{panels} {panelsWord} of {panelMin}–{panelMax} W — {kwMin}–{kwMax} kW for a house that has outgrown {prevKw} kW.",
    },
    audience: {
      uk: [
        "Будинок на ≈ {low}–{high} кВт·год на місяць",
        "Дах, де вміщається {panels} {panelsWord} (≈ {area} м²)",
        "Сім'я, що росте: запас на нові прилади",
      ],
      en: [
        "A house using ≈ {low}–{high} kWh a month",
        "A roof that fits {panels} {panelsWord} (≈ {area} m²)",
        "A growing family: room for new appliances",
      ],
    },
    faq: [
      {
        question: { uk: "Чому {kw} кВт — це {panels} {panelsWord}?", en: "Why is {kw} kW {panels} {panelsWord}?" },
        answer: {
          uk: "{panels} {panelsWord} по {panelMin}–{panelMax} Вт дають {kwMin}–{kwMax} кВт — це і є станція {kw} кВт. Точну кількість інженер підбирає під конкретні панелі й дах.",
          en: "{panels} {panelsWord} of {panelMin}–{panelMax} W give {kwMin}–{kwMax} kW — that is a {kw} kW plant. The engineer settles the exact number for the specific panels and roof.",
        },
      },
      {
        question: { uk: "{kw} чи {nextKw} кВт?", en: "{kw} or {nextKw} kW?" },
        answer: {
          uk: "Різниця — {panelDiff} панелі й ≈ {monthDiff} кВт·год на місяць: {kw} кВт — ≈ {month}, {nextKw} кВт — ≈ {nextMonth}. Беріть ту, що ближча до вашого рахунку.",
          en: "The difference is {panelDiff} panels and ≈ {monthDiff} kWh a month: {kw} kW — ≈ {month}, {nextKw} kW — ≈ {nextMonth}. Take the one closer to your bill.",
        },
      },
      {
        question: { uk: "Що потрібно, щоб продавати надлишок?", en: "What do I need to sell the surplus?" },
        answer: {
          uk: "Двонапрямний лічильник і оформлення «зеленого тарифу» — з документами допомагаємо.",
          en: "A bidirectional meter and a feed-in («green») tariff contract — we help with the paperwork.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 10,
    slug: "10-kvt",
    defaultBatteryKwh: 16,
    segment: "home",
    consumption: { min: 400, max: 2000, step: 10, default: 950 },
    pitch: {
      uk: "Для великого будинку: ≈ {month} кВт·год на місяць і запас на відключення.",
      en: "For a large house: ≈ {month} kWh a month and headroom for outages.",
    },
    audience: {
      uk: [
        "Будинок на ≈ {low}–{high} кВт·год на місяць",
        "Дім з тепловим насосом або електроопаленням (з урахуванням зими)",
        "Великий будинок, який хоче працювати під час відключень",
      ],
      en: [
        "A house using ≈ {low}–{high} kWh a month",
        "A home with a heat pump or electric heating (allowing for winter)",
        "A large house that wants to keep running during outages",
      ],
    },
    faq: [
      {
        question: { uk: "Скільки економить СЕС {kw} кВт на рік?", en: "How much does a {kw} kW plant save a year?" },
        answer: {
          uk: "До ≈ {savings} ₴ за тарифу {tariff} ₴, якщо всю енергію споживаєте самі. Надлишок можна продати за «зеленим тарифом».",
          en: "Up to ≈ {savings} UAH at the {tariff} UAH tariff, if you use all the energy yourself. The surplus can be sold under the feed-in («green») tariff.",
        },
      },
      {
        question: { uk: "Чи вистачить {kw} кВт будинку з тепловим насосом?", en: "Is {kw} kW enough for a house with a heat pump?" },
        answer: {
          uk: "Залежить від рахунку: у середньому станція дає ≈ {month} кВт·год на місяць, але в грудні — лише ≈ {december}, а насос найбільше працює саме взимку. Порахуйте своє споживання в калькуляторі.",
          en: "It depends on your bill: on average the plant gives ≈ {month} kWh a month, but only ≈ {december} in December, and a heat pump works hardest in winter. Work out your consumption in the calculator.",
        },
      },
      {
        question: { uk: "Скільки дає {kw} кВт на півдні й на заході?", en: "How much does {kw} kW give in the south and in the west?" },
        answer: {
          uk: "Від ≈ {min} кВт·год на рік ({minRegion}) до ≈ {max} ({maxRegion}) — різниця {spread} %.",
          en: "From ≈ {min} kWh a year ({minRegion}) to ≈ {max} ({maxRegion}) — a {spread} % difference.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 20,
    slug: "20-kvt",
    includedBatteryKwh: 32,
    segment: "home",
    consumption: { min: 800, max: 4000, step: 50, default: 1950 },
    pitch: {
      uk: "Для великого будинку з кількома джерелами споживання або невеликого бізнесу.",
      en: "For a large house with several big loads, or a small business.",
    },
    audience: {
      uk: [
        "Великий будинок або котедж на ≈ {low}–{high} кВт·год на місяць",
        "Невеликий бізнес: магазин, майстерня, міні-готель",
        "Господарство з насосами й обладнанням",
      ],
      en: [
        "A large house or cottage using ≈ {low}–{high} kWh a month",
        "A small business: a shop, a workshop, a mini-hotel",
        "A homestead with pumps and equipment",
      ],
    },
    faq: [
      {
        question: { uk: "Скільки місця потрібно під {kw} кВт?", en: "How much space does {kw} kW need?" },
        answer: {
          uk: "≈ {panels} {panelsWord} — це ≈ {area} м² самих панелей; з відступами більше. Розкладку на дах інженер робить після огляду.",
          en: "≈ {panels} {panelsWord} are ≈ {area} m² of panels alone; more with spacing. The engineer lays them out on the roof after the site survey.",
        },
      },
      {
        question: { uk: "Скільки дає {kw} кВт за день улітку?", en: "How much does {kw} kW give a day in summer?" },
        answer: {
          uk: "У липні — ≈ {julyDay} кВт·год на день, у грудні — ≈ {decDay}.",
          en: "In July — ≈ {julyDay} kWh a day, in December — ≈ {decDay}.",
        },
      },
      {
        question: { uk: "Як {kw} кВт допоможе під час відключень?", en: "How does {kw} kW help during outages?" },
        answer: {
          uk: "Гібридна станція з батареєю живить об'єкт удень від сонця, а вночі — від батареї. Від 10 кВт батарея входить у комплект: з ≈ {outageBattery} кВт·год будинок на {load} Вт протримається ≈ {outageHours} год; ємність підбираємо під ваш графік.",
          en: "A hybrid plant with a battery powers the site from the sun in the daytime and from the battery at night. From 10 kW a battery is part of the kit: with ≈ {outageBattery} kWh a {load} W house runs for ≈ {outageHours} h; we size the capacity to your schedule.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 30,
    slug: "30-kvt",
    includedBatteryKwh: 48,
    segment: "business",
    consumption: { min: 1000, max: 6000, step: 50, default: 2900 },
    pitch: {
      uk: "Для бізнесу, що споживає ≈ {month} кВт·год на місяць: магазин, кафе, склад, СТО.",
      en: "For a business using ≈ {month} kWh a month: a shop, a café, a warehouse, a car service.",
    },
    audience: {
      uk: [
        "Об'єкт на ≈ {low}–{high} кВт·год на місяць",
        "Бізнес, що працює вдень, коли є сонце",
        "Об'єкт, якому потрібен резерв під графіки обмежень",
      ],
      en: [
        "A site using ≈ {low}–{high} kWh a month",
        "A business that works in the daytime, while the sun is up",
        "A site that needs backup for power limitation schedules",
      ],
    },
    faq: [
      {
        question: { uk: "Від чого залежить окупність СЕС {kw} кВт для бізнесу?", en: "What does the payback of a {kw} kW plant for business depend on?" },
        answer: {
          uk: "Від вашого тарифу й того, скільки енергії ви споживаєте одразу, вдень. Введіть свій тариф і вартість з пропозиції в калькулятор — він покаже окупність.",
          en: "On your tariff and how much of the energy you use straight away, in the daytime. Enter your tariff and the cost from the quote in the calculator — it shows the payback.",
        },
      },
      {
        question: {
          uk: "Чи допоможе СЕС {kw} кВт під час графіків обмеження потужності (ГОП)?",
          en: "Will a {kw} kW plant help during power limitation schedules?",
        },
        answer: {
          uk: "Гібридна з батареєю — так: частина навантаження йде від сонця й батареї, тож обмеження відчуваються менше.",
          en: "A hybrid one with a battery — yes: part of the load runs on the sun and the battery, so the limits are felt less.",
        },
      },
      {
        question: { uk: "Скільки дає {kw} кВт у вашій області?", en: "How much does {kw} kW give in your region?" },
        answer: {
          uk: "Від ≈ {min} кВт·год на рік ({minRegion}) до ≈ {max} ({maxRegion}).",
          en: "From ≈ {min} kWh a year ({minRegion}) to ≈ {max} ({maxRegion}).",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
  {
    kw: 40,
    slug: "40-kvt",
    includedBatteryKwh: 64,
    segment: "business",
    consumption: { min: 1500, max: 8000, step: 50, default: 3900 },
    pitch: {
      uk: "Для складу, цеху чи агрооб'єкта: ≈ {year} кВт·год на рік.",
      en: "For a warehouse, a workshop or a farm: ≈ {year} kWh a year.",
    },
    audience: {
      uk: [
        "Об'єкт на ≈ {low}–{high} кВт·год на місяць",
        "Великий дах складу, цеху, ферми",
        "Бізнес із денним навантаженням: холод, вентиляція, обладнання",
      ],
      en: [
        "A site using ≈ {low}–{high} kWh a month",
        "A large roof of a warehouse, a workshop, a farm",
        "A business with a daytime load: refrigeration, ventilation, equipment",
      ],
    },
    faq: [
      {
        question: {
          uk: "Що врахувати перед монтажем {kw} кВт на даху складу чи цеху?",
          en: "What should be checked before installing {kw} kW on a warehouse or workshop roof?",
        },
        answer: {
          uk: "Несучу здатність покрівлі, тінь від сусідніх будівель, ввід і дозволену потужність — усе це інженер перевіряє на огляді.",
          en: "The load-bearing capacity of the roof, shade from nearby buildings, the grid connection and the permitted capacity — the engineer checks all of it at the site survey.",
        },
      },
      {
        question: { uk: "Як порахувати економію {kw} кВт для бізнесу?", en: "How do I work out the savings of {kw} kW for a business?" },
        answer: {
          uk: "Енергія, яку об'єкт споживає одразу, × ваш тариф. Введіть тариф у калькулятор — він порахує економію, а з вартістю пропозиції — і окупність.",
          en: "The energy the site uses straight away × your tariff. Enter the tariff in the calculator — it works out the savings, and with the cost from the quote, the payback too.",
        },
      },
      {
        question: { uk: "Скільки місця потрібно під {kw} кВт?", en: "How much space does {kw} kW need?" },
        answer: {
          uk: "≈ {panels} {panelsWord} — ≈ {area} м² самих панелей.",
          en: "≈ {panels} {panelsWord} — ≈ {area} m² of panels alone.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-11-30",
  },
];

/**
 * What must work during an outage, by default (one logic for every power page,
 * owner 2026-11-30): a quick set of content/backup.ts or a custom choice of
 * appliances plus «other equipment», kW. `custom` is what «Свій набір» starts from.
 */
export type OutageChoice = { set?: "basic" | "fridge" | "house"; appliances: string[]; otherKw: number };

export const outageDefaults: Record<SesPowerSegment, { initial: OutageChoice; custom: OutageChoice }> = {
  home: { initial: { set: "house", appliances: [], otherKw: 0 }, custom: { appliances: [], otherKw: 0 } },
  // Business: router, lights and a fridge plus 3 kW of other equipment (pumps, refrigeration, tills, a server).
  business: {
    initial: { appliances: ["router", "lights", "fridge"], otherKw: 3 },
    custom: { appliances: ["router", "lights", "fridge"], otherKw: 3 },
  },
};

/** Power pages offered on the solar region pages («СЕС за потужністю»): close to typical household bills. */
export const regionPagePowerKws = [5, 10, 20] as const;

/**
 * Hero of a power page: its own photo, or the shared one up to 50 kW.
 * Larger plants need their own photo (TODO(content) when the first one is added).
 */
export function sesPowerHero(page: Pick<SesPowerPage, "kw" | "hero">): SesPowerHero {
  if (page.hero) return page.hero;
  if (page.kw <= SMALL_PLANT_MAX_KW) return smallPlantHero;
  throw new Error(`The ${page.kw} kW page needs its own hero photo (content/ses-power.ts).`);
}

export function sesPowerPath(page: Pick<SesPowerPage, "slug">): string {
  return `/cec/${page.slug}/`;
}

export const sesPowerPaths: string[] = sesPowerPages.map(sesPowerPath);

export function sesPowerBySlug(slug: string): SesPowerPage | undefined {
  return sesPowerPages.find((page) => page.slug === slug);
}

export function sesPowerByKw(kw: number): SesPowerPage | undefined {
  return sesPowerPages.find((page) => page.kw === kw);
}

/** Batteries the outage figures are worked out for: ≈ 5 and ≈ 16 kWh (5.12 / 16.07 kWh units), named neutrally. */
export const referenceBatteries = ["svitPlus5000", "svitPlus16000"] as const;
