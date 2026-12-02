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

/**
 * Menu group of a power page (owner, 2026-12-02), worked out from the data:
 * «Для дому» — the home pages, «Для бізнесу» — business up to 200 kW,
 * «Промислові» — from 300 kW. Texts and the lead form follow `segment`.
 */
export type SesPowerTier = "home" | "business" | "industrial";

/** From this power a business page is in «Промислові» (menu, title «Промислова СЕС …»). */
export const INDUSTRIAL_FROM_KW = 300;

export function sesPowerTier(page: Pick<SesPowerPage, "kw" | "segment">): SesPowerTier {
  if (page.segment === "home") return "home";
  return page.kw >= INDUSTRIAL_FROM_KW ? "industrial" : "business";
}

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
const SMALL_PLANT_MAX_KW = 40;

/**
 * Temporary hero of every plant from 50 kW (owner, 2026-12-02) until the owner
 * sends photos per power: the factory roof of the «Бізнес» card on /cec/
 * (public/images/cec/factory.avif, 1280 × 725 — not upscaled, so 1280 px serves
 * every wide screen); phones get the middle of the frame at full height.
 * A page's own photo goes into its `hero` field (see docs/ai/CONTEXT.md).
 */
export const largePlantHero: SesPowerHero = {
  image: {
    desktop: "/images/cec/power/large/plant-1280.avif",
    fallback: "/images/cec/power/large/plant-1280.webp",
    mobile: "/images/cec/power/large/plant-mobile.avif",
    mobilePortrait: "/images/cec/power/large/plant-portrait.avif",
    type: "image/avif",
  },
  alt: {
    uk: "Промисловий об'єкт для сонячної електростанції",
    en: "An industrial site for a solar power plant",
  },
};

/** A question of the page's own FAQ (placeholders as in `pitch`). */
export type SesPowerFaq = { question: Localized; answer: Localized };

