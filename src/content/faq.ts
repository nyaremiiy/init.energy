import { roundHours, runtimeHours } from "@/lib/calc/backup-runtime";
import { chargeAfter } from "@/lib/calc/backup-day";
import { formatNumber, formatQuantity, type Locale } from "@/lib/format";

import { appliances } from "./appliances";
import { backupLoadSets, loadSetById, loadSetHours, loadSetPowerW, outageExample, type LoadSet } from "./backup";
import type { ProductPageSlug } from "./product-pages";
import { products } from "./products";
import { capacityWh, usableShare } from "./storage";
import { insolationRegions } from "./insolation";
import { blogArticlePath } from "./blog-index";
import { sesPowerPages } from "./ses-power";
import { roundMonth } from "@/lib/calc/region-yield";
import { PANEL_W } from "@/lib/calc/ses-power";
import { powerFacts } from "@/lib/ses-power-facts";

/** Figures of the outage example (content/backup.ts) for the hub FAQ, computed — never typed in. */
const outage = (() => {
  const set = backupLoadSets.find((item) => item.id === outageExample.loadSet)!;
  const loadW = loadSetPowerW(set);
  const capacity = capacityWh(outageExample.product);
  const kwh = (value: number, locale: Locale) => formatQuantity({ value: Math.round(value / 100) / 10, unit: "kWh" }, locale);
  const both = (make: (locale: Locale) => string) => ({ uk: make("uk"), en: make("en") });
  const load = both((locale) => formatQuantity({ value: loadW, unit: "W" }, locale));
  const need = both((locale) => kwh(loadW * outageExample.hours, locale));
  const usable = both((locale) => kwh(capacity * usableShare, locale));
  const hours = both((locale) => formatNumber(roundHours(runtimeHours(capacity, loadW, usableShare)), locale));
  const min = both((locale) => formatNumber(Math.round(chargeAfter(outageExample.hours, loadW, capacity)), locale));
  return {
    hours: outageExample.hours,
    product: products[outageExample.product].name,
    extra: products.svitPlus5000.name,
    loadUk: load.uk,
    loadEn: load.en,
    needUk: need.uk,
    needEn: need.en,
    usableUk: usable.uk,
    usableEn: usable.en,
    hoursUk: hours.uk,
    hoursEn: hours.en,
    minUk: min.uk,
    minEn: min.en,
  };
})();

/** SVIT PLUS 16000 in parallel (datasheet: maxParallel in products.ts): the total and two batteries on the house set. */
const p16 = (() => {
  const max = products.svitPlus16000.maxParallel;
  const total = Math.round(capacityWh("svitPlus16000") * max / 100) / 10;
  const loadW = loadSetPowerW(loadSetById("house"));
  const two = roundHours(runtimeHours(capacityWh("svitPlus16000") * 2, loadW, usableShare));
  return {
    max,
    totalUk: formatQuantity({ value: total, unit: "kWh" }, "uk"),
    totalEn: formatQuantity({ value: total, unit: "kWh" }, "en"),
    twoHoursUk: formatNumber(two, "uk"),
    twoHoursEn: formatNumber(two, "en"),
  };
})();

/** A gas boiler alone on SVIT 600 (content/appliances.ts), computed. */
const svit600Boiler = (() => {
  const w = appliances.find((item) => item.id === "boiler")!.powerW;
  const h = roundHours(runtimeHours(capacityWh("svit600"), w, usableShare));
  return {
    wUk: formatQuantity({ value: w, unit: "W" }, "uk"),
    wEn: formatQuantity({ value: w, unit: "W" }, "en"),
    hUk: formatNumber(h, "uk"),
    hEn: formatNumber(h, "en"),
  };
})();

/** Runtime figures for product answers: the same calculation as the hub table (content/backup.ts). */
const rt = {
  /** Hours of a load set on a product. */
  h: (set: LoadSet["id"], id: Parameters<typeof loadSetHours>[1], locale: Locale) => formatNumber(loadSetHours(set, id) ?? 0, locale),
  /** Power of a load set, «1 068 Вт». */
  w: (set: LoadSet["id"], locale: Locale) => formatQuantity({ value: loadSetPowerW(loadSetById(set)), unit: "W" }, locale),
  /** How many example outages a product covers on the house set. */
  outages: (id: Parameters<typeof loadSetHours>[1]) => Math.floor((loadSetHours("house", id) ?? 0) / outageExample.hours),
};

/**
 * Figures of the home FAQ (search queries, owner 2026-11-30), computed from the same
 * data as the power pages (/cec/5-kvt/, /cec/10-kvt/) and the backup hub table.
 */
const homeFacts = (() => {
  const page = (kw: number) => sesPowerPages.find((item) => item.kw === kw)!;
  const f5 = powerFacts(page(5));
  const f10 = powerFacts(page(10));
  const n = (value: number, locale: Locale) => formatNumber(value, locale);
  const both = (make: (locale: Locale) => string) => ({ uk: make("uk"), en: make("en") });
  return {
    fitsLow: both((l) => n(f5.fits.low, l)),
    fitsHigh: both((l) => n(f5.fits.high, l)),
    panels5: f5.panels,
    panels10: f10.panels,
    year10: both((l) => n(f10.year, l)),
    june10: both((l) => n(roundMonth(f10.months[5]), l)),
    dec10: both((l) => n(f10.december, l)),
    least10: both((l) => n(f10.leastSunny.year, l)),
    most10: both((l) => n(f10.sunniest.year, l)),
    ratio: f10.ratio,
    /** Battery of ≈ 5 kWh (SVIT HOME, 5.12 kWh) — the hub table's column, named neutrally. */
    smallKwh: Math.round(capacityWh("svitHome") / 1000),
    basicW: both((l) => rt.w("basic", l)),
    basicH: both((l) => rt.h("basic", "svitHome", l)),
    houseW: both((l) => rt.w("house", l)),
    houseH: both((l) => rt.h("house", "svitHome", l)),
    regions: insolationRegions.length,
  };
})();
const hf = homeFacts;

/** Order of the 12 home questions (owner's brief 2026-11-30). */
const homeOrder = [
  "solar-price",
  "panels-for-house",
  "solar-outage",
  "solar-10kw-yield",
  "solar-payback",
  "solar-winter",
  "generator-or-battery",
  "battery-hours",
  "green-tariff",
  "solar-credit",
  "apartment-backup",
  "coverage",
];

/** Order of the 9 /cec/ questions (owner's brief 2026-12-07, search suggestions). */
const solarOrder = [
  "ses-choose-panels",
  "ses-grid-vs-hybrid",
  "ses-panels-per-inverter",
  "ses-installation",
  "ses-permit",
  "ses-lifespan",
  "ses-cleaning",
  "ses-supplier",
  "turnkey-price",
];

/** Pages with a curated question order. */
/** Calculator page: the calculator's own questions plus two search questions with articles. */
const calculatorOrder = [
  "calculator-how",
  "calculator-consumption",
  "calculator-generation",
  "panels-for-house",
  "ses-panels-per-inverter",
  "calculator-winter",
  "solar-payback",
  "calculator-outage-battery",
];

/** SVIT 600 page: search questions about power stations, each with an article (owner 2026-12-15). */
const svit600Order = [
  "svit-600-runtime",
  "svit-600-choose",
  "svit-600-boiler",
  "svit-600-sensitive-electronics",
  "svit-600-solar",
  "svit-600-charge-time",
  "svit-600-total-load",
  "svit-600-generator",
  "svit-600-cycles",
];

/** Pages with a curated question order. */
/** Product pages: search questions first, each with an article where one exists (owner 2026-12-15). */
const svitHomeOrder = [
  "svit-home-runtime",
  "svit-home-outage",
  "svit-home-inverter",
  "svit-home-vs-svit-plus-5000",
  "svit-home-add-solar",
  "svit-home-more-battery",
  "svit-home-no-wall-mounting",
  "svit-home-winter",
  "svit-home-lifetime",
  "svit-home-warranty",
];
const svitPlus5000Order = [
  "svit-plus-5000-runtime",
  "svit-plus-5000-inverters",
  "svit-plus-5000-parallel",
  "svit-home-vs-svit-plus-5000",
  "svit-plus-5000-safety",
  "svit-plus-5000-lifetime",
  "svit-plus-5000-cold",
  "svit-plus-5000-warranty",
  "svit-plus-5000-maintenance",
];
const svitPlus16000Order = [
  "svit-plus-16000-outage",
  "svit-plus-16000-usable-energy",
  "svit-plus-16000-parallel",
  "svit-plus-16000-inverters",
  "svit-plus-16000-comparison",
  "svit-plus-16000-lifetime",
  "svit-plus-16000-cold",
  "svit-plus-16000-protections",
  "svit-plus-16000-size",
];
const bessOrder = [
  "bess-what",
  "bess-gop",
  "bess-ups",
  "bess-size",
  "bess-scale",
  "bess-solar-generator",
  "bess-outdoor",
  "bess-installation",
  "bess-operator",
  "bess-service",
  "bess-warranty",
];

const pageOrder: Partial<Record<FaqPage, string[]>> = {
  home: homeOrder,
  solar: solarOrder,
  calculator: calculatorOrder,
  "svit-600": svit600Order,
  "svit-home": svitHomeOrder,
  "svit-plus-5000": svitPlus5000Order,
  "svit-plus-16000": svitPlus16000Order,
  bess: bessOrder,
};

export type FaqTopic = "backup" | "solar" | "products" | "warranty";

/** Pages where an entry is shown; the home page has a curated question order. */
/** Product pages use their slug. */
export type FaqPage =
  "home" | "solar" | "backup" | "products" | "calculator" | "ses-hotel" | "ses-dacha" | ProductPageSlug;

export type Faq = {
  id: string;
  topic: FaqTopic;
  pages: FaqPage[];
  /** The first sentence of every answer is a direct answer (GEO). */
  question: Record<Locale, string>;
  answer: Record<Locale, string>;
  /**
   * A line under the answer: the blog article that covers the question (owner 2026-12-04: links lead to articles,
   * not to commercial pages). Every article has an English version; `anchor` is a section id per language.
   * Not in FAQPage JSON-LD; listed in llms.txt.
   */
  link?: { href: string; label: Record<Locale, string>; anchor?: Record<Locale, string> };
};

export const faqTopics: FaqTopic[] = [
  "backup",
  "solar",
  "products",
  "warranty",
];

/**
 * Facts checked against content/products.ts and content/company.ts (2026-11-09).
 * SVIT 600 battery chemistry is not stated: init.energy contradicts itself
 * (Li-ion in the table, LiFePO₄ in the text).
 */