export type SesPowerPage = {
  kw: number;
  /** /cec/{slug}/ and /en/cec/{slug}/; never one of the region slugs. */
  slug: string;
  segment: SesPowerSegment;
  /** Own hero photo; without it a plant up to 40 kW gets `smallPlantHero`, from 50 kW `largePlantHero`. */
  hero?: SesPowerHero;
  /**
   * The consumption slider of the calculator, kWh a month. From 50 kW it is left
   * out and worked out by `consumptionRangeFor` (lib/calc/ses-power.ts).
   */
  consumption?: { min: number; max: number; step: number; default: number };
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
   * From 150 kW neither is set: an industrial BESS, sized by `bessBlocksFor`.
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
  {
    kw: 50,
    slug: "50-kvt",
    includedBatteryKwh: 80,
    segment: "business",
    pitch: {
      uk: "Для магазину, СТО, невеликого готелю чи кафе: ≈ {month} кВт·год на місяць.",
      en: "For a shop, a car service, a small hotel or a café: ≈ {month} kWh a month.",
    },
    audience: {
      uk: ["Об'єкт на ≈ {low}–{high} кВт·год на місяць", "Магазин, СТО, міні-готель, кафе", "Бізнес, якому потрібен резерв під ГОП"],
      en: ["A site using ≈ {low}–{high} kWh a month", "A shop, a car service, a mini-hotel, a café", "A business that needs backup for power limitation schedules"],
    },
    faq: [
      {
        question: { uk: "Скільки місця на даху потрібно під {power}?", en: "How much roof space does {power} need?" },
        answer: {
          uk: "≈ {panels} {panelsWord} — ≈ {area} м² самих панелей; з проходами більше. Розкладку інженер робить після огляду.",
          en: "≈ {panels} {panelsWord} — ≈ {area} m² of panels alone; more with walkways. The engineer lays them out after the site survey.",
        },
      },
      {
        question: { uk: "Чи потрібні технічні умови від обленерго для {power}?", en: "Are grid connection conditions from the DSO needed for {power}?" },
        answer: {
          uk: "Так, для підключення станції такої потужності до мережі потрібні технічні умови; допомагаємо їх отримати й підготувати документи.",
          en: "Yes: connecting a plant of this size to the grid needs technical conditions from the distribution operator; we help to get them and prepare the documents.",
        },
      },
      {
        question: { uk: "Скільки годин протримає батарея ≈ {outageBattery} кВт·год?", en: "How many hours does a ≈ {outageBattery} kWh battery last?" },
        answer: {
          uk: "Критичне навантаження {outageLoad} кВт — ≈ {outageHours} год (корисно 90 % ємності). Порахуйте своє навантаження в секції «Відключення».",
          en: "A {outageLoad} kW critical load — ≈ {outageHours} h (90 % of the capacity is usable). Work out your own load in the «Outages» section.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 100,
    slug: "100-kvt",
    includedBatteryKwh: 160,
    segment: "business",
    pitch: {
      uk: "Для готелю, ТЦ, ферми чи виробництва: ≈ {yearText} на рік.",
      en: "For a hotel, a shopping centre, a farm or a production site: ≈ {yearText} a year.",
    },
    audience: {
      uk: ["Об'єкт на ≈ {low}–{high} кВт·год на місяць", "Готель, торговий центр, ферма, невеликий цех", "Об'єкт з великим денним споживанням: холод, вентиляція"],
      en: ["A site using ≈ {low}–{high} kWh a month", "A hotel, a shopping centre, a farm, a small workshop", "A site with a large daytime load: refrigeration, ventilation"],
    },
    faq: [
      {
        question: { uk: "Чи окупиться СЕС {power}, якщо бізнес працює лише вдень?", en: "Does a {power} plant pay back if the business works only in the daytime?" },
        answer: {
          uk: "Саме денне споживання робить окупність найкращою: енергія сонця одразу йде на ваше навантаження. Введіть тариф і вартість з пропозиції в калькулятор.",
          en: "Daytime consumption is exactly what gives the best payback: the solar energy goes straight to your load. Enter your tariff and the cost from the quote in the calculator.",
        },
      },
      {
        question: { uk: "На якому даху можна поставити {power}?", en: "What kind of roof can take {power}?" },
        answer: {
          uk: "Плаский чи скатний дах складу, цеху, ТЦ площею від ≈ {area} м² під панелі; інженер перевіряє несучу здатність і тінь.",
          en: "A flat or pitched roof of a warehouse, a workshop or a shopping centre with ≈ {area} m² free for panels; the engineer checks the load-bearing capacity and shade.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у липні за день?", en: "How much does {power} give a day in July?" },
        answer: {
          uk: "≈ {julyDay} кВт·год у середній день липня, ≈ {decDay} — у грудні.",
          en: "≈ {julyDay} kWh on an average July day, ≈ {decDay} in December.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 150,
    slug: "150-kvt",
    segment: "business",
    pitch: {
      uk: "Для холодильного складу чи переробки, де холод працює цілодобово.",
      en: "For a cold store or a processing site where refrigeration runs around the clock.",
    },
    audience: {
      uk: ["Об'єкт на ≈ {low}–{high} кВт·год на місяць", "Холодильний склад, овочесховище, переробка", "Бізнес, якому критичні графіки обмежень"],
      en: ["A site using ≈ {low}–{high} kWh a month", "A cold store, a vegetable store, a processing site", "A business for which limitation schedules are critical"],
    },
    faq: [
      {
        question: { uk: "Яка система накопичення потрібна для {power}?", en: "What energy storage does {power} need?" },
        answer: {
          uk: "Промислова система накопичення (BESS) — ≈ {outageBattery} кВт·год за замовчуванням; ємність підбираємо під критичне навантаження й графік.",
          en: "An industrial battery energy storage system (BESS) — ≈ {outageBattery} kWh by default; we size the capacity to the critical load and the schedule.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у різних областях?", en: "How much does {power} give in different regions?" },
        answer: {
          uk: "Від ≈ {minText} ({minRegion}) до ≈ {maxText} на рік ({maxRegion}).",
          en: "From ≈ {minText} ({minRegion}) to ≈ {maxText} a year ({maxRegion}).",
        },
      },
      {
        question: { uk: "Як зменшити рахунок, якщо холод працює й уночі?", en: "How can I cut the bill if refrigeration also runs at night?" },
        answer: {
          uk: "Удень навантаження бере сонце, а батарея переносить частину денної енергії на ніч; калькулятор покаже частку покриття.",
          en: "In the daytime the sun takes the load, and the storage shifts part of the daytime energy to the night; the calculator shows the share it covers.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 200,
    slug: "200-kvt",
    segment: "business",
    pitch: {
      uk: "Для цеху, агропідприємства чи логістичного центру середнього розміру.",
      en: "For a mid-sized workshop, agricultural business or logistics centre.",
    },
    audience: {
      uk: ["Об'єкт на ≈ {low}–{high} кВт·год на місяць", "Цех, агропідприємство, логістичний центр", "Дах або ділянка від ≈ {area} м² під панелі"],
      en: ["A site using ≈ {low}–{high} kWh a month", "A workshop, an agricultural business, a logistics centre", "A roof or a plot with ≈ {area} m² for panels"],
    },
    faq: [
      {
        question: { uk: "Дах чи земля для {power}?", en: "Roof or ground for {power}?" },
        answer: {
          uk: "Обидва варіанти можливі: на даху — без витрат на ділянку, на землі — оптимальний кут і орієнтація. Інженер порівнює варіанти на огляді.",
          en: "Both are possible: on a roof there is no cost of land, on the ground the tilt and orientation are optimal. The engineer compares the options at the site survey.",
        },
      },
      {
        question: { uk: "Скільки панелей у станції {power}?", en: "How many panels are in a {power} plant?" },
        answer: {
          uk: "≈ {panels} {panelsWord} по {panelMin}–{panelMax} Вт ({kwMin}–{kwMax} кВт).",
          en: "≈ {panels} {panelsWord} of {panelMin}–{panelMax} W ({kwMin}–{kwMax} kW).",
        },
      },
      {
        question: { uk: "Що таке ГОП і як СЕС {power} допомагає?", en: "What are power limitation schedules and how does a {power} plant help?" },
        answer: {
          uk: "Графіки обмеження потужності обмежують, скільки підприємство може брати з мережі; гібридна станція з BESS покриває частину навантаження від сонця й батареї.",
          en: "Power limitation schedules cap how much a business may draw from the grid; a hybrid plant with a BESS covers part of the load from the sun and the storage.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 300,
    slug: "300-kvt",
    segment: "business",
    pitch: {
      uk: "Промислова станція: ≈ {yearText} на рік для виробництва чи великого складу.",
      en: "An industrial plant: ≈ {yearText} a year for a production site or a large warehouse.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Виробництво, великий склад, елеватор", "Компанія, що хоче менше залежати від мережі"],
      en: ["A business using ≈ {low}–{high} kWh a month", "A production site, a large warehouse, a grain elevator", "A company that wants to depend less on the grid"],
    },
    faq: [
      {
        question: { uk: "Що входить у проєкт СЕС {power}?", en: "What does a {power} plant project include?" },
        answer: {
          uk: "Огляд об'єкта, проєкт і технічні умови, обладнання під бюджет, монтаж і запуск, супровід до кінця служби.",
          en: "A site survey, the design and grid connection conditions, equipment to your budget, installation and commissioning, support for the plant's whole life.",
        },
      },
      {
        question: { uk: "Скільки дає {power} за рік у вашій області?", en: "How much does {power} give a year in your region?" },
        answer: {
          uk: "Від ≈ {minText} до ≈ {maxText} — залежно від області.",
          en: "From ≈ {minText} to ≈ {maxText}, depending on the region.",
        },
      },
      {
        question: { uk: "Чи можна будувати станцію чергами?", en: "Can the plant be built in phases?" },
        answer: {
          uk: "Так: можна почати з частини потужності й додати панелі та накопичення пізніше, якщо закласти це в проєкт.",
          en: "Yes: you can start with part of the capacity and add panels and storage later, if the design allows for it.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 400,
    slug: "400-kvt",
    segment: "business",
    pitch: {
      uk: "Для заводу чи агрохолдингу: дах або земля, ≈ {area} м² панелей.",
      en: "For a plant or an agricultural holding: a roof or the ground, ≈ {area} m² of panels.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Завод, агрохолдинг, переробка", "Майданчик з великим дахом або ділянкою"],
      en: ["A business using ≈ {low}–{high} kWh a month", "A factory, an agricultural holding, a processing site", "A site with a large roof or a plot of land"],
    },
    faq: [
      {
        question: { uk: "Скільки землі потрібно під наземну СЕС {power}?", en: "How much land does a ground-mounted {power} plant need?" },
        answer: {
          uk: "Самі панелі займають ≈ {area} м²; ділянку з проходами й відстанями між рядами інженер рахує під конкретне місце.",
          en: "The panels alone take ≈ {area} m²; the engineer works out the plot with walkways and row spacing for the specific site.",
        },
      },
      {
        question: { uk: "Як підібрати BESS для {power}?", en: "How is a BESS sized for {power}?" },
        answer: {
          uk: "Від критичного навантаження й того, скільки годин воно має працювати без мережі; за замовчуванням — ≈ {outageBattery} кВт·год.",
          en: "From the critical load and how many hours it must run without the grid; by default — ≈ {outageBattery} kWh.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у грудні?", en: "How much does {power} give in December?" },
        answer: {
          uk: "≈ {december} кВт·год за грудень — у {ratio} разів менше, ніж у червні.",
          en: "≈ {december} kWh in December — {ratio} times less than in June.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 500,
    slug: "500-kvt",
    segment: "business",
    pitch: {
      uk: "Пів мегавата: ≈ {yearText} на рік для енергоємного виробництва.",
      en: "Half a megawatt: ≈ {yearText} a year for energy-intensive production.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Енергоємне виробництво, холодильники, переробка", "Компанія з денним графіком роботи"],
      en: ["A business using ≈ {low}–{high} kWh a month", "Energy-intensive production, cold stores, processing", "A company working day shifts"],
    },
    faq: [
      {
        question: { uk: "{power} на даху: що перевіряють перед монтажем?", en: "{power} on a roof: what is checked before installation?" },
        answer: {
          uk: "Несучу здатність покрівлі, тінь, ввід і дозволену потужність, місце для інверторів і BESS.",
          en: "The load-bearing capacity of the roof, shade, the grid connection and permitted capacity, room for the inverters and the BESS.",
        },
      },
      {
        question: { uk: "Скільки економить СЕС {power}?", en: "How much does a {power} plant save?" },
        answer: {
          uk: "Енергія, яку підприємство споживає одразу, × ваш тариф; введіть тариф і вартість з пропозиції в калькулятор.",
          en: "The energy the business uses straight away × your tariff; enter the tariff and the cost from the quote in the calculator.",
        },
      },
      {
        question: { uk: "Скільки панелей потрібно на {power}?", en: "How many panels does {power} need?" },
        answer: {
          uk: "≈ {panels} {panelsWord} по {panelMin}–{panelMax} Вт.",
          en: "≈ {panels} {panelsWord} of {panelMin}–{panelMax} W.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 600,
    slug: "600-kvt",
    segment: "business",
    pitch: {
      uk: "Для теплиць, ферм і переробки з великою площею дахів.",
      en: "For greenhouses, farms and processing sites with large roof areas.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Тепличне чи тваринницьке господарство", "Переробка з кількома будівлями"],
      en: ["A business using ≈ {low}–{high} kWh a month", "A greenhouse or livestock farm", "A processing site with several buildings"],
    },
    faq: [
      {
        question: { uk: "Чи можна розмістити {power} на кількох дахах?", en: "Can {power} be split across several roofs?" },
        answer: {
          uk: "Так, станцію можна розділити між будівлями одного майданчика — інженер розрахує схему підключення.",
          en: "Yes, the plant can be split between the buildings of one site — the engineer works out the connection scheme.",
        },
      },
      {
        question: { uk: "Скільки дає {power} за день улітку?", en: "How much does {power} give a day in summer?" },
        answer: {
          uk: "≈ {julyDay} кВт·год у середній день липня.",
          en: "≈ {julyDay} kWh on an average July day.",
        },
      },
      {
        question: { uk: "Яка ємність накопичення для {power}?", en: "What storage capacity does {power} need?" },
        answer: {
          uk: "За замовчуванням — ≈ {outageBattery} кВт·год (5 блоків BESS); більшу ємність збираємо з кількох систем.",
          en: "By default — ≈ {outageBattery} kWh (5 BESS blocks); a larger capacity is built from several systems.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 700,
    slug: "700-kvt",
    segment: "business",
    pitch: {
      uk: "Для великого підприємства, яке хоче покрити денне споживання сонцем.",
      en: "For a large business that wants to cover its daytime consumption with solar.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Виробництво з денною зміною", "Логістичний комплекс"],
      en: ["A business using ≈ {low}–{high} kWh a month", "Production with a day shift", "A logistics complex"],
    },
    faq: [
      {
        question: { uk: "{power} чи {prevPower}: як обрати?", en: "{power} or {prevPower}: how to choose?" },
        answer: {
          uk: "За денним споживанням: {prevPower} — ≈ {prevMonth}, {power} — ≈ {month} кВт·год на місяць.",
          en: "By your daytime consumption: {prevPower} — ≈ {prevMonth}, {power} — ≈ {month} kWh a month.",
        },
      },
      {
        question: { uk: "Чи можна продавати надлишок {power}?", en: "Can the surplus of {power} be sold?" },
        answer: {
          uk: "Умови продажу для бізнесу залежать від договору й чинних правил — консультуємо й допомагаємо з документами.",
          en: "Terms of sale for a business depend on the contract and the current rules — we advise and help with the documents.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у вашій області?", en: "How much does {power} give in your region?" },
        answer: {
          uk: "Від ≈ {minText} до ≈ {maxText} на рік.",
          en: "From ≈ {minText} to ≈ {maxText} a year.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 800,
    slug: "800-kvt",
    segment: "business",
    pitch: {
      uk: "≈ {yearText} на рік — для заводу з кількома цехами.",
      en: "≈ {yearText} a year — for a factory with several workshops.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Завод з кількома цехами", "Агропідприємство з переробкою"],
      en: ["A business using ≈ {low}–{high} kWh a month", "A factory with several workshops", "An agricultural business with processing"],
    },
    faq: [
      {
        question: { uk: "Скільки площі під {power}?", en: "How much area does {power} need?" },
        answer: {
          uk: "≈ {area} м² самих панелей; з проходами більше.",
          en: "≈ {area} m² of panels alone; more with walkways.",
        },
      },
      {
        question: { uk: "Як СЕС {power} працює з мережею?", en: "How does a {power} plant work with the grid?" },
        answer: {
          uk: "Удень станція покриває навантаження підприємства, недостачу бере з мережі, надлишок — у мережу або в накопичувач за проєктом.",
          en: "In the daytime the plant covers the business's load, the shortfall comes from the grid, and the surplus goes to the grid or to storage, as designed.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у грудні?", en: "How much does {power} give in December?" },
        answer: {
          uk: "≈ {december} кВт·год за грудень, у червні — ≈ {june}.",
          en: "≈ {december} kWh in December, ≈ {june} in June.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 900,
    slug: "900-kvt",
    segment: "business",
    pitch: {
      uk: "Майже мегават: для підприємств із великим денним навантаженням.",
      en: "Almost a megawatt: for businesses with a large daytime load.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Виробництво з холодом і вентиляцією", "Майданчик з дахами й ділянкою"],
      en: ["A business using ≈ {low}–{high} kWh a month", "Production with refrigeration and ventilation", "A site with roofs and a plot of land"],
    },
    faq: [
      {
        question: { uk: "{power} чи {nextPower}?", en: "{power} or {nextPower}?" },
        answer: {
          uk: "Різниця — ≈ {panelDiff} панелей і ≈ {monthDiff} кВт·год на місяць; обирайте за споживанням.",
          en: "The difference is ≈ {panelDiff} panels and ≈ {monthDiff} kWh a month; choose by your consumption.",
        },
      },
      {
        question: { uk: "Скільки панелей у {power}?", en: "How many panels are in {power}?" },
        answer: {
          uk: "≈ {panels} {panelsWord} по {panelMin}–{panelMax} Вт.",
          en: "≈ {panels} {panelsWord} of {panelMin}–{panelMax} W.",
        },
      },
      {
        question: { uk: "Скільки дає {power} за день?", en: "How much does {power} give a day?" },
        answer: {
          uk: "≈ {julyDay} кВт·год у липні, ≈ {decDay} у грудні.",
          en: "≈ {julyDay} kWh in July, ≈ {decDay} in December.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 1000,
    slug: "1-mvt",
    segment: "business",
    pitch: {
      uk: "Мегаватна станція: ≈ {yearText} на рік — на даху, на землі або комбіновано.",
      en: "A megawatt plant: ≈ {yearText} a year — on a roof, on the ground or both.",
    },
    audience: {
      uk: ["Велике підприємство на ≈ {low}–{high} кВт·год на місяць", "Наземна станція на власній ділянці", "Агрохолдинг, промисловий парк"],
      en: ["A large business using ≈ {low}–{high} kWh a month", "A ground-mounted plant on your own land", "An agricultural holding, an industrial park"],
    },
    faq: [
      {
        question: { uk: "Скільки землі потрібно під СЕС {power}?", en: "How much land does a {power} plant need?" },
        answer: {
          uk: "Самі панелі — ≈ {area} м²; ділянку з проходами й відстанями між рядами розраховує інженер.",
          en: "The panels alone — ≈ {area} m²; the engineer works out the plot with walkways and row spacing.",
        },
      },
      {
        question: { uk: "Що потрібно для підключення {power} до мережі?", en: "What is needed to connect {power} to the grid?" },
        answer: {
          uk: "Технічні умови від оператора мережі, проєкт і узгодження — допомагаємо пройти весь шлях.",
          en: "Technical conditions from the grid operator, the design and approvals — we help you through the whole process.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у різних областях?", en: "How much does {power} give in different regions?" },
        answer: {
          uk: "Від ≈ {minText} до ≈ {maxText} на рік.",
          en: "From ≈ {minText} to ≈ {maxText} a year.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 2000,
    slug: "2-mvt",
    segment: "business",
    pitch: {
      uk: "Наземна станція для великого споживача: ≈ {yearText} на рік.",
      en: "A ground-mounted plant for a large consumer: ≈ {yearText} a year.",
    },
    audience: {
      uk: ["Підприємство на ≈ {low}–{high} кВт·год на місяць", "Наземна станція: ≈ {area} м² панелей і більше", "Промисловий майданчик з кількома корпусами"],
      en: ["A business using ≈ {low}–{high} kWh a month", "A ground-mounted plant: ≈ {area} m² of panels and more", "An industrial site with several buildings"],
    },
    faq: [
      {
        question: { uk: "Скільки площі під {power}?", en: "How much area does {power} need?" },
        answer: {
          uk: "≈ {area} м² самих панелей (≈ {ha} га); ділянка — більша.",
          en: "≈ {area} m² of panels alone (≈ {ha} ha); the plot is larger.",
        },
      },
      {
        question: { uk: "Як рахувати економію станції {power}?", en: "How do I work out the savings of a {power} plant?" },
        answer: {
          uk: "Енергія, спожита одразу, × ваш тариф; введіть тариф і вартість у калькулятор.",
          en: "The energy used straight away × your tariff; enter the tariff and the cost in the calculator.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у червні?", en: "How much does {power} give in June?" },
        answer: {
          uk: "≈ {june} кВт·год за червень.",
          en: "≈ {june} kWh in June.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
  },
  {
    kw: 3000,
    slug: "3-mvt",
    segment: "business",
    pitch: {
      uk: "Найбільша типова станція на сайті: ≈ {yearText} на рік.",
      en: "The largest standard plant on the site: ≈ {yearText} a year.",
    },
    audience: {
      uk: ["Велике підприємство на ≈ {low}–{high} кВт·год на місяць", "Наземна станція: ≈ {ha} га панелей і більше", "Промисловий парк або агрохолдинг"],
      en: ["A large business using ≈ {low}–{high} kWh a month", "A ground-mounted plant: ≈ {ha} ha of panels and more", "An industrial park or an agricultural holding"],
    },
    faq: [
      {
        question: { uk: "Скільки землі потрібно під {power}?", en: "How much land does {power} need?" },
        answer: {
          uk: "Самі панелі — ≈ {area} м² (≈ {ha} га); ділянку з проходами інженер рахує під місце.",
          en: "The panels alone — ≈ {area} m² (≈ {ha} ha); the engineer works out the plot with walkways for the site.",
        },
      },
      {
        question: { uk: "Чи можна будувати {power} чергами?", en: "Can {power} be built in phases?" },
        answer: {
          uk: "Так: можна почати з частини потужності й додавати черги, якщо закласти це в проєкт і технічні умови.",
          en: "Yes: you can start with part of the capacity and add phases, if the design and the connection conditions allow for it.",
        },
      },
      {
        question: { uk: "Скільки дає {power} у вашій області?", en: "How much does {power} give in your region?" },
        answer: {
          uk: "Від ≈ {minText} до ≈ {maxText} на рік.",
          en: "From ≈ {minText} to ≈ {maxText} a year.",
        },
      },
    ],
    defaultRegionId: "lvivska",
    updatedAt: "2026-12-02",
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
 * The «Бізнес» card on /cec/: the main business sizes only (owner, 2026-12-02);
 * the full list is in the «Потужності» menu.
 */
export const cecBusinessPowerKws = [30, 50, 100, 200, 500, 1000] as const;

/** The hotel niche page links to these sizes. */
export const hotelPowerKws = [50, 100] as const;

/**
 * Hero of a power page: its own photo, or the shared one — a house up to 40 kW,
 * the factory roof from 50 kW (TODO(content): the owner's photos per power).
 */
export function sesPowerHero(page: Pick<SesPowerPage, "kw" | "hero">): SesPowerHero {
  if (page.hero) return page.hero;
  return page.kw <= SMALL_PLANT_MAX_KW ? smallPlantHero : largePlantHero;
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