export const faqList: Faq[] = [
  // Backup power hub (/rezervne-zhyvlennya/), questions from the owner's mockup 2026-11-18.
  // Answers use facts already in content/ (products.ts, appliances.ts, CONTEXT.md).
  // TODO(content): «Чи обслуговуєте системи, які встановили не ви?» — not confirmed by the owner yet, left out.
  {
    id: "backup-apartment-choice",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Що обрати для квартири?", en: "What should I choose for an apartment?" },
    answer: {
      uk: "Для роутера, світла й ноутбука вистачить портативної SVIT 600 — без монтажу. Якщо потрібно живити холодильник і кілька кімнат довше, підійде SVIT HOME з інвертором 6,2 кВт і батареєю 5,12 кВт·год.",
      en: "A portable SVIT 600 is enough for a router, lights and a laptop — no installation. To run a fridge and several rooms for longer, choose SVIT HOME with a 6.2 kW inverter and a 5.12 kWh battery.",
    },
  },
  {
    id: "backup-boiler-fridge",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Чи потягне система котел і холодильник?", en: "Will the system run a boiler and a fridge?" },
    answer: {
      uk: "Так. Газовий котел (близько 60 Вт) і холодильник (близько 150 Вт) разом споживають приблизно 210 Вт — це в межах і SVIT 600 (600 Вт), і SVIT HOME з інвертором 6,2 кВт. Скільки годин вони працюватимуть, показує таблиця «Скільки протримається система» вище.",
      en: "Yes. A gas boiler (about 60 W) and a fridge (about 150 W) together draw roughly 210 W — within both SVIT 600 (600 W) and SVIT HOME with its 6.2 kW inverter. The table «How long the system will last» above shows how many hours they will run.",
    },
  },
  {
    id: "backup-other-brands",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Чи можна встановити не SVIT, а інший бренд?", en: "Can you install a brand other than SVIT?" },
    answer: {
      uk: "Так. Окрім накопичувачів SVIT, підбираємо, продаємо, монтуємо й обслуговуємо системи резервного живлення Deye, Victron і Huawei — інвертори разом з акумуляторами.",
      en: "Yes. Besides SVIT batteries, we select, sell, install and service Deye, Victron and Huawei backup systems — inverters together with batteries.",
    },
  },
  {
    id: "backup-switching",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Чи треба щось вмикати, коли зникає світло?", en: "Do I have to switch anything on when the power goes?" },
    answer: {
      uk: "Ні, якщо система підключена до щита через інвертор: SVIT HOME має режим UPS і перемикає живлення на накопичувач сама. Портативна SVIT 600 до щита не підключається — прилади вмикають у її розетки.",
      en: "No, if the system is connected to the switchboard through an inverter: SVIT HOME has a UPS mode and switches to the battery by itself. The portable SVIT 600 is not connected to the switchboard — appliances plug into its sockets.",
    },
  },
  {
    id: "backup-add-solar",
    topic: "solar",
    pages: ["backup"],
    question: { uk: "Чи можна потім додати сонячні панелі?", en: "Can I add solar panels later?" },
    answer: {
      uk: "Так, якщо інвертор гібридний. Інвертор VICTOR у складі SVIT HOME підтримує сонячні панелі, тож резервну систему можна розширити до СЕС. Якщо плануєте панелі, скажіть про це інженеру одразу — він підбере обладнання з запасом.",
      en: "Yes, if the inverter is hybrid. The VICTOR inverter in SVIT HOME supports solar panels, so the backup system can grow into a solar plant. If you plan panels, tell the engineer up front — they will choose equipment with headroom.",
    },
  },
  {
    id: "backup-battery-life",
    topic: "products",
    pages: ["backup"],
    question: { uk: "Скільки служить батарея?", en: "How long does the battery last?" },
    answer: {
      uk: "Ресурс накопичувача вимірюють у циклах заряд-розряд. Батарея SVIT PLUS 5000 (вона ж у складі SVIT HOME) розрахована на понад 10 000 циклів, портативна SVIT 600 — на понад 2 000. Строк у роках залежить від того, як часто система розряджається, тому точний прогноз дасть інженер.",
      en: "Battery life is measured in charge cycles. The SVIT PLUS 5000 battery (also inside SVIT HOME) is rated for over 10,000 cycles, the portable SVIT 600 for over 2,000. The life in years depends on how often the system discharges, so an engineer will give you an exact estimate.",
    },
  },
  // Outage schedules (2026-11-25): stable wording, no daily figures (groups, hours). Numbers come from the runtime calculation.
  {
    id: "backup-outage-capacity",
    topic: "backup",
    pages: ["backup"],
    question: {
      uk: `Скільки ємності потрібно, якщо світла немає по ${outage.hours} години двічі на добу?`,
      en: `How much capacity do I need if the power is off for ${outage.hours} hours twice a day?`,
    },
    answer: {
      uk: `На одне ${outage.hours}-годинне відключення будинку з котлом, насосом, холодильником, світлом і роутером (${outage.loadUk}) потрібно близько ${outage.needUk} енергії. ${outage.product} дає ${outage.usableUk} корисної ємності — це ≈ ${outage.hoursUk} год, і батарея розряджається приблизно до ${outage.minUk} %. Між двома відключеннями вона має встигнути зарядитися; якщо проміжок короткий або відключення довші, ставлять другу батарею ${outage.extra} чи більший накопичувач.`,
      en: `One ${outage.hours}-hour outage of a house with a boiler, pump, fridge, lights and router (${outage.loadEn}) needs about ${outage.needEn}. ${outage.product} has ${outage.usableEn} of usable capacity — about ${outage.hoursEn} h, draining the battery to about ${outage.minEn}%. It has to recharge between the two outages; if the gap is short or the outages are longer, a second ${outage.extra} battery or a larger system is added.`,
    },
  },
  {
    id: "backup-recharge",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Чи встигне батарея зарядитися між відключеннями?", en: "Will the battery recharge between outages?" },
    answer: {
      uk: "Залежить від потужності заряду інвертора й того, скільки годин між відключеннями є світло. Інженер перевірить це під графік вашої черги й за потреби запропонує інвертор з більшим струмом заряду, більшу батарею або сонячні панелі, які заряджають її вдень.",
      en: "It depends on the inverter's charging power and how many hours the grid is on between outages. An engineer checks this against your group's schedule and, if needed, suggests an inverter with a higher charging current, a larger battery or solar panels that charge it during the day.",
    },
  },
  {
    id: "backup-gpv-gop",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Що таке ГПВ і ГОП і що вони означають для бізнесу?", en: "What are rolling blackout and power limitation schedules for a business?" },
    answer: {
      uk: "ГПВ — графіки погодинних відключень: світло вимикають за чергами на кілька годин. ГОП — графіки обмеження потужності для підприємств: споживання треба знизити до заданого рівня. Накопичувач тримає критичне навантаження — каси, сервери, холодильне обладнання, — поки мережу вимкнено чи обмежено; для бізнесу систему рахуємо під навантаження, від SVIT PLUS 16000 до LITHIUMVALLEY.",
      en: "Rolling blackout schedules switch the power off by groups for several hours. Power limitation schedules require businesses to cut their consumption to a set level. A battery system keeps the critical load — tills, servers, refrigeration — running while the grid is off or limited; for businesses we size it to the load, from SVIT PLUS 16000 to LITHIUMVALLEY.",
    },
  },
  {
    id: "backup-generator-or-battery",
    topic: "backup",
    pages: ["backup"],
    question: { uk: "Генератор чи накопичувач для квартири?", en: "A generator or a battery for an apartment?" },
    answer: {
      uk: "Для квартири — накопичувач: генератор у квартирі не поставиш, а система з батареєю працює тихо, без пального й вихлопу, і перемикається сама. Порівняння генератора, ДБЖ і системи з накопичувачем — у таблиці на цій сторінці.",
      en: "For an apartment, a battery: a generator can't be used indoors, while a battery system is quiet, needs no fuel, gives off no fumes and switches over by itself. The table on this page compares a generator, a UPS and a battery system.",
    },
  },

  {
    id: "calculator-how", topic: "solar", pages: ["calculator"],
    question: { uk: "Як розрахувати сонячну електростанцію для будинку?", en: "How do I size a solar plant for a house?" },
    answer: {
      uk: `Поділіть річне споживання будинку на виробіток 1 кВт панелей у вашій області — отримаєте потужність станції. Наприклад, 450 кВт·год на місяць у Львівській області — це 5 400 ÷ 1 080 ≈ 5 кВт, ${hf.panels5} панелей. Калькулятор рахує так само за даними PVGIS і дає орієнтир; точну станцію з урахуванням даху й тіні інженер рахує після огляду.`,
      en: `Divide the house's yearly consumption by what 1 kW of panels gives in your region — that is the plant size. For example, 450 kWh a month in the Lviv region is 5,400 ÷ 1,080 ≈ 5 kW, ${hf.panels5} panels. The calculator works the same way with PVGIS data and gives an estimate; an engineer sizes the exact plant, with the roof and shading, after a survey.`,
    },
    link: { href: blogArticlePath("yak-rozrakhuvaty-soniachnu-stanciyu"), label: { uk: "Як розрахувати сонячну станцію: 5 кроків з прикладом", en: "How to size a solar plant: 5 steps with an example" } },
  },
  {
    id: "calculator-consumption", topic: "solar", pages: ["calculator"],
    question: { uk: "Скільки електроенергії споживає приватний будинок?", en: "How much electricity does a private house use?" },
    answer: {
      uk: "Середнє домогосподарство в Україні споживало 169 кВт·год на місяць (НКРЕКП, 2020), але будинок з бойлером, насосом і кондиціонером споживає помітно більше, а з електроопаленням у холодні місяці — понад 1 000 кВт·год. Своє споживання дивіться в рахунках за рік або вкажіть суму рахунку — калькулятор перерахує її за тарифом.",
      en: "An average Ukrainian household used 169 kWh a month (NEURC, 2020), but a house with a water heater, pump and air conditioner uses noticeably more, and one with electric heating over 1,000 kWh in the cold months. Take your figure from a year of bills, or enter the bill amount — the calculator converts it at your tariff.",
    },
    link: { href: blogArticlePath("skilky-elektroenerhiyi-spozhyvaye-budynok"), label: { uk: "Скільки споживає будинок і кожен прилад", en: "How much a house and each appliance uses" } },
  },
  {
    id: "calculator-generation", topic: "solar", pages: ["calculator"],
    question: { uk: "Скільки генерує сонячна панель?", en: "How much does a solar panel generate?" },
    answer: {
      uk: `Панель 550–570 Вт дає в середньому по Україні ≈ 650–670 кВт·год на рік: ≈ 3 кВт·год за червневий день і ≈ 0,6 за грудневий. 1 кВт панелей — ≈ 1 180 кВт·год на рік, станція 10 кВт — ≈ ${hf.year10.uk} кВт·год, від ≈ ${hf.least10.uk} до ≈ ${hf.most10.uk} залежно від області.`,
      en: `A 550–570 W panel gives ≈ 650–670 kWh a year on average in Ukraine: ≈ 3 kWh on a June day and ≈ 0.6 on a December day. 1 kW of panels gives ≈ 1,180 kWh a year, a 10 kW plant ≈ ${hf.year10.en} kWh, from ≈ ${hf.least10.en} to ≈ ${hf.most10.en} depending on the region.`,
    },
    link: { href: blogArticlePath("skilky-heneruye-soniachna-panel"), label: { uk: "Генерація панелі й 1 кВт по областях і місяцях", en: "Panel and 1 kW yield by region and month" } },
  },

  {
    id: "calculator-winter", topic: "solar", pages: ["calculator"],
    question: { uk: "Чому взимку станція генерує менше?", en: "Why does a solar plant generate less in winter?" },
    answer: { uk: "Взимку коротший день і нижче сонце: у грудні станція виробляє приблизно в п’ять разів менше, ніж у червні. Тому потужність підбирають за річним виробітком, а взимку частину енергії дає мережа.", en: "Winter days are shorter and the sun is lower: in December, a plant generates roughly five times less than in June. Capacity is sized by annual yield, while the grid supplies part of the energy in winter." },
    link: { href: "/blog/soniachni-paneli-vzymku/", label: { uk: "Сонячні панелі взимку", en: "Solar panels in winter" } },
  },

  {
    id: "calculator-outage-battery", topic: "backup", pages: ["calculator"],
    question: { uk: "Як розрахувати батарею під свій графік відключень?", en: "How do I size a battery for my outage schedule?" },
    answer: {
      uk: `Відкрийте вкладку «Автономність під час відключень», позначте прилади, які мають працювати, і вкажіть, скільки годин поспіль немає світла за вашою чергою. Калькулятор порахує їхню потужність і підбере накопичувач за корисною ємністю (90 % номінальної): наприклад, будинок з котлом, насосом, холодильником, світлом і роутером (${outage.loadUk}) SVIT HOME тримає близько ${outage.hoursUk} год. Якщо відключень кілька на добу, інженер перевірить, чи встигає батарея зарядитися між ними.`,
      en: `Open the “Autonomy during outages” tab, tick the appliances that must keep running and enter how many hours in a row your group is usually without power. The calculator adds up their power and picks a battery by usable capacity (90% of nominal): for example, SVIT HOME runs a house with a boiler, pump, fridge, lights and router (${outage.loadEn}) for about ${outage.hoursEn} h. If there are several outages a day, an engineer checks that the battery recharges between them.`,
    },
    link: { href: "/blog/yak-rozrakhuvaty-yemnist-akumulyatora/", label: { uk: "Як розрахувати акумулятор", en: "Battery sizing" } },
  },

  {
    id: "svit-600-runtime",
    topic: "backup",
    pages: ["svit-600"],
    question: { uk: "На скільки годин вистачить SVIT 600 під час відключення світла?", en: "How many hours does SVIT 600 last during a power outage?" },
    answer: { uk: `Роутер, світло й ноутбук (${rt.w("basic", "uk")}) SVIT 600 живить близько ${rt.h("basic", "svit600", "uk")} год, а разом з холодильником (${rt.w("fridge", "uk")}) — близько ${rt.h("fridge", "svit600", "uk")} год; холодильник працює циклами, тож на практиці довше. Свердловинний насос станція не потягне: він потужніший за її вихід 600 Вт — для будинку з насосом потрібен SVIT HOME.`, en: `SVIT 600 runs the router, lights and a laptop (${rt.w("basic", "en")}) for about ${rt.h("basic", "svit600", "en")} h, and with a fridge (${rt.w("fridge", "en")}) for about ${rt.h("fridge", "svit600", "en")} h; the fridge runs in cycles, so in practice it lasts longer. A well pump is too much for the station's 600 W output — a house with a pump needs SVIT HOME.` },
    link: { href: blogArticlePath("na-skilky-vystachyt-zaryadnoyi-stanciyi"), label: { uk: "На скільки вистачить зарядної станції: таблиця годин", en: "How long a power station lasts: runtime table" } },
  },
  {
    id: "svit-600-choose",
    topic: "backup",
    pages: ["svit-600"],
    question: { uk: "Яку зарядну станцію обрати для квартири?", en: "Which power station should I choose for an apartment?" },
    answer: {
      uk: `Складіть список приладів і порахуйте їхню потужність: станція має бути потужнішою за суму, а ємність — покривати найдовше відключення. Для роутера, світла й ноутбука (${rt.w("basic", "uk")}) вистачить станції на 600 Вт і близько 1 кВт·год — SVIT 600 тримає їх близько ${rt.h("basic", "svit600", "uk")} год. Для котла, холодильника й ноутбука потрібна чиста синусоїда; для насоса, бойлера чи всього будинку — вже інвертор з батареєю у щитку.`,
      en: `List your appliances and add up their power: the station must deliver more than the total, and its capacity must cover your longest outage. For a router, lights and a laptop (${rt.w("basic", "en")}) a 600 W station of about 1 kWh is enough — SVIT 600 runs them for about ${rt.h("basic", "svit600", "en")} h. A boiler, fridge and laptop need a pure sine wave; a pump, water heater or a whole house needs an inverter with a battery in the switchboard.`,
    },
    link: { href: blogArticlePath("yak-vybraty-zaryadnu-stanciyu"), label: { uk: "Як вибрати зарядну станцію для квартири", en: "How to choose a power station for an apartment" } },
  },
  {
    id: "svit-600-boiler",
    topic: "backup",
    pages: ["svit-600"],
    question: { uk: "Чи можна підключити газовий котел до SVIT 600?", en: "Can I run a gas boiler on SVIT 600?" },
    answer: {
      uk: `Так. Газовий котел споживає близько ${svit600Boiler.wUk}, а SVIT 600 видає чисту синусоїду, яку вимагають плата й циркуляційний насос котла. Сам котел станція живить близько ${svit600Boiler.hUk} год. Котел вмикають у розетку станції вручну; щоб будинок перемикався сам, потрібен інвертор у щитку, як у SVIT HOME.`,
      en: `Yes. A gas boiler draws about ${svit600Boiler.wEn}, and SVIT 600 delivers the pure sine wave the boiler's control board and circulation pump require. The station runs the boiler alone for about ${svit600Boiler.hEn} h. The boiler is plugged into the station by hand; for the house to switch over by itself, you need an inverter in the switchboard, as in SVIT HOME.`,
    },
    link: { href: blogArticlePath("yak-rozrakhuvaty-yemnist-akumulyatora"), label: { uk: "Як розрахувати акумулятор для котла", en: "Sizing a battery for a boiler" } },
  },
  {
    id: "svit-600-sensitive-electronics",
    topic: "products",
    pages: ["svit-600"],
    question: { uk: "Що таке чиста синусоїда і чи безпечна SVIT 600 для техніки?", en: "What is a pure sine wave and is SVIT 600 safe for electronics?" },
    answer: { uk: "Чиста синусоїда — напруга такої самої форми, як у розетці. SVIT 600 видає саме її, тому підходить для ноутбуків, роутерів, котла, холодильника та іншої чутливої техніки в межах 600 Вт. Станції з модифікованою синусоїдою дешевші, але двигуни на них гріються, а котел може не запуститися.", en: "A pure sine wave is voltage of the same shape as in a wall socket. SVIT 600 delivers exactly that, so it suits laptops, routers, a boiler, a fridge and other sensitive devices within 600 W. Stations with a modified sine wave are cheaper, but motors run hot on them and a boiler may not start." },
    link: { href: blogArticlePath("chysta-synusoyida"), label: { uk: "Чиста синусоїда: що це і навіщо вона", en: "Pure sine wave explained" } },
  },
  {
    id: "svit-600-solar",
    topic: "solar",
    pages: ["svit-600"],
    question: { uk: "Чи можна заряджати SVIT 600 від сонячної панелі?", en: "Can SVIT 600 charge from a solar panel?" },
    answer: { uk: "Так, через сонячний вхід 24 В / 20 А. Напруга холостого ходу панелі має вкладатися в діапазон входу, а реально панель опівдні дає 60–75 % своєї потужності: панель на 200 Вт заряджає станцію приблизно за 6 годин ясного сонця. Сумісну панель підкаже менеджер.", en: "Yes, through its 24 V / 20 A solar input. The panel's open-circuit voltage must fit the input range, and at noon a panel actually gives 60–75% of its rating: a 200 W panel charges the station in about 6 hours of clear sun. A manager will suggest a compatible panel." },
    link: { href: blogArticlePath("soniachna-panel-dlya-zaryadnoyi-stanciyi"), label: { uk: "Сонячна панель для зарядної станції: як підібрати", en: "Choosing a solar panel for a power station" } },
  },
  {
    id: "svit-600-charge-time",
    topic: "products",
    pages: ["svit-600"],
    question: { uk: "Скільки часу заряджається SVIT 600?", en: "How long does SVIT 600 take to charge?" },
    answer: { uk: "Повне заряджання триває приблизно 4 години. Станцію можна заряджати від мережі 220 В, сонячної панелі або генератора — від генератора так само, як від розетки.", en: "A full charge takes about four hours. You can recharge it from the 220 V grid, a solar panel or a generator — from a generator just as from a wall socket." },
    link: { href: blogArticlePath("yak-vybraty-zaryadnu-stanciyu"), anchor: { uk: "zariadzhannia-vid-rozetky-sontsia-y-heneratora", en: "charging-from-a-socket-the-sun-and-a-generator" }, label: { uk: "Заряджання станції: від розетки, сонця й генератора", en: "Charging a station: from a socket, the sun and a generator" } },
  },
  {
    id: "svit-600-total-load",
    topic: "products",
    pages: ["svit-600"],
    question: { uk: "Скільки приладів можна підключити до SVIT 600 одночасно?", en: "How many devices can run on SVIT 600 at once?" },
    answer: { uk: "До 9 одночасно: 2 розетки 220 В, 5 USB-A, USB-C і вихід 12 В — якщо сумарне постійне навантаження не перевищує 600 Вт, а короткочасний пік — 1 200 Вт. Електрочайник, бойлер чи мікрохвильовку на 1–2 кВт станція не потягне.", en: "Up to nine at once: two 220 V sockets, five USB-A, USB-C and a 12 V output — as long as the continuous total stays within 600 W and short peaks within 1,200 W. A 1–2 kW kettle, water heater or microwave is too much for the station." },
    link: { href: blogArticlePath("yak-vybraty-zaryadnu-stanciyu"), anchor: { uk: "krok-2-potuzhnist-shcho-stantsiia-potiahne", en: "step-2-power-what-the-station-can-run" }, label: { uk: "Потужність станції: які прилади вона потягне", en: "Station power: which appliances it can run" } },
  },
  {
    id: "svit-600-generator",
    topic: "backup",
    pages: ["svit-600"],
    question: { uk: "Що краще для квартири: генератор чи зарядна станція?", en: "Which is better for an apartment: a generator or a power station?" },
    answer: { uk: "Зарядна станція: генератор у квартирі ставити не можна через вихлопні гази й пальне, а станція працює тихо (SVIT 600 — менше 40 дБ), стоїть у кімнаті й заряджається від розетки. Генератор виправданий там, де відключення тривають добами або треба живити потужні прилади.", en: "A power station: a generator can't be used in an apartment because of fumes and fuel, while a station is quiet (SVIT 600 is below 40 dB), stays in the room and charges from a socket. A generator makes sense where outages last for days or powerful appliances must run." },
    link: { href: blogArticlePath("generator-chy-zaryadna-stanciya"), label: { uk: "Що краще: генератор чи зарядна станція", en: "Generator or power station" } },
  },
  {
    id: "svit-600-cycles",
    topic: "products",
    pages: ["svit-600"],
    question: { uk: "Скільки служить батарея SVIT 600?", en: "How long does the SVIT 600 battery last?" },
    answer: { uk: "Батарея розрахована більш ніж на 2 000 циклів заряджання й розряджання. Якщо станція повністю розряджається щодня, це понад п'ять років; за рідших відключень — довше.", en: "The battery is rated for more than 2,000 charge and discharge cycles. Discharged fully every day, that is over five years; with fewer outages it lasts longer." },
    link: { href: blogArticlePath("yak-vybraty-zaryadnu-stanciyu"), anchor: { uk: "chysta-synusoida-i-typ-batarei", en: "pure-sine-wave-and-battery-type" }, label: { uk: "Тип батареї й ресурс зарядної станції", en: "Battery type and cycle life of a power station" } },
  },
  {
    id: "apartment-backup",
    topic: "backup",
    pages: ["home", "products"],
    question: {
      uk: "Яке резервне живлення поставити в квартирі?",
      en: "What backup power should I get for an apartment?",
    },
    answer: {
      uk: "Портативну зарядну станцію — вона не потребує монтажу й заряджається від розетки; наприклад, SVIT 600 (865 Вт·год, 600 Вт) живить роутер, світло, ноутбук і телефони. Для більшого навантаження — інвертор з батареєю.",
      en: "A portable power station — it needs no installation and charges from a socket; for example, SVIT 600 (865 Wh, 600 W) runs a router, lights, a laptop and phones. For a bigger load, an inverter with a battery.",
    },
    link: { href: blogArticlePath("yak-vybraty-invertor"), anchor: { uk: "shcho-braty-dlia-kvartyry-a-shcho-dlia-budynku", en: "what-to-choose-for-an-apartment-and-what-for-a-house" }, label: { uk: "Що взяти для квартири: зарядну станцію чи інвертор з батареєю", en: "What to get for an apartment: a power station or an inverter with a battery" } },
  },
  {
    id: "lifepo4",
    topic: "products",
    pages: ["products"],
    question: {
      uk: "Чим батареї LiFePO₄ кращі за інші?",
      en: "Why are LiFePO₄ batteries better than others?",
    },
    answer: {
      uk: "LiFePO₄ (літій-залізо-фосфат) стабільніші при нагріванні й витримують значно більше циклів заряду, ніж свинцево-кислотні батареї. Батарея SVIT HOME розрахована понад на 10 000 циклів заряду й розряду.",
      en: "LiFePO₄ (lithium iron phosphate) cells stay stable when they heat up and last far more charge cycles than lead-acid batteries. The SVIT HOME battery is rated for over 10,000 charge and discharge cycles.",
    },
  },
  {
    id: "warranty",
    topic: "warranty",
    pages: ["products"],
    question: {
      uk: "Яка гарантія на обладнання?",
      en: "What warranty does the equipment have?",
    },
    answer: {
      uk: "На батарею SVIT PLUS 5000 — 5 років гарантії з можливістю продовження, на промислові системи LITHIUMVALLEY — 10 років від виробника. Умови для інших моделей уточнюйте в інженера.",
      en: "The SVIT PLUS 5000 battery has a 5-year warranty that can be extended, and LITHIUMVALLEY industrial systems have a 10-year manufacturer warranty. Ask an engineer about other models.",
    },
  },
  {
    id: "coverage",
    topic: "warranty",
    pages: ["home"],
    question: {
      uk: "Ви встановлюєте сонячні станції по всій Україні?",
      en: "Do you install solar plants across Ukraine?",
    },
    answer: {
      uk: `Так. Офіси — у Львові та Києві, а СЕС і резервне живлення робимо по всій Україні; на сайті є розрахунок генерації для кожної з ${hf.regions} областей.`,
      en: `Yes. Our offices are in Lviv and Kyiv, and we build solar plants and backup power across Ukraine; the site has a generation estimate for each of the ${hf.regions} regions.`,
    },
    link: { href: blogArticlePath("skilky-paneley-dlya-budynku"), anchor: { uk: "yak-porakhuvaty-potuzhnist-stantsii", en: "how-to-calculate-the-plant-power" }, label: { uk: "Скільки дає 1 кВт панелей у різних областях", en: "How much 1 kW of panels gives in different regions" } },
  },
  // Home page: questions as people search them (owner 2026-11-30). First sentence — the direct answer;
  // no prices, no warranty years for works; every figure computed (homeFacts above).
  {
    id: "solar-price",
    topic: "warranty",
    pages: ["home"],
    question: { uk: "Скільки коштує сонячна станція для будинку?", en: "How much does a home solar plant cost?" },
    answer: {
      uk: "Ціна залежить від потужності, типу станції (мережева, гібридна, з батареєю), обладнання й даху, тому ми рахуємо її під об'єкт. Після огляду інженер готує комерційну пропозицію з кількома варіантами — обладнання, монтаж і запуск однією сумою.",
      en: "The price depends on the plant's size, its type (grid-tied, hybrid, with a battery), the equipment and the roof, so we calculate it for your site. After a survey an engineer prepares a quote with several options — equipment, installation and commissioning as one sum.",
    },
    link: { href: blogArticlePath("skilky-koshtuye-ses"), label: { uk: "Скільки коштує сонячна станція: ціни й з чого вони складаються", en: "How much a solar plant costs: prices and what they are made of" } },
  },
  {
    id: "panels-for-house",
    topic: "solar",
    pages: ["home", "calculator"],
    question: { uk: "Скільки сонячних панелей потрібно для будинку?", en: "How many solar panels do I need for a house?" },
    answer: {
      uk: `Для будинку, що споживає ${hf.fitsLow.uk}–${hf.fitsHigh.uk} кВт·год на місяць, достатньо станції 5 кВт — це ${hf.panels5} панелей по ${PANEL_W.min}–${PANEL_W.max} Вт. Станція 10 кВт — ${hf.panels10} панелей і ≈ ${hf.year10.uk} кВт·год на рік.`,
      en: `For a house that uses ${hf.fitsLow.en}–${hf.fitsHigh.en} kWh a month, a 5 kW plant is enough — that is ${hf.panels5} panels of ${PANEL_W.min}–${PANEL_W.max} W. A 10 kW plant takes ${hf.panels10} panels and gives ≈ ${hf.year10.en} kWh a year.`,
    },
    link: { href: blogArticlePath("skilky-paneley-dlya-budynku"), label: { uk: "Як порахувати кількість панелей для будинку", en: "How to work out the number of panels for a house" } },
  },
  {
    id: "solar-outage",
    topic: "solar",
    pages: ["home"],
    question: { uk: "Чи працює сонячна станція під час відключення світла?", en: "Does a solar plant work during a power outage?" },
    answer: {
      uk: "Мережева — ні: вона вимикається разом з мережею. Гібридна працює вдень, поки світить сонце, а з батареєю — ще й увечері й уночі.",
      en: "A grid-tied plant does not: it shuts down with the grid. A hybrid plant works in the daytime while the sun shines, and with a battery in the evening and at night too.",
    },
    link: { href: blogArticlePath("ses-pid-chas-vidkliuchennia"), label: { uk: "Мережева, гібридна й автономна станція під час відключень", en: "Grid-tied, hybrid and off-grid plants during outages" } },
  },
  {
    id: "solar-10kw-yield",
    topic: "solar",
    pages: ["home"],
    question: { uk: "Скільки виробляє сонячна станція 10 кВт?", en: "How much does a 10 kW solar plant produce?" },
    answer: {
      uk: `У середньому по Україні — ≈ ${hf.year10.uk} кВт·год на рік: ≈ ${hf.june10.uk} у червні й ≈ ${hf.dec10.uk} у грудні. Залежно від області — від ≈ ${hf.least10.uk} до ≈ ${hf.most10.uk} кВт·год.`,
      en: `On average in Ukraine, ≈ ${hf.year10.en} kWh a year: ≈ ${hf.june10.en} in June and ≈ ${hf.dec10.en} in December. Depending on the region, from ≈ ${hf.least10.en} to ≈ ${hf.most10.en} kWh.`,
    },
    link: { href: blogArticlePath("soniachni-paneli-vzymku"), anchor: { uk: "skilky-daie-stantsiia-vzymku-i-vlitku", en: "how-much-a-plant-gives-in-winter-and-summer" }, label: { uk: "Скільки дає станція 10 кВт улітку й узимку", en: "How much a 10 kW plant gives in summer and winter" } },
  },
  {
    id: "solar-payback",
    topic: "solar",
    pages: ["home", "calculator"],
    question: { uk: "За скільки окупається сонячна станція?", en: "How long does a solar plant take to pay back?" },
    answer: {
      uk: "Окупність залежить від тарифу, вартості станції і того, скільки енергії ви споживаєте одразу, вдень. Калькулятор окупності на сайті порахує її з вашою областю, споживанням і вартістю з пропозиції.",
      en: "Payback depends on your tariff, the plant's cost and how much of the energy you use straight away, in the daytime. The payback calculator on the site works it out from your region, consumption and the cost from the quote.",
    },
    link: { href: blogArticlePath("za-skilky-okupayetsya-ses"), label: { uk: "Як рахують окупність: приклади для 5 і 10 кВт", en: "How payback is calculated: examples for 5 and 10 kW" } },
  },
  {
    id: "solar-winter",
    topic: "solar",
    pages: ["home"],
    question: { uk: "Чи працюють сонячні панелі взимку і в похмуру погоду?", en: "Do solar panels work in winter and on cloudy days?" },
    answer: {
      uk: `Працюють, але дають менше: у грудні станція виробляє приблизно в ${hf.ratio} разів менше, ніж у червні. Тому взимку частину енергії беремо з мережі або батареї, а літній надлишок можна продати.`,
      en: `They do, but they give less: in December a plant produces about ${hf.ratio} times less than in June. So in winter part of the energy comes from the grid or a battery, and the summer surplus can be sold.`,
    },
    link: { href: blogArticlePath("soniachni-paneli-vzymku"), label: { uk: "Скільки дають панелі взимку і що роблять сніг і мороз", en: "How much panels give in winter and what snow and frost do" } },
  },
  {
    id: "generator-or-battery",
    topic: "backup",
    pages: ["home"],
    question: { uk: "Що краще: генератор чи зарядна станція?", en: "Which is better: a generator or a power station?" },
    answer: {
      uk: "Для дому й квартири зручніший накопичувач: працює тихо, без пального й вихлопу, сам перемикається при відключенні й заряджається від мережі або сонячних панелей. Генератор потрібен там, де відключення тривають добами, — його часто ставлять разом з батареєю.",
      en: "For a home or an apartment a battery is more convenient: it is quiet, needs no fuel, gives off no fumes, switches over by itself in an outage and charges from the grid or solar panels. A generator is needed where outages last for days — it is often installed together with a battery.",
    },
    link: { href: blogArticlePath("generator-chy-zaryadna-stanciya"), label: { uk: "Генератор чи зарядна станція: порівняння", en: "Generator or power station: a comparison" } },
  },
  {
    id: "battery-hours",
    topic: "backup",
    pages: ["home"],
    question: { uk: "На скільки вистачить зарядної станції під час відключення?", en: "How long will a power station last during an outage?" },
    answer: {
      uk: `Залежить від приладів і ємності. З батареєю ≈ ${hf.smallKwh} кВт·год роутер, світло й ноутбук (${hf.basicW.uk}) працюватимуть ≈ ${hf.basicH.uk} год, а весь будинок з котлом і насосом (${hf.houseW.uk}) — ≈ ${hf.houseH.uk} год. Точний час під ваші прилади покаже калькулятор.`,
      en: `It depends on the appliances and the capacity. With a ≈ ${hf.smallKwh} kWh battery a router, lights and a laptop (${hf.basicW.en}) run for ≈ ${hf.basicH.en} h, and a whole house with a boiler and a pump (${hf.houseW.en}) for ≈ ${hf.houseH.en} h. The calculator shows the exact time for your appliances.`,
    },
    link: { href: blogArticlePath("na-skilky-vystachyt-zaryadnoyi-stanciyi"), label: { uk: "Таблиця годин для станцій різної ємності", en: "Hours table for power stations of different capacity" } },
  },
  // Source: NEURC resolution No. 1613 of 29.09.2026, paragraphs 1 and 3:
  // https://www.nerc.gov.ua/acts/pro-vstanovlennia-zelenykh-taryfiv-na-elektrychnu-enerhiiu-vyroblenu-heneruiuchymy-ustanovkamy-pryvatnykh-domohospodarstv-2
  // Checked 2026-11-30. The 50 kW solar exception applies only to plants commissioned in 2019.
  // The rate in UAH is not published — it changes.
  {
    id: "green-tariff",
    topic: "solar",
    pages: ["home"],
    question: { uk: "Чи діє «зелений тариф» для домашніх СЕС у 2026 році?", en: "Does the green tariff apply to home solar plants in 2026?" },
    answer: {
      uk: "Так. Приватні домогосподарства можуть продавати надлишок за «зеленим тарифом» із сонячних станцій до 30 кВт. Для станцій на даху чи фасаді, введених в експлуатацію у 2019 році, передбачено межу до 50 кВт. Ставку встановлює НКРЕКП залежно від дати введення станції; умови продажу перевіряємо перед оформленням. Допомагаємо оформити документи.",
      en: "Yes. Private households can sell surplus electricity at the green tariff from solar plants up to 30 kW. Rooftop or facade plants commissioned in 2019 have a limit of up to 50 kW. NEURC sets the rate according to the commissioning date; we check the sale terms before you apply. We help with the paperwork.",
    },
    link: { href: blogArticlePath("zelenyi-taryf-2026"), label: { uk: "Зелений тариф 2026: ставки, нічні години, як підключити", en: "Green tariff 2026: rates, night hours, how to connect" } },
  },
  // Source: the official household energy loan programme and the 2026 update:
  // https://energycredit.bdf.gov.ua/for-houses/
  // https://me.gov.ua/News/Detail/41bceafc-4e3c-458d-a7da-28f62664b345 (checked 2026-11-30).
  // Sums, rates and bank names are not published.
  {
    id: "solar-credit",
    topic: "solar",
    pages: ["home"],
    question: { uk: "Чи можна взяти кредит на сонячні панелі?", en: "Can I get a loan for solar panels?" },
    answer: {
      uk: "Так. Для домогосподарств діє державна програма пільгових кредитів на сонячні станції з накопичувачем через банки-учасники; умови змінюються, тому актуальні перевіряємо на момент оформлення. Допомагаємо підібрати кредит у банках, з якими працюємо.",
      en: "Yes. Households can use the state programme of preferential loans for solar plants with a battery through participating banks; the terms change, so we check the current ones when you apply. We help you choose a loan from the banks we work with.",
    },
    link: { href: blogArticlePath("kredyt-na-soniachni-paneli"), label: { uk: "Кредит на сонячні панелі: умови державної програми", en: "Loan for solar panels: terms of the state programme" } },
  },
  // /cec/ questions as people type them into Google (search suggestions, owner's brief 2026-12-07).
  // First sentence — a direct answer; the line under it leads to the blog article (Ukrainian only).
  {
    id: "ses-choose-panels",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Як вибрати сонячні панелі для дому?",
      en: "How do I choose solar panels for a house?",
    },
    answer: {
      uk: "Для дому зазвичай беруть монокристалічні панелі 550–570 Вт, бажано N-type, від виробника з гарантією потужності 25–30 років і сертифікатами IEC 61215 та IEC 61730. На скатний дах — односторонні, на землю чи плоский дах варто порахувати двосторонні.",
      en: "For a house people usually choose monocrystalline panels of 550–570 W, preferably N-type, from a manufacturer with a 25–30-year power warranty and IEC 61215 and IEC 61730 certificates. Single-sided panels suit a pitched roof; for the ground or a flat roof, bifacial panels are worth calculating.",
    },
    link: { href: blogArticlePath("yak-vybraty-soniachni-paneli"), label: { uk: "Як вибрати сонячні панелі: технологія, гарантія, сертифікати", en: "How to choose solar panels: technology, warranty, certificates" } },
  },
  {
    id: "ses-grid-vs-hybrid",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Мережева, гібридна чи автономна СЕС: що обрати?",
      en: "Grid-tied, hybrid or off-grid solar plant: which to choose?",
    },
    answer: {
      uk: "Для будинку з відключеннями світла — гібридну: вона економить і продає надлишок, як мережева, і живить будинок, коли мережі немає, — удень від сонця, а з батареєю й уночі. Мережева під час відключень вимикається, автономна потрібна лише там, де мережі немає.",
      en: "For a house with power outages, a hybrid one: like a grid-tied plant it saves money and sells surplus, and it powers the house when the grid is down — from the sun by day and, with a battery, at night too. A grid-tied plant switches off during outages; an off-grid one is only needed where there is no grid.",
    },
    link: { href: blogArticlePath("ses-pid-chas-vidkliuchennia"), anchor: { uk: "merezheva-hibrydna-chy-avtonomna", en: "grid-tied-hybrid-or-off-grid" }, label: { uk: "Мережева, гібридна й автономна станція: порівняння", en: "Grid-tied, hybrid and off-grid plants: a comparison" } },
  },
  {
    id: "ses-panels-per-inverter",
    topic: "solar",
    pages: ["solar", "calculator"],
    question: {
      uk: "Скільки панелей можна підключити до інвертора?",
      en: "How many panels can be connected to an inverter?",
    },
    answer: {
      uk: "Це визначають три параметри з паспорта інвертора: максимальна потужність панелей, максимальна вхідна напруга й діапазон MPPT, а також струм на вхід. Напруга ланцюжка не може перевищувати максимум інвертора навіть у морози, тому розрахунок роблять за паспортами конкретних панелей та інвертора.",
      en: "Three figures from the inverter datasheet decide it: the maximum panel power, the maximum input voltage and MPPT range, and the current per input. The string voltage must not exceed the inverter maximum even in frost, so the calculation is made from the datasheets of the specific panels and inverter.",
    },
    link: { href: blogArticlePath("skilky-paneley-do-invertora"), label: { uk: "Як порахувати панелі в ланцюжку: приклад для інвертора 6 кВт", en: "How to count panels in a string: an example for a 6 kW inverter" } },
  },
  {
    id: "ses-installation",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Як проходить монтаж сонячних панелей на даху?",
      en: "How are solar panels installed on a roof?",
    },
    answer: {
      uk: "Монтаж іде в п'ять етапів: огляд, проєкт і комерційна пропозиція, кріплення й панелі, підключення інвертора й батареї, запуск і налаштування. Кріплення підбирають під покрівлю, а найкраще панелі працюють на південному схилі з нахилом 20–40° без тіні. Строки інженер називає після огляду.",
      en: "Installation goes in five stages: survey, design and quote, mounting and panels, connecting the inverter and battery, commissioning and setup. The mounting is chosen for the roofing, and panels work best on a south-facing slope tilted 20–40° with no shade. An engineer gives the timing after the survey.",
    },
    link: { href: blogArticlePath("montazh-soniachnykh-paneley"), label: { uk: "Монтаж на даху і на землі: етапи, кріплення, кут нахилу", en: "Roof and ground installation: stages, mounting, tilt angle" } },
  },
  {
    id: "ses-permit",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Чи потрібен дозвіл на встановлення сонячних панелей?",
      en: "Do I need a permit to install solar panels?",
    },
    answer: {
      uk: "Для станції на даху чи фасаді — ні: з 2026 року такі роботи звільнені від дозвільних і реєстраційних процедур у будівництві. Монтаж виконують на підставі звіту про технічне обстеження будівлі, а для продажу надлишку станцію оформлюють в обленерго. Допомагаємо з документами.",
      en: "Not for a plant on a roof or facade: since 2026 such work has been exempt from construction permit and registration procedures. Installation is done on the basis of a technical survey report of the building, and to sell surplus the plant is registered with the regional grid operator. We help with the documents.",
    },
    link: { href: blogArticlePath("dozvil-na-soniachni-paneli"), label: { uk: "Дозвіл, технічне обстеження й обленерго: що потрібно у 2026 році", en: "Permit, technical survey and the grid operator: what is needed in 2026" } },
  },
  {
    id: "ses-lifespan",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Скільки років служать сонячні панелі?",
      en: "How many years do solar panels last?",
    },
    answer: {
      uk: "25–30 років і довше: на такий строк виробники зазвичай дають гарантію потужності, а після неї панелі працюють далі з дещо меншою потужністю. Інвертор служить менше за панелі, а літій-залізо-фосфатні батареї розраховані на тисячі циклів заряду.",
      en: "25–30 years and longer: manufacturers usually give a power warranty for that term, and after it the panels keep working at slightly lower output. The inverter lasts less than the panels, and lithium iron phosphate batteries are rated for thousands of charge cycles.",
    },
    link: { href: blogArticlePath("skilky-sluzhat-soniachni-paneli"), label: { uk: "Строк служби панелей, інвертора й батареї та дві гарантії", en: "Service life of panels, inverter and battery, and the two warranties" } },
  },
  {
    id: "ses-cleaning",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Чи потрібно мити сонячні панелі?",
      en: "Do solar panels need washing?",
    },
    answer: {
      uk: "На похилому даху здебільшого ні — дощ змиває пил сам. Мити варто, коли бруд не сходить (пилок, послід, пил біля доріг) і генерація в ясні дні помітно впала: м'якою щіткою й чистою водою, без мийки високого тиску. Після запуску INIT ENERGY супроводжує станцію до кінця її служби.",
      en: "On a sloped roof mostly not — rain washes the dust off. Washing is worth it when dirt stays (pollen, bird droppings, road dust) and output on clear days has dropped noticeably: with a soft brush and clean water, without a pressure washer. After commissioning INIT ENERGY supports the plant for its whole service life.",
    },
    link: { href: blogArticlePath("chy-potribno-myty-soniachni-paneli"), label: { uk: "Як мити панелі й що перевіряти в станції раз на рік", en: "How to wash panels and what to check in the plant once a year" } },
  },
  {
    id: "ses-supplier",
    topic: "solar",
    pages: ["solar"],
    question: {
      uk: "Де краще купити сонячні панелі?",
      en: "Where is the best place to buy solar panels?",
    },
    answer: {
      uk: "У компанії, яка робить станцію під ключ: огляд, проєкт, обладнання, монтаж, запуск і сервіс — тоді за весь результат відповідає один підрядник. Перевірте, чи є власні інженери, офіційне обладнання з гарантією в Україні, договір і реальні об'єкти.",
      en: "From a company that builds the plant turnkey: survey, design, equipment, installation, commissioning and service — then one contractor is responsible for the whole result. Check that it has its own engineers, official equipment with a warranty in Ukraine, a contract and real completed sites.",
    },
    link: { href: blogArticlePath("de-kupyty-soniachni-paneli"), label: { uk: "Як обрати постачальника: що перевірити й які документи вимагати", en: "How to choose a supplier: what to check and which documents to ask for" } },
  },
  {
    id: "turnkey-price",
    topic: "warranty",
    pages: ["solar"],
    question: {
      uk: "Скільки коштує система під ключ?",
      en: "How much does a turnkey system cost?",
    },
    answer: {
      uk: "Вартість залежить від споживання, потрібних годин резерву і потужності СЕС. Залиште заявку — інженер підбере конфігурацію і назве вартість обладнання, монтажу й запуску однією сумою.",
      en: "The price depends on your consumption, the hours of backup you need and the solar plant size. Leave a request — an engineer will choose the configuration and quote equipment, installation and commissioning as one sum.",
    },
    link: { href: blogArticlePath("skilky-koshtuye-ses"), label: { uk: "Скільки коштує сонячна станція: ціни ринку й з чого вони складаються", en: "How much a solar plant costs: market prices and what they are made of" } },
  },
  // Product pages (2026-12-15): search-style questions, each with an article where one exists.
  {
    id: "svit-home-runtime",
    topic: "backup",
    pages: ["products", "svit-home"],
    question: { uk: "Чи потягне SVIT HOME котел і насос під час відключення?", en: "Will SVIT HOME run a boiler and a pump during an outage?" },
    answer: {
      uk: `Так. Котел, насос, холодильник, світло й роутер разом споживають ${rt.w("house", "uk")} — це в межах інвертора 6,2 кВт. Батарея 5,12 кВт·год тримає такий набір близько ${rt.h("house", "svitHome", "uk")} год, а коли світло зникає, комплект сам перемикає будинок на батарею. Для довших відключень додають ще одну батарею SVIT PLUS 5000; точний час під ваші прилади розрахує інженер INIT ENERGY.`,
      en: `Yes. A boiler, pump, fridge, lights and router draw ${rt.w("house", "en")} together — within the 6.2 kW inverter. The 5.12 kWh battery runs this set for about ${rt.h("house", "svitHome", "en")} h, and when the power goes off the kit switches the house to the battery by itself. For longer outages another SVIT PLUS 5000 battery is added; an INIT ENERGY engineer will calculate the exact time for your appliances.`,
    },
    link: { href: blogArticlePath("yak-rozrakhuvaty-yemnist-akumulyatora"), label: { uk: "Як розрахувати акумулятор для інвертора", en: "Sizing a battery for an inverter" } },
  },
  {
    id: "svit-home-outage",
    topic: "backup",
    pages: ["svit-home"],
    question: { uk: "Чи перемикається SVIT HOME на батарею сам, коли зникає світло?", en: "Does SVIT HOME switch to the battery by itself when the power goes off?" },
    answer: {
      uk: "Так. Гібридний інвертор комплекту має режим UPS: він стежить за мережею і, щойно напруга зникає, перемикає підключені до нього лінії щитка на батарею — нічого вмикати не треба. Коли світло повертається, інвертор переходить на мережу й заряджає батарею.",
      en: "Yes. The kit's hybrid inverter has a UPS mode: it watches the grid and, as soon as the voltage is gone, switches the switchboard circuits connected to it to the battery — nothing to switch on. When the power returns, it goes back to the grid and recharges the battery.",
    },
    link: { href: blogArticlePath("hibrydnyi-invertor"), label: { uk: "Гібридний інвертор: що це і як він працює", en: "How a hybrid inverter works" } },
  },
  {
    id: "svit-home-inverter",
    topic: "products",
    pages: ["svit-home"],
    question: { uk: "Який інвертор і яка батарея входять у SVIT HOME?", en: "Which inverter and battery come with SVIT HOME?" },
    answer: {
      uk: "Гібридний інвертор VICTOR NM-ECO-6.2 kW PLUS (6,2 кВт, 48 В, контролер заряду 120 А, режим UPS) і батарея SVIT PLUS 5000 LiFePO₄ (48 В, 100 Аг, 5,12 кВт·год, понад 10 000 циклів). Обидва змонтовані на металевій стійці на ніжках.",
      en: "A VICTOR NM-ECO-6.2 kW PLUS hybrid inverter (6.2 kW, 48 V, 120 A charge controller, UPS mode) and an SVIT PLUS 5000 LiFePO₄ battery (48 V, 100 Ah, 5.12 kWh, over 10,000 cycles), both on a metal rack on legs.",
    },
    link: { href: blogArticlePath("yak-vybraty-invertor"), label: { uk: "Як вибрати інвертор для квартири й будинку", en: "How to choose an inverter" } },
  },
  {
    id: "svit-home-vs-svit-plus-5000",
    topic: "products",
    pages: ["svit-home", "svit-plus-5000"],
    question: { uk: "Чим SVIT HOME відрізняється від SVIT PLUS 5000?", en: "How is SVIT HOME different from SVIT PLUS 5000?" },
    answer: {
      uk: "SVIT PLUS 5000 — це лише батарея, до якої потрібен окремий інвертор. SVIT HOME — готовий комплект: та сама батарея SVIT PLUS 5000, гібридний інвертор VICTOR 6,2 кВт і стійка, зібрані й узгоджені на виробництві INIT ENERGY.",
      en: "SVIT PLUS 5000 is the battery alone and needs a separate inverter. SVIT HOME is a ready kit: the same SVIT PLUS 5000 battery, a 6.2 kW VICTOR hybrid inverter and a rack, assembled and matched at INIT ENERGY.",
    },
    link: { href: blogArticlePath("hibrydnyi-invertor"), anchor: { uk: "mppt-zariad-vid-soniachnykh-panelei", en: "mppt-charging-from-solar-panels" }, label: { uk: "Гібридний інвертор: що додає комплект до батареї", en: "Hybrid inverter: what a kit adds to a battery" } },
  },
  {
    id: "svit-home-add-solar",
    topic: "solar",
    pages: ["svit-home"],
    question: { uk: "Чи можна підключити сонячні панелі до SVIT HOME?", en: "Can solar panels be connected to SVIT HOME?" },
    answer: {
      uk: "Так, і зараз, і пізніше. Гібридний інвертор комплекту підтримує сонячні панелі: вдень вони живлять будинок і заряджають батарею, у тому числі під час відключення, — комплект стає гібридною сонячною станцією без заміни інвертора. Скільки панелей підключити, інженер рахує під вхід інвертора.",
      en: "Yes, now or later. The kit's hybrid inverter supports solar panels: during the day they power the house and charge the battery, including during an outage — the kit becomes a hybrid solar plant without replacing the inverter. An engineer sizes the panels for the inverter's input.",
    },
    link: { href: blogArticlePath("ses-pid-chas-vidkliuchennia"), label: { uk: "Чи працює сонячна станція під час відключення", en: "Solar during outages" } },
  },
  {
    id: "svit-home-more-battery",
    topic: "products",
    pages: ["svit-home"],
    question: { uk: "Чи можна додати другу батарею до SVIT HOME?", en: "Can a second battery be added to SVIT HOME?" },
    answer: {
      uk: `Так. До комплекту паралельно додають батареї SVIT PLUS 5000: кожна наступна дає ще 5,12 кВт·год і ще близько ${rt.h("house", "svitHome", "uk")} год роботи будинку з котлом і насосом. Потужність при цьому лишається 6,2 кВт — її обмежує інвертор.`,
      en: `Yes. SVIT PLUS 5000 batteries are added in parallel: each one adds 5.12 kWh and about ${rt.h("house", "svitHome", "en")} more hours for a house with a boiler and pump. The power stays at 6.2 kW — the inverter sets that limit.`,
    },
    link: { href: blogArticlePath("paralelne-pidkliuchennya-akumulyatoriv"), label: { uk: "Паралельне підключення акумуляторів", en: "Connecting batteries in parallel" } },
  },
  {
    id: "svit-home-no-wall-mounting",
    topic: "products",
    pages: ["svit-home"],
    question: { uk: "Чи можна встановити SVIT HOME без монтажу на стіну?", en: "Can SVIT HOME be installed without wall mounting?" },
    answer: {
      uk: "Так. Це вертикальна стійка на ніжках — її ставлять у коморі, котельні чи підвалі поруч зі щитком, свердлити стіну не потрібно.",
      en: "Yes. It is a vertical rack on legs, placed in a storeroom, boiler room or basement next to the switchboard — no wall drilling needed.",
    },
    link: { href: blogArticlePath("yak-vybraty-invertor"), anchor: { uk: "yak-invertor-pidkliuchaiut", en: "how-an-inverter-is-connected" }, label: { uk: "Як підключають інвертор з батареєю", en: "How an inverter with a battery is connected" } },
  },
  {
    id: "svit-home-winter",
    topic: "products",
    pages: ["svit-home"],
    question: { uk: "Чи можна поставити SVIT HOME у неопалюваному приміщенні?", en: "Can SVIT HOME stand in an unheated room?" },
    answer: {
      uk: "Батарея розрахована на −10 … +50 °C, але заряджати LiFePO₄ на морозі не можна. Тому краще опалюване приміщення; у гаражі чи неопалюваній котельні потрібен мінімальний захист від морозу.",
      en: "The battery is rated for −10 … +50 °C, but LiFePO₄ must not be charged below freezing. A heated room is better; in a garage or unheated boiler room basic frost protection is needed.",
    },
    link: { href: blogArticlePath("akumulyator-vzymku"), label: { uk: "Акумулятор для інвертора взимку", en: "Inverter batteries in winter" } },
  },
  {
    id: "svit-home-lifetime",
    topic: "products",
    pages: ["svit-home"],
    question: { uk: "Скільки служить батарея SVIT HOME?", en: "How long does the SVIT HOME battery last?" },
    answer: {
      uk: "Батарея SVIT PLUS 5000 у комплекті розрахована на понад 10 000 циклів заряду й розряду. Це хімія LiFePO₄: спеціального обслуговування вона не потребує — достатньо періодичної діагностики.",
      en: "The kit's SVIT PLUS 5000 battery is rated for over 10,000 charge and discharge cycles. It is LiFePO₄ chemistry: no special maintenance is needed, just periodic diagnostics.",
    },
    link: { href: blogArticlePath("akumulyator-lifepo4"), label: { uk: "Акумулятор LiFePO₄: що це, плюси й мінуси", en: "LiFePO₄ batteries explained" } },
  },
  {
    id: "svit-home-warranty",
    topic: "warranty",
    pages: ["svit-home"],
    question: { uk: "Яка гарантія на SVIT HOME?", en: "What warranty does SVIT HOME have?" },
    answer: {
      uk: "Комплект має гарантію від виробника, післяпродажний сервіс і послуги з монтажу. На батарею SVIT PLUS 5000 — 5 років офіційної гарантії з можливістю продовження.",
      en: "SVIT HOME comes with a manufacturer's warranty, after-sales service and installation services. The SVIT PLUS 5000 battery has a 5-year official warranty that can be extended.",
    },
    link: { href: blogArticlePath("harantiya-akumulyatora"), anchor: { uk: "shcho-pokryvaie-harantiia", en: "what-the-warranty-covers" }, label: { uk: "Що покриває гарантія на накопичувач", en: "What a storage system warranty covers" } },
  },

  {
    id: "svit-plus-5000-runtime",
    topic: "backup",
    pages: ["svit-plus-5000"],
    question: { uk: "На скільки годин вистачить однієї батареї SVIT PLUS 5000?", en: "How many hours does one SVIT PLUS 5000 battery last?" },
    answer: {
      uk: `Залежить від навантаження. З інвертором одна батарея 5,12 кВт·год під час відключення тримає роутер, світло, ноутбук і холодильник (${rt.w("fridge", "uk")}) близько ${rt.h("fridge", "svitPlus5000", "uk")} год, а будинок з котлом і насосом (${rt.w("house", "uk")}) — близько ${rt.h("house", "svitPlus5000", "uk")} год. Щоб протримати довше відключення, модулі з'єднують паралельно — до 16 штук, до 81,9 кВт·год.`,
      en: `It depends on the load. With an inverter, one 5.12 kWh battery runs the router, lights, laptop and fridge (${rt.w("fridge", "en")}) for about ${rt.h("fridge", "svitPlus5000", "en")} h during an outage, and a house with a boiler and pump (${rt.w("house", "en")}) for about ${rt.h("house", "svitPlus5000", "en")} h. To ride out a longer outage, connect modules in parallel — up to 16, up to 81.9 kWh.`,
    },
    link: { href: blogArticlePath("yak-rozrakhuvaty-yemnist-akumulyatora"), label: { uk: "Як розрахувати акумулятор для інвертора", en: "Sizing a battery for an inverter" } },
  },
  {
    id: "svit-plus-5000-inverters",
    topic: "products",
    pages: ["svit-plus-5000"],
    question: { uk: "До яких інверторів підходить SVIT PLUS 5000?", en: "Which inverters does SVIT PLUS 5000 work with?" },
    answer: {
      uk: "До гібридних і сонячних інверторів на 48 В: батарея обмінюється даними з інвертором через RS485 або CAN. У комплекті SVIT HOME її поєднують з гібридним інвертором VICTOR NM-ECO-6.2 kW PLUS. Сумісність саме з вашим інвертором підтвердить інженер.",
      en: "48 V hybrid and solar inverters: the battery talks to the inverter over RS485 or CAN. In the SVIT HOME kit it is paired with the VICTOR NM-ECO-6.2 kW PLUS hybrid inverter. An engineer will confirm compatibility with your inverter.",
    },
    link: { href: blogArticlePath("hibrydnyi-invertor"), label: { uk: "Гібридний інвертор: що це і як він працює", en: "How a hybrid inverter works" } },
  },
  {
    id: "svit-plus-5000-parallel",
    topic: "products",
    pages: ["svit-plus-5000"],
    question: { uk: "Скільки батарей SVIT PLUS 5000 можна підключити паралельно?", en: "How many SVIT PLUS 5000 batteries can be connected in parallel?" },
    answer: {
      uk: "До 16 модулів, разом до 81,9 кВт·год. Систему можна почати з однієї батареї й додавати модулі пізніше, коли відключення стануть довшими або зросте споживання. Конфігурацію під ваш інвертор підбере інженер.",
      en: "Up to 16 modules, up to 81.9 kWh in total. You can start with one battery and add modules later as outages get longer or consumption grows. An engineer will choose the configuration for your inverter.",
    },
    link: { href: blogArticlePath("paralelne-pidkliuchennya-akumulyatoriv"), label: { uk: "Паралельне підключення акумуляторів", en: "Connecting batteries in parallel" } },
  },
  {
    id: "svit-plus-5000-safety",
    topic: "products",
    pages: ["svit-plus-5000"],
    question: { uk: "Чи безпечна батарея LiFePO₄ удома?", en: "Is a LiFePO₄ battery safe at home?" },
    answer: {
      uk: "Так. LiFePO₄ — найстабільніша літієва хімія: при нагріванні вона не входить у неконтрольоване займання, як Li-ion NMC. SVIT PLUS 5000 додатково має захист від перегріву й перевантаження.",
      en: "Yes. LiFePO₄ is the most stable lithium chemistry: it does not go into thermal runaway when heated, unlike NMC Li-ion. SVIT PLUS 5000 is also protected against overheating and overload.",
    },
    link: { href: blogArticlePath("akumulyator-lifepo4"), label: { uk: "Акумулятор LiFePO₄: що це, плюси й мінуси", en: "LiFePO₄ batteries explained" } },
  },
  {
    id: "svit-plus-5000-lifetime",
    topic: "products",
    pages: ["svit-plus-5000"],
    question: { uk: "Скільки прослужить SVIT PLUS 5000?", en: "How long does SVIT PLUS 5000 last?" },
    answer: {
      uk: "Батарея витримує понад 10 000 циклів заряду й розряду. Скільки це років, залежить від того, як часто вона розряджається: за щоденних відключень кожна доба — приблизно один цикл.",
      en: "The battery withstands over 10,000 charge and discharge cycles. How many years that is depends on how often it discharges: with daily outages each day is about one cycle.",
    },
    link: { href: blogArticlePath("akumulyator-lifepo4"), anchor: { uk: "skilky-sluzhyt-lifepo4", en: "how-long-lifepo4-lasts" }, label: { uk: "Скільки служить батарея LiFePO₄", en: "How long a LiFePO₄ battery lasts" } },
  },
  {
    id: "svit-plus-5000-cold",
    topic: "products",
    pages: ["svit-plus-5000"],
    question: { uk: "Чи можна ставити SVIT PLUS 5000 у неопалюваному приміщенні?", en: "Can SVIT PLUS 5000 be installed in an unheated room?" },
    answer: {
      uk: "Робочий діапазон батареї — від −10 до +50 °C, але заряджати LiFePO₄ на морозі не можна. У неопалюваних приміщеннях рекомендуємо мінімальний захист від морозу.",
      en: "The battery's operating range is −10 to +50 °C, but LiFePO₄ must not be charged below freezing. In unheated rooms we recommend basic frost protection.",
    },
    link: { href: blogArticlePath("akumulyator-vzymku"), label: { uk: "Акумулятор для інвертора взимку", en: "Inverter batteries in winter" } },
  },
  {
    id: "svit-plus-5000-warranty",
    topic: "warranty",
    pages: ["svit-plus-5000"],
    question: { uk: "Яка гарантія на SVIT PLUS 5000?", en: "What is the SVIT PLUS 5000 warranty?" },
    answer: { uk: "5 років офіційної гарантії з можливістю продовження.", en: "A 5-year official warranty that can be extended." },
    link: { href: blogArticlePath("harantiya-akumulyatora"), anchor: { uk: "harantiia-na-nakopychuvachi-init-energy", en: "warranty-on-init-energy-storage-systems" }, label: { uk: "Гарантія на накопичувачі й як її не втратити", en: "Storage warranty and how not to lose it" } },
  },
  {
    id: "svit-plus-5000-maintenance",
    topic: "warranty",
    pages: ["svit-plus-5000"],
    question: { uk: "Чи потрібне обслуговування?", en: "Does it need maintenance?" },
    answer: { uk: "Ні, спеціального обслуговування не потрібно — лише періодична діагностика.", en: "No special maintenance is needed — only periodic diagnostics." },
    link: { href: blogArticlePath("harantiya-akumulyatora"), anchor: { uk: "chy-potribne-obsluhovuvannia", en: "is-maintenance-needed" }, label: { uk: "Чи потрібне обслуговування батареї LiFePO₄", en: "Does a LiFePO₄ battery need maintenance" } },
  },

  {
    id: "svit-plus-16000-outage",
    topic: "backup",
    pages: ["svit-plus-16000"],
    question: { uk: "Скільки протримає SVIT PLUS 16000 під час відключень?", en: "How long does SVIT PLUS 16000 last during outages?" },
    answer: {
      uk: `З гібридним інвертором батарея тримає будинок з котлом, насосом, холодильником, світлом і роутером (${rt.w("house", "uk")}) близько ${rt.h("house", "svitPlus16000", "uk")} год — це ${rt.outages("svitPlus16000")} відключення по ${outage.hours} години без підзарядки. Для бізнесу час рахують під навантаження; щоб протримати довше, паралельно підключають до ${p16.max} батарей (до ${p16.totalUk}).`,
      en: `With a hybrid inverter the battery runs a house with a boiler, pump, fridge, lights and router (${rt.w("house", "en")}) for about ${rt.h("house", "svitPlus16000", "en")} h — ${rt.outages("svitPlus16000")} outages of ${outage.hours} hours without recharging. For a business the time is calculated for its load; to last longer, up to ${p16.max} batteries are connected in parallel (up to ${p16.totalEn}).`,
    },
    link: { href: blogArticlePath("yak-rozrakhuvaty-yemnist-akumulyatora"), label: { uk: "Як розрахувати акумулятор для інвертора", en: "Sizing a battery for an inverter" } },
  },
  {
    id: "svit-plus-16000-usable-energy",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "Скільки корисної енергії дає SVIT PLUS 16000?", en: "How much usable energy does SVIT PLUS 16000 give?" },
    answer: { uk: "Номінальна енергія — 16,07 кВт·год, з них 14,5–15,3 кВт·год доступні для використання при глибині розряду 90–95%.", en: "Nominal energy is 16.07 kWh, of which 14.5–15.3 kWh is usable at 90–95% depth of discharge." },
    link: { href: blogArticlePath("yak-rozrakhuvaty-yemnist-akumulyatora"), anchor: { uk: "korysna-yemnist-lifepo4-i-agm", en: "usable-capacity-lifepo4-and-agm" }, label: { uk: "Корисна ємність батареї: чому 90 %", en: "Usable battery capacity: why 90 %" } },
  },
  {
    id: "svit-plus-16000-parallel",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "Чи можна підключити кілька SVIT PLUS 16000 паралельно?", en: "Can several SVIT PLUS 16000 batteries be connected in parallel?" },
    answer: {
      uk: `Так. За технічним паспортом паралельно працюють до ${p16.max} батарей — разом до ${p16.totalUk}. Будинок з котлом, насосом, холодильником, світлом і роутером (${rt.w("house", "uk")}) дві батареї тримають близько ${p16.twoHoursUk} год. Кількість батарей і інвертор інженер підбирає під навантаження й графік відключень.`,
      en: `Yes. According to the datasheet, up to ${p16.max} batteries work in parallel — up to ${p16.totalEn} in total. Two batteries run a house with a boiler, pump, fridge, lights and router (${rt.w("house", "en")}) for about ${p16.twoHoursEn} h. An engineer chooses the number of batteries and the inverter for your load and outage schedule.`,
    },
    link: { href: blogArticlePath("paralelne-pidkliuchennya-akumulyatoriv"), label: { uk: "Паралельне підключення акумуляторів", en: "Connecting batteries in parallel" } },
  },
  {
    id: "svit-plus-16000-inverters",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "З якими інверторами сумісна SVIT PLUS 16000?", en: "Which inverters are compatible with SVIT PLUS 16000?" },
    answer: { uk: "Батарея підтримує зв'язок CAN, RS485 і Bluetooth та сумісна з інверторами Deye, Growatt, Victron, Luxpower та іншими.", en: "The battery supports CAN, RS485 and Bluetooth communication and is compatible with Deye, Growatt, Victron, Luxpower and other inverters." },
    link: { href: blogArticlePath("hibrydnyi-invertor"), label: { uk: "Гібридний інвертор: що це і як він працює", en: "How a hybrid inverter works" } },
  },
  {
    id: "svit-plus-16000-comparison",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "Чим SVIT PLUS 16000 відрізняється від SVIT PLUS 5000?", en: "How does SVIT PLUS 16000 differ from SVIT PLUS 5000?" },
    answer: { uk: "SVIT PLUS 16000 — це 16,07 кВт·год в одному корпусі. SVIT PLUS 5000 — модуль на 5,12 кВт·год, який нарощують паралельно до 16 модулів.", en: "SVIT PLUS 16000 provides 16.07 kWh in one enclosure. SVIT PLUS 5000 is a 5.12 kWh module that can scale in parallel to 16 modules." },
    link: { href: blogArticlePath("paralelne-pidkliuchennya-akumulyatoriv"), anchor: { uk: "skilky-batarei-mozhna-ziednaty", en: "how-many-batteries-can-be-linked" }, label: { uk: "SVIT PLUS 5000 і 16000: модулі й паралельне підключення", en: "SVIT PLUS 5000 and 16000: modules and parallel connection" } },
  },
  {
    id: "svit-plus-16000-lifetime",
    topic: "warranty",
    pages: ["svit-plus-16000"],
    question: { uk: "Скільки років прослужить SVIT PLUS 16000?", en: "How many years will SVIT PLUS 16000 last?" },
    answer: { uk: "6 000–9 000+ циклів при глибині розряду 80–90% — це понад 10 років роботи. Стандартна гарантія — 5 років.", en: "6,000–9,000+ cycles at 80–90% depth of discharge provide over 10 years of service. The standard warranty is 5 years." },
    link: { href: blogArticlePath("akumulyator-lifepo4"), label: { uk: "Акумулятор LiFePO₄: що це, плюси й мінуси", en: "LiFePO₄ batteries explained" } },
  },
  {
    id: "svit-plus-16000-cold",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "Чи можна встановити батарею в неопалюваному приміщенні?", en: "Can the battery be installed in an unheated room?" },
    answer: { uk: "Розряд можливий від −20 °C, а заряд — від 0 °C. Для холодних приміщень є опція — вбудований підігрів.", en: "Discharge is possible from −20 °C, while charging starts at 0 °C. Built-in heating is available as an option for cold rooms." },
    link: { href: blogArticlePath("akumulyator-vzymku"), label: { uk: "Акумулятор для інвертора взимку", en: "Inverter batteries in winter" } },
  },
  {
    id: "svit-plus-16000-protections",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "Які захисти має BMS?", en: "Which protections does the BMS provide?" },
    answer: { uk: "BMS 16S захищає від перезаряду, глибокого розряду, перевантаження, короткого замикання й перегріву та активно балансує комірки струмом 1–3 А.", en: "The 16S BMS protects against overcharge, deep discharge, overload, short circuit and overheating, while actively balancing cells at 1–3 A." },
    link: { href: blogArticlePath("akumulyator-lifepo4"), anchor: { uk: "chy-bezpechnyi-lifepo4", en: "is-lifepo4-safe" }, label: { uk: "Чи безпечний LiFePO₄ і що робить BMS", en: "Is LiFePO₄ safe and what the BMS does" } },
  },
  {
    id: "svit-plus-16000-size",
    topic: "products",
    pages: ["svit-plus-16000"],
    question: { uk: "Скільки важить і який розмір?", en: "What are its weight and dimensions?" },
    answer: { uk: "Вага — 135 кг (залежно від корпусу), габарити — 635 × 630 × 220 мм, виконання вертикальне; охолодження пасивне.", en: "It weighs 135 kg (depending on the enclosure) and measures 635 × 630 × 220 mm in a vertical design, with passive cooling." },
    link: { href: blogArticlePath("akumulyator-lifepo4"), anchor: { uk: "de-stavyty-batareiu-lifepo4", en: "where-to-install-a-lifepo4-battery" }, label: { uk: "Де ставити батарею LiFePO₄", en: "Where to install a LiFePO₄ battery" } },
  },

  {
    id: "bess-what",
    topic: "backup",
    pages: ["bess"],
    question: { uk: "Що таке BESS і чим вона відрізняється від генератора?", en: "What is a BESS and how is it different from a generator?" },
    answer: {
      uk: "BESS — промислова система накопичення енергії: батареї LiFePO₄, інвертор, система керування, охолодження й пожежогасіння в одному модулі. На відміну від генератора, вона бере навантаження миттєво (у LITHIUMVALLEY — менш ніж за 10 мс), працює без пального й шуму, накопичує енергію СЕС і покриває навантаження під час ГОП. Генератор лишається доречним для дуже довгих відключень — разом з BESS він працює менше годин.",
      en: "A BESS is an industrial energy storage system: LiFePO₄ batteries, an inverter, energy management, cooling and fire suppression in one module. Unlike a generator, it takes the load instantly (under 10 ms for LITHIUMVALLEY), runs without fuel or noise, stores solar energy and covers load during power limitation schedules. A generator still makes sense for very long outages — with a BESS it runs fewer hours.",
    },
    link: { href: blogArticlePath("shcho-take-bess"), label: { uk: "BESS: що таке промислова система накопичення", en: "What a BESS is" } },
  },
  {
    id: "bess-gop",
    topic: "backup",
    pages: ["bess"],
    question: { uk: "Як BESS допомагає під час ГОП?", en: "How does a BESS help during power limitation schedules?" },
    answer: {
      uk: "Під час графіків обмеження потужності (ГОП) підприємство має брати з мережі не більше заданого рівня. LITHIUMVALLEY покриває решту навантаження з батареї, а якщо мережу вимкнуть повністю, перемикає обладнання на себе менш ніж за 10 мс — виробництво не зупиняється. Ємність 208–1 044 кВт·год підбирають під навантаження й тривалість обмежень.",
      en: "Under power limitation schedules a business may draw no more than a set level from the grid. LITHIUMVALLEY covers the rest of the load from the battery and, if the grid goes off completely, takes over the equipment in under 10 ms — production does not stop. Capacity from 208 to 1,044 kWh is chosen for the load and the length of the limits.",
    },
    link: { href: blogArticlePath("grafik-obmezhennya-potuzhnosti"), label: { uk: "Графік обмеження потужності: що це для бізнесу", en: "Power limitation schedules" } },
  },
  {
    id: "bess-size",
    topic: "products",
    pages: ["bess"],
    question: { uk: "Як підібрати ємність BESS для підприємства?", en: "How do I size a BESS for a business?" },
    answer: {
      uk: "Помножте критичне навантаження на кількість годин, які його треба тримати, і поділіть на 0,9 — корисну частку ємності. Наприклад, 50 кВт на 4 години — це близько 222 кВт·год: базовий модуль LITHIUMVALLEY на 261 кВт·год. Потужність інвертора (50–125 кВт) підбирають під пікове навантаження; конфігурацію під об'єкт інженер рахує безкоштовно.",
      en: "Multiply the critical load by the hours it must run and divide by 0.9, the usable share of capacity. For example, 50 kW for 4 hours is about 222 kWh: a 261 kWh LITHIUMVALLEY base module. The inverter (50–125 kW) is sized for the peak load; an engineer calculates the configuration for your site free of charge.",
    },
    link: { href: blogArticlePath("shcho-take-bess"), anchor: { uk: "yak-pidibraty-bess", en: "how-to-choose-a-bess" }, label: { uk: "Як підібрати BESS: навантаження, години, місце", en: "How to choose a BESS: load, hours, location" } },
  },
  {
    id: "bess-solar-generator",
    topic: "solar",
    pages: ["bess"],
    question: { uk: "Чи працює BESS із СЕС і генератором?", en: "Does the BESS work with solar and a generator?" },
    answer: { uk: "Так. Гібридний інвертор працює із сонячною станцією та дизельним або газовим генератором: батареї зберігають денну генерацію СЕС на вечір, а генератор вмикають лише на довгі відключення.", en: "Yes. The hybrid inverter works with solar and with a diesel or gas generator: the batteries store daytime solar for the evening, and the generator runs only for long outages." },
    link: { href: blogArticlePath("generator-chy-nakopychuvach-dlya-biznesu"), label: { uk: "Генератор чи накопичувач для бізнесу", en: "Generator or battery for a business" } },
  },
  { id: "bess-outdoor", topic: "products", pages: ["bess"], question: { uk: "Чи можна встановити BESS просто неба?", en: "Can the BESS be installed outdoors?" }, answer: { uk: "Так. Заводський модуль розрахований на встановлення у приміщенні або просто неба.", en: "Yes. The factory module is designed for indoor or outdoor installation." }, link: { href: blogArticlePath("akumulyator-vzymku"), anchor: { uk: "de-stavyty-batareiu-vdoma", en: "where-to-install-a-battery-at-home" }, label: { uk: "Де ставити батарею: приміщення чи вулиця", en: "Where to install a battery: indoors or outdoors" } } },
  { id: "bess-scale", topic: "products", pages: ["bess"], question: { uk: "Чи можна збільшити ємність пізніше?", en: "Can capacity be increased later?" }, answer: { uk: "Так. Модулі нарощуються без зупинки системи: від 208 або 261 кВт·год до 1 044 кВт·год.", en: "Yes. Modules scale without stopping the system, from a 208 or 261 kWh base up to 1,044 kWh." }, link: { href: blogArticlePath("paralelne-pidkliuchennya-akumulyatoriv"), anchor: { uk: "chy-mozhna-dodaty-batareiu-piznishe", en: "can-a-battery-be-added-later" }, label: { uk: "Як нарощують ємність накопичувача", en: "How storage capacity is expanded" } } },
  { id: "bess-ups", topic: "backup", pages: ["bess"], question: { uk: "Чи працює система як промисловий UPS?", en: "Does the system work as an industrial UPS?" }, answer: { uk: "Так. Перемикання займає менш ніж 10 мс, тому підключене обладнання не помічає зникнення мережі.", en: "Yes. Transfer takes under 10 ms, so connected equipment does not notice the grid outage." }, link: { href: blogArticlePath("shcho-take-bess"), anchor: { uk: "shcho-bess-robyt-dlia-pidpryiemstva", en: "what-a-bess-does-for-a-business" }, label: { uk: "Що BESS робить для підприємства", en: "What a BESS does for a business" } } },
  { id: "bess-operator", topic: "products", pages: ["bess"], question: { uk: "Чи потрібен постійний оператор?", en: "Is a permanent operator required?" }, answer: { uk: "Ні. EMS автоматично розподіляє потоки між мережею, СЕС, батареєю і навантаженням; стан системи контролюється віддалено.", en: "No. EMS automatically distributes flows between the grid, solar, battery and load, while the system is monitored remotely." }, link: { href: blogArticlePath("shcho-take-bess"), anchor: { uk: "z-choho-skladaietsia-bess", en: "what-a-bess-consists-of" }, label: { uk: "З чого складається BESS: PCS, EMS, BMS", en: "What a BESS consists of: PCS, EMS, BMS" } } },
  { id: "bess-service", topic: "warranty", pages: ["bess"], question: { uk: "Як часто потрібне обслуговування?", en: "How often is service required?" }, answer: { uk: "Плановий огляд проводять 1–2 рази на рік; також доступна дистанційна діагностика.", en: "A scheduled inspection is performed 1–2 times a year, with remote diagnostics also available." }, link: { href: blogArticlePath("harantiya-akumulyatora"), anchor: { uk: "chy-potribne-obsluhovuvannia", en: "is-maintenance-needed" }, label: { uk: "Обслуговування системи накопичення енергії", en: "Maintenance of an energy storage system" } } },
  { id: "bess-installation", topic: "products", pages: ["bess"], question: { uk: "Скільки триває монтаж і запуск?", en: "How long do installation and commissioning take?" }, answer: { uk: "Від кількох днів до 1–2 тижнів залежно від об'єкта. Поставка базового модуля — до 2 тижнів.", en: "From a few days to 1–2 weeks depending on the site. Base-module delivery is within 2 weeks." }, link: { href: blogArticlePath("shcho-take-bess"), anchor: { uk: "yak-pidibraty-bess", en: "how-to-choose-a-bess" }, label: { uk: "Що врахувати перед встановленням BESS", en: "What to consider before installing a BESS" } } },
  { id: "bess-warranty", topic: "warranty", pages: ["bess"], question: { uk: "Яка гарантія на LITHIUMVALLEY?", en: "What is the LITHIUMVALLEY warranty?" }, answer: { uk: "Гарантія на батарейну систему — 10 років, а ресурс конструкції — до 15 років.", en: "The battery system warranty is 10 years, while the structure service life is up to 15 years." }, link: { href: blogArticlePath("harantiya-akumulyatora"), anchor: { uk: "harantiia-na-nakopychuvachi-init-energy", en: "warranty-on-init-energy-storage-systems" }, label: { uk: "Гарантія на накопичувачі INIT ENERGY", en: "Warranty on INIT ENERGY storage systems" } } },
  // Hotel page (/rishennya/ses-dlya-gotelyu/): search-style questions, each with an article or a page (2026-12-10).
  {
    id: "hotel-gop",
    topic: "backup",
    pages: ["ses-hotel"],
    question: { uk: "Що робити готелю під час графіків обмеження потужності?", en: "What should a hotel do during power limitation schedules?" },
    answer: {
      uk: "Під час графіка обмеження потужності (ГОП) світло не вимикають, але споживати з мережі можна лише до ліміту; якщо його перевищити, обленерго вимикає споживача. Критичні лінії — рецепцію, безпеку, освітлення, холод, насоси й ліфти — переводять на накопичувач: він бере на себе частину навантаження, поки діє ліміт, і тримає ці лінії, якщо світло вимкнуть повністю. Ємність інженер рахує під навантаження готелю й тривалість обмежень.",
      en: "Under a power limitation schedule the power stays on, but you may draw from the grid only up to a limit; exceed it and the DSO cuts you off. Critical lines — reception, security, lighting, refrigeration, pumps and lifts — are moved onto a battery: it covers part of the load while the limit is in force and keeps those lines running if the power goes off completely. An engineer sizes the capacity for the hotel's load and the length of the limits.",
    },
    link: { href: "/blog/grafik-obmezhennya-potuzhnosti/", label: { uk: "Графік обмеження потужності: що це", en: "Power limitation schedules" } },
  },
  {
    id: "hotel-generator",
    topic: "backup",
    pages: ["ses-hotel"],
    question: { uk: "Генератор чи накопичувач для готелю?", en: "Generator or battery for a hotel?" },
    answer: {
      uk: "Для щоденних відключень і графіків обмеження зручніший накопичувач: він перемикає навантаження без перерви, працює тихо й без вихлопу і не потребує пального. Генератор варто додати, якщо відключення тривають довше, ніж запас батареї; у гібридній системі він вмикається лише тоді, коли батарея розрядилась.",
      en: "For daily outages and limitation schedules a battery is more convenient: it switches the load without a break, runs silently without exhaust and needs no fuel. Add a generator if outages last longer than the battery reserve; in a hybrid system it starts only when the battery is empty.",
    },
    link: { href: "/blog/generator-chy-nakopychuvach-dlya-biznesu/", label: { uk: "Генератор чи накопичувач для бізнесу", en: "Generator or battery for business" } },
  },
  {
    id: "hotel-outages",
    topic: "backup",
    pages: ["ses-hotel"],
    question: { uk: "Чи працює СЕС готелю під час відключень?", en: "Does a hotel solar plant work during outages?" },
    answer: {
      uk: "Так, якщо станція гібридна — з гібридним інвертором і накопичувачем. Мережева СЕС під час відключення вимикається з міркувань безпеки.",
      en: "Yes, if the plant is hybrid, with a hybrid inverter and battery storage. A grid-tied plant switches off during an outage for safety.",
    },
    link: { href: "/blog/ses-pid-chas-vidkliuchennia/", label: { uk: "СЕС під час відключення світла", en: "Solar during outages" } },
  },
  {
    id: "hotel-net-billing",
    topic: "solar",
    pages: ["ses-hotel"],
    question: { uk: "Що таке net billing і чи вигідний він готелю?", en: "What is net billing and does it pay for a hotel?" },
    answer: {
      uk: "Net billing — це механізм самовиробництва: надлишок станції віддають у мережу й отримують гроші за ринковою ціною, а розрахунок ведуть щогодини. Готель споживає багато вдень, тому більшість енергії станції використовує сам — це вигідніше за продаж. Net billing дає змогу продати рідкий надлишок, наприклад у вихідні чи міжсезоння.",
      en: "Net billing is the self-generation mechanism: surplus from the plant goes to the grid and is paid at the market price, settled hour by hour. A hotel uses a lot of power in the daytime, so it consumes most of the plant's energy itself, which pays better than selling. Net billing lets it sell the occasional surplus, for example at weekends or off-season.",
    },
    link: { href: "/blog/net-billing/", label: { uk: "Net billing в Україні", en: "Net billing in Ukraine" } },
  },
  {
    id: "hotel-payback",
    topic: "solar",
    pages: ["ses-hotel"],
    question: { uk: "За скільки окупається СЕС для готелю?", en: "How fast does a hotel solar plant pay back?" },
    answer: {
      uk: "За ринковими оцінками 2026 року станція для власного споживання окупається в середньому за 2–3 роки, з накопичувачем — за 3–5 років. Точний термін залежить від того, скільки енергії готель споживає вдень, від тарифу й вартості системи.",
      en: "Market estimates for 2026 put the payback of a self-consumption plant at 2–3 years on average, and 3–5 years with a battery. The exact term depends on how much the hotel uses in the daytime, the tariff and the system price.",
    },
    link: { href: "/blog/okupnist-ses-dlya-biznesu/", label: { uk: "Окупність СЕС для бізнесу", en: "Solar payback for business" } },
  },
  {
    id: "hotel-credit",
    topic: "solar",
    pages: ["ses-hotel"],
    question: { uk: "Чи можна взяти кредит на СЕС для готелю?", en: "Can a hotel get a loan for a solar plant?" },
    answer: {
      uk: "Так. На сонячну станцію й накопичувач — за програмою «Доступні кредити 5–7–9%», середній і великий бізнес — ще й під 10% річних до 25 млн євро на власну генерацію. Енергокредит під 0% дають лише на генератори.",
      en: "Yes. Solar and batteries are covered by the Affordable Loans 5–7–9% programme, and medium and large businesses can also borrow at 10% a year up to EUR 25m for their own generation. The 0% Energy Loan covers generators only.",
    },
    link: { href: "/blog/kredyt-na-ses-dlya-biznesu/", label: { uk: "Кредит і гранти для бізнесу", en: "Business loans and grants" } },
  },
  {
    id: "hotel-roof-100kw",
    topic: "solar",
    pages: ["ses-hotel"],
    question: { uk: "Скільки місця на даху потрібно для СЕС 100 кВт?", en: "How much roof space does a 100 kW plant need?" },
    answer: {
      uk: "Близько 176 панелей — це ≈ 458 м² самих панелей; з проходами й відступами більше. Розкладку на дах інженер робить після огляду.",
      en: "About 176 panels, which is ≈ 458 m² of panels alone; more with walkways and spacing. The engineer lays them out after the roof survey.",
    },
    link: { href: "/cec/100-kvt/", label: { uk: "СЕС 100 кВт", en: "100 kW solar plant" } },
  },
  {
    id: "hotel-open-install",
    topic: "solar",
    pages: ["ses-hotel"],
    question: { uk: "Чи можна встановити СЕС на готель, який працює?", en: "Can a plant be installed while the hotel is open?" },
    answer: {
      uk: "Так. Монтаж іде без зупинки роботи готелю і триває 2–4 тижні.",
      en: "Yes. Installation takes 2–4 weeks and the hotel keeps operating.",
    },
    link: { href: "/blog/montazh-soniachnykh-paneley/", label: { uk: "Монтаж сонячних панелей", en: "Solar panel installation" } },
  },
  // Dacha page (/rishennya/ses-dlya-dachi/), owner's design 2026-12-15. Figures — `{ses.<kW>.<field>}`, filled on the page.
  {
    id: "dacha-summer",
    topic: "solar",
    pages: ["ses-dacha"],
    question: { uk: "Чи має сенс СЕС на дачі, де живуть лише влітку?", en: "Is solar worth it at a house you only use in summer?" },
    answer: {
      uk: "Так: з травня по серпень станція генерує найбільше, саме коли на дачі працюють насос, полив і кондиціонер. Решту року надлишок можна продавати за «зеленим тарифом» — для домашніх станцій до 30 кВт. Скільки це дасть саме вам, покаже калькулятор окупності з вашим тарифом.",
      en: "Yes: from May to August the plant makes the most, exactly when the pump, the watering and the air conditioner run. The rest of the year the surplus can be sold at the green tariff, for home plants up to 30 kW. The payback calculator with your tariff shows what it means for you.",
    },
    link: { href: blogArticlePath("za-skilky-okupayetsya-ses"), label: { uk: "За скільки окупається сонячна станція", en: "How long a solar plant takes to pay back" } },
  },
  {
    id: "dacha-winter",
    topic: "solar",
    pages: ["ses-dacha"],
    question: { uk: "Що буде зі станцією взимку, коли на дачі нікого немає?", en: "What happens to the plant in winter when nobody is there?" },
    answer: {
      uk: "Вона працює сама, лише виробляє менше: станція 5 кВт у грудні дає ≈ {ses.5.december} кВт·год проти ≈ {ses.5.june} у червні, а надлишок іде в мережу. Гібридна СЕС з накопичувачем під час відключень тримає котел, відеонагляд і роутер, а стан системи видно в застосунку на телефоні.",
      en: "It runs on its own, just makes less: a 5 kW plant gives ≈ {ses.5.december} kWh in December against ≈ {ses.5.june} in June, and the surplus goes to the grid. A hybrid plant with a battery keeps the boiler, cameras and router running through outages, and the app on your phone shows how the system is doing.",
    },
    link: { href: blogArticlePath("soniachni-paneli-vzymku"), label: { uk: "Чи працюють сонячні панелі взимку", en: "Do solar panels work in winter" } },
  },
  {
    id: "dacha-panels",
    topic: "solar",
    pages: ["ses-dacha"],
    question: { uk: "Скільки панелей потрібно для дачі?", en: "How many panels does a country house need?" },
    answer: {
      uk: "Дачі зазвичай вистачає {ses.5.panels}–{ses.10.panels} панелей по 550–570 Вт: це станція 5–10 кВт і ≈ {ses.5.area}–{ses.10.area} м² на даху. Потужність підбираємо за споживанням: станція 5 кВт підходить дачі на {ses.5.fitsLow}–{ses.5.fitsHigh} кВт·год на місяць, 10 кВт — на {ses.10.fitsLow}–{ses.10.fitsHigh} кВт·год.",
      en: "A country house usually needs {ses.5.panels}–{ses.10.panels} panels of 550–570 W: a 5–10 kW plant and ≈ {ses.5.area}–{ses.10.area} m² of roof. We size it from your use: a 5 kW plant suits a house using {ses.5.fitsLow}–{ses.5.fitsHigh} kWh a month, 10 kW one using {ses.10.fitsLow}–{ses.10.fitsHigh} kWh.",
    },
    link: { href: blogArticlePath("skilky-paneley-dlya-budynku"), label: { uk: "Скільки сонячних панелей потрібно для будинку", en: "How many solar panels a house needs" } },
  },
  {
    id: "dacha-outages",
    topic: "backup",
    pages: ["ses-dacha"],
    question: { uk: "Чи працюватиме дача під час відключень?", en: "Will the house have power during outages?" },
    answer: {
      uk: "Так, якщо станція гібридна з накопичувачем: під час відключення вона автоматично перемикає дачу на батарею, і насос свердловини, холодильник та котел працюють далі. Мережева станція вимикається разом з мережею. Скільки годин протримає дача, залежить від ємності накопичувача й навантаження.",
      en: "Yes, if the plant is hybrid with a battery: during an outage it switches the house to the battery automatically, and the well pump, the fridge and the boiler keep working. A grid-tied plant switches off with the grid. How many hours the house lasts depends on the battery size and the load.",
    },
    link: { href: blogArticlePath("ses-pid-chas-vidkliuchennia"), label: { uk: "Чи працює сонячна станція під час відключення", en: "Does a solar plant work during an outage" } },
  },
  {
    id: "dacha-roof",
    topic: "solar",
    pages: ["ses-dacha"],
    question: { uk: "Чи витримає дах дачі сонячні панелі?", en: "Can the roof of a country house take solar panels?" },
    answer: {
      uk: "Здебільшого так: кріплення підбираємо під покрівлю — металочерепицю, керамічну черепицю, профнастил чи плоский дах. Несучу здатність, стан покрівлі й тінь інженер перевіряє на огляді; якщо дах не підходить, панелі ставимо на землі.",
      en: "In most cases yes: we pick the mounting for the roof, whether metal tiles, clay tiles, metal sheet or a flat roof. An engineer checks the load capacity, the condition of the roof and the shade on site; if the roof does not suit, the panels go on the ground.",
    },
    link: { href: blogArticlePath("montazh-soniachnykh-paneley"), anchor: { uk: "montazh-na-dakhu", en: "roof-installation" }, label: { uk: "Монтаж сонячних панелей на даху", en: "Installing solar panels on a roof" } },
  },
  {
    id: "dacha-ground",
    topic: "solar",
    pages: ["ses-dacha"],
    question: { uk: "Чи можна поставити панелі на землі, а не на даху?", en: "Can the panels go on the ground instead of the roof?" },
    answer: {
      uk: "Так. Наземні конструкції ставлять, коли дах у тіні, замалий або не витримає панелі; на землі можна вибрати оптимальний кут і орієнтацію. Домашню станцію до 30 кВт на ділянці домогосподарства можна підключити й до «зеленого тарифу».",
      en: "Yes. Ground mounts are used when the roof is shaded, too small or cannot take the panels; on the ground you can choose the best tilt and orientation. A home plant up to 30 kW on the household's plot can also be connected to the green tariff.",
    },
    link: { href: blogArticlePath("montazh-soniachnykh-paneley"), anchor: { uk: "montazh-na-zemli", en: "ground-installation" }, label: { uk: "Монтаж сонячних панелей на землі", en: "Installing solar panels on the ground" } },
  },
  {
    id: "dacha-green-tariff",
    topic: "warranty",
    pages: ["ses-dacha"],
    question: { uk: "Чи можна продавати надлишок з дачі за «зеленим тарифом»?", en: "Can I sell the surplus from the house at the green tariff?" },
    answer: {
      uk: "Так, якщо станція підключена до мережі: приватні домогосподарства продають надлишок за «зеленим тарифом» зі станцій до 30 кВт. Ставку встановлює НКРЕКП залежно від дати введення станції; умови перевіряємо перед оформленням і допомагаємо з документами.",
      en: "Yes, if the plant is connected to the grid: private households sell the surplus at the green tariff from plants up to 30 kW. NEURC sets the rate according to the commissioning date; we check the terms before you apply and help with the paperwork.",
    },
    link: { href: blogArticlePath("zelenyi-taryf-2026"), label: { uk: "Зелений тариф 2026: ставки й як підключити", en: "Green tariff 2026: rates and how to connect" } },
  },
  {
    id: "dacha-expand",
    topic: "solar",
    pages: ["ses-dacha"],
    question: { uk: "Чи можна почати з 5 кВт і додати панелі пізніше?", en: "Can I start with 5 kW and add panels later?" },
    answer: {
      uk: "Так, якщо інвертор і дах мають запас. Скажіть про це на огляді — інженер підбере інвертор із запасом і залишить місце під додаткові панелі. Накопичувач теж можна додати пізніше, якщо інвертор гібридний.",
      en: "Yes, if the inverter and the roof have room for it. Say so at the survey: the engineer will pick an inverter with headroom and leave space for more panels. A battery can also be added later if the inverter is hybrid.",
    },
    link: { href: blogArticlePath("yak-rozrakhuvaty-soniachnu-stanciyu"), anchor: { uk: "krok-4-invertor-i-batareia", en: "step-4-inverter-and-battery" }, label: { uk: "Інвертор і батарея: як підібрати із запасом", en: "Inverter and battery: sizing with headroom" } },
  },
];

/** The link path for a language, with the section anchor if there is one (not localized: pass it to localizePath). */
export function faqLinkPath(link: NonNullable<Faq["link"]>, locale: Locale): string {
  return link.anchor ? `${link.href}#${link.anchor[locale]}` : link.href;
}

export function faqForPage(page: FaqPage): Faq[] {
  const list = faqList.filter((faq) => faq.pages.includes(page));
  const order = pageOrder[page];
  if (!order) return list;
  return order.map((id) => list.find((faq) => faq.id === id)).filter((faq): faq is Faq => Boolean(faq));
}
