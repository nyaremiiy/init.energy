import { localizePath, type Locale, type Localized } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";
import { lineupRange, logPosition, specQuantity, toKwh } from "@/lib/capacity-scale";
import { formatNumber, formatQuantity } from "@/lib/format";

import { products, type ProductId } from "./products";
import { routes, slugs, toPath } from "./routes";
import { householdTariff } from "./tariffs";
import type { LoadIconId, ObjectTypeId, SegmentIconId } from "./segments";

export type SolutionLink = {
  label: string;
  /** Key spec shown muted on the right (products only). */
  spec?: string;
  href: string;
};

type ProductRef = { product: ProductId; count?: number };

export type Solution = {
  id: "apartment" | "house" | "business";
  segment: Localized;
  segmentIcon: SegmentIconId;
  title: Localized;
  description: Localized;
  products: ProductRef[];
  capacityProducts: ProductId[];
  /** Photo behind the whole card on the home page. */
  image: {
    src: string;
    alt: Localized;
  };
  /** What the card powers: exactly four icons with captions (taken from the description). */
  loads: { icon: LoadIconId; label: Localized }[];
  ctaHref: string;
};

export const solutions: Solution[] = [
  {
    id: "apartment",
    segment: { uk: "Квартира", en: "Apartment" },
    segmentIcon: "apartment",
    title: {
      uk: "Світло й зв'язок під час відключень",
      en: "Light and connectivity during outages",
    },
    description: {
      uk: "Роутер, освітлення, ноутбук і телефони. Працює від розетки, без монтажу.",
      en: "Router, lights, laptop and phones. Plugs into a socket, no installation.",
    },
    products: [{ product: "svit600" }],
    capacityProducts: ["svit600"],
    image: {
      src: "/images/rezervne-zhyvlennya/segment-apartment-1280.avif",
      alt: {
        uk: "Інвертор і накопичувач на стіні сучасної квартири",
        en: "An inverter and a battery on the wall of a modern apartment",
      },
    },
    loads: [
      { icon: "router", label: { uk: "Роутер", en: "Router" } },
      { icon: "light", label: { uk: "Світло", en: "Lights" } },
      { icon: "laptop", label: { uk: "Ноутбук", en: "Laptop" } },
      { icon: "phone", label: { uk: "Телефони", en: "Phones" } },
    ],
    // Segment pages are planned; the hub is live.
    ctaHref: routes.backup.hub,
  },
  {
    id: "house",
    segment: { uk: "Приватний будинок", en: "Private house" },
    segmentIcon: "house",
    title: {
      uk: "Весь будинок без перебоїв",
      en: "The whole house without interruptions",
    },
    description: {
      uk: "Котел, насос і холодильник під час відключень, а вдень — власна сонячна енергія.",
      en: "Boiler, pump and fridge during outages, and your own solar energy by day.",
    },
    products: [
      { product: "svitHome" },
      { product: "svitPlus5000" },
      { product: "svitPlus16000" },
    ],
    capacityProducts: ["svitHome", "svitPlus5000", "svitPlus16000"],
    image: {
      src: "/images/cec/home.avif",
      alt: {
        uk: "Сонячні панелі для приватного будинку",
        en: "Solar panels for a private house",
      },
    },
    loads: [
      { icon: "boiler", label: { uk: "Котел", en: "Boiler" } },
      { icon: "pump", label: { uk: "Насос", en: "Pump" } },
      { icon: "fridge", label: { uk: "Холодильник", en: "Fridge" } },
      { icon: "solar", label: { uk: "Сонце вдень", en: "Solar by day" } },
    ],
    ctaHref: routes.backup.hub,
  },
  {
    id: "business",
    segment: { uk: "Бізнес", en: "Business" },
    segmentIcon: "business",
    title: {
      uk: "Безперервна робота підприємства",
      en: "Uninterrupted business operations",
    },
    description: {
      uk: "Виробництво, склад, готель чи критичний об'єкт: резерв і генерація під навантаження.",
      en: "Production, warehouses, hotels or critical sites: backup and generation sized to the load.",
    },
    products: [
      { product: "lithiumvalley" },
      { product: "svitPlus5000", count: 16 },
    ],
    capacityProducts: ["lithiumvalley"],
    image: {
      src: "/images/cec/factory.avif",
      alt: {
        uk: "Сонячна електростанція для підприємства",
        en: "Solar power plant for a business",
      },
    },
    loads: [
      { icon: "factory", label: { uk: "Виробництво", en: "Production" } },
      { icon: "warehouse", label: { uk: "Склад", en: "Warehouse" } },
      { icon: "hotel", label: { uk: "Готель", en: "Hotel" } },
      { icon: "critical", label: { uk: "Критичний", en: "Critical site" } },
    ],
    ctaHref: routes.backup.hub,
  },
];

export function getSolutionLinks(
  solution: Solution,
  locale: Locale,
): SolutionLink[] {
  return solution.products.map((ref) => {
    const product = products[ref.product];
    const total = ref.count
      ? formatQuantity(
          {
            value: Math.floor(product.capacity.value * ref.count),
            unit: product.capacity.unit,
            qualifier: "upTo",
          },
          locale,
        )
      : formatQuantity(product.capacity, locale);

    return {
      label: ref.count ? `${product.name} × ${ref.count}` : product.name,
      spec: total,
      href: localizePath(product.href, locale),
    };
  });
}

/** Headline capacity of a card, split so the unit can be set smaller: «865» + «Вт·год». */
export function getSolutionCapacity(
  solution: Solution,
  locale: Locale,
): { value: string; unit: string } {
  const values = solution.capacityProducts.map(
    (id) => products[id].capacity.value,
  );
  const first = products[solution.capacityProducts[0]].capacity;
  const unit = getMessagesFor(locale).units[first.unit];
  const minimum = Math.min(...values);
  const maximum = Math.max(...values);

  if (solution.id === "apartment") {
    return { value: formatNumber(first.value, locale), unit };
  }

  if (solution.id === "business") {
    return { value: `${formatNumber(minimum, locale)}+`, unit };
  }

  return {
    value: `${formatNumber(Math.round(minimum), locale)}–${formatNumber(Math.round(maximum), locale)}`,
    unit,
  };
}

/** Where the card sits on the line-up capacity scale (same axis as the product tabs and comparison table). */
export function getSolutionScale(solution: Solution): { from: number; to?: number } {
  const range = lineupRange();
  const kwh = solution.capacityProducts.map((id) => toKwh(products[id].capacity));
  const maxima = solution.capacityProducts.map((id) => specQuantity(products[id], "maxCapacity"));
  const top = Math.max(...kwh, ...maxima.flatMap((quantity) => (quantity ? [toKwh(quantity)] : [])));
  const bottom = Math.min(...kwh);
  return top > bottom
    ? { from: logPosition(bottom, range), to: logPosition(top, range) }
    : { from: logPosition(bottom, range) };
}

/** Reference marks under the scale: 1 kWh · 10 · 100 · 1 000 (the first one carries the unit). */
export function getScaleTicks(locale: Locale): Array<{ position: number; label: string; unit?: string }> {
  const range = lineupRange();
  const unit = getMessagesFor(locale).units.kWh;
  return [1, 10, 100, 1000].map((kwh, index) => ({
    position: logPosition(kwh, range),
    label: formatNumber(kwh, locale),
    ...(index === 0 ? { unit } : {}),
  }));
}

/* ------------------------------------------------------------------ */
/* Niche solar pages /rishennya/{slug}/ (e.g. hotels). Rendered by     */
/* app/(uk)/rishennya/[segment] and app/en/rishennya/[segment].         */
/* ------------------------------------------------------------------ */

export type NicheIcon =
  | "pool" | "climate" | "water" | "kitchen" | "laundry" | "lighting"
  | "reception" | "security" | "server" | "wifi" | "emergency" | "elevator"
  | "panels" | "inverter" | "mounting" | "cables" | "protection" | "monitoring" | "battery"
  | "well" | "watering" | "boiler" | "fridge" | "cctv" | "heating" | "router";

export type NicheTone = "white" | "sky" | "surface" | "navy" | "ink";

type NichePhoto = { src: string; width: number; height: number; alt: Localized };

/**
 * A niche solar page. Numbers that depend on the plant size are written as `{ses.<kW>.<field>}`
 * (the figures of /cec/{N}-kvt/, lib/ses-figures.ts) and filled when the page renders, so they
 * change with the tariff and the panels. Optional blocks are shown only when present.
 */
export type SolutionPage = {
  slug: string;
  /** Parent SES segment page (SILO); not built yet: /cec/dlya-biznesu/, /cec/dlya-domu/. */
  parent: "dlya-biznesu" | "dlya-domu";
  /** Date the facts were last checked (shown on the page). */
  updatedAt: string;
  /** Entries of content/faq.ts shown on the page. */
  faqPage: "ses-hotel" | "ses-dacha";
  serviceType: string;
  /** Object type the payback calculator preselects from the hero link (?type=…). */
  calculatorType: "house" | "business";
  /** Big word behind the first section. */
  watermark: string;
  /** Footer anchors (navigation.ts) shown in the left cluster of the header. */
  headerSections: string[];
  meta: { title: Localized; description: Localized };
  breadcrumb: Localized;
  hero: {
    eyebrow: Localized;
    title: Localized;
    lead: Localized;
    primaryCta: Localized;
    secondaryCta: Localized;
    /** Responsive hero photo (AVIF 750 / 1280 / 1440 / 1920 / 2560); without it a placeholder is shown. */
    image?: { mobile: string; mobilePortrait?: string; tablet: string; laptop: string; wide: string; desktop: string; alt: Localized };
    mediaLabel: Localized;
  };
  facts: {
    title: Localized;
    lead: Localized;
    rows: Array<{ label: Localized; value: Localized }>;
    cards: Array<{ value: Localized; label: Localized; tone: NicheTone }>;
    /** Under the rows, before the date (e.g. «national averages, tariff …»). */
    note?: Localized;
  };
  /** «Яка у вас дача — така й станція»: one card per typical plant size. */
  scenarios?: {
    title: Localized;
    lead: Localized;
    items: Array<{ kw: number; label: Localized; title: Localized; points: Localized[]; image: NichePhoto; popular?: boolean }>;
  };
  consumers: {
    title: Localized;
    lead: Localized;
    items: Array<{ icon: NicheIcon; name: Localized; text: Localized; tone: NicheTone }>;
  };
  sizing: {
    title: Localized;
    lead: Localized;
    factors: Localized[];
    factorsTitle?: Localized;
  } & (
    | { kind: "rooms"; rows: Array<{ type: Localized; rooms: Localized; kwhDay: Localized; kw: Localized; panels: Localized; roof: Localized }> }
    /** Rows of plant-size pages: every figure comes from /cec/{N}-kvt/. */
    | { kind: "power"; rows: Array<{ type: Localized; kw: number }> }
  );
  /** «Влітку з запасом, узимку менше»: points and the monthly output of the `kw` plant. */
  season?: {
    title: Localized;
    lead: Localized;
    kw: number;
    points: Array<{ title: Localized; text: Localized }>;
  };
  /** «Мережева, гібридна чи автономна» on ComparisonTable; the hybrid column is recommended. */
  plantTypes?: {
    title: Localized;
    lead: Localized;
    rows: Array<{
      id: "outage" | "export" | "winter" | "fits";
      label: Localized;
      cells: Record<"grid" | "hybrid" | "off", { status?: "good" | "limited" | "bad"; text: Localized }>;
    }>;
  };
  backup: {
    title: Localized;
    lead: Localized;
    priorities: Array<{ icon: NicheIcon; label: Localized }>;
    modes: Array<{ title: Localized; text: Localized; highlight?: boolean }>;
    products: ProductId[];
    productsTitle?: Localized;
    /** A line under the products (e.g. other brands we install). */
    note?: Localized;
  };
  /** «Ставимо панелі на будь-який дах»: roof types and a gallery (the first photo is the large one). */
  roofs?: {
    title: Localized;
    lead: Localized;
    types: Localized[];
    photos: Array<NichePhoto & { caption: Localized }>;
  };
  build: {
    title: Localized;
    lead: Localized;
    components: Array<{ icon: NicheIcon; label: Localized }>;
    steps: Array<{ title: Localized; text: Localized }>;
    /** Photo next to the components (3:4 slot); without it a placeholder is shown. */
    image?: NichePhoto & { position?: "center" | "right" };
    mediaLabel: Localized;
  };
  /** Projects shown on the page (hidden while all are drafts). */
  projectSegment: "business" | "house";
  faq: { title: Localized; lead: Localized; links: Array<{ label: Localized; href: string }> };
  lead: {
    title?: Localized;
    text?: Localized;
    comment: Localized;
    objectType: ObjectTypeId;
    objectTypes: ObjectTypeId[];
  };
  /** Plant-size pages linked under the lead form. */
  power: { title: Localized; kws: number[] };
};

/**
 * Facts come from the old init.energy page /rishennya/ses-dlya-gotelyu/
 * (owner's brief, 2026-11-11). Nothing here is invented; doubtful values
 * are marked TODO(content).
 */
export const solutionPages: SolutionPage[] = [
  {
    slug: "ses-dlya-gotelyu",
    parent: "dlya-biznesu",
    updatedAt: "2026-11-11",
    faqPage: "ses-hotel",
    serviceType: "Solar power plant for hotels",
    calculatorType: "business",
    watermark: "HOTEL",
    headerSections: ["nicheFacts", "nicheSizing", "nicheBackup", "faq"],
    meta: {
      title: { uk: "СЕС для готелю: потужність, окупність, монтаж", en: "Solar for hotels: system size, payback, installation" },
      description: {
        uk: "СЕС для готелю й комплексу відпочинку на 30–200 кВт: економія на електроенергії 40–70%, резерв під час відключень, монтаж без зупинки роботи.",
        en: "Solar power plants for hotels and resorts, 30–200 kW: 40–70% lower electricity costs, backup during outages, installed without closing the hotel.",
      },
    },
    breadcrumb: { uk: "Для готелю", en: "For hotels" },
    hero: {
      eyebrow: { uk: "СЕС для бізнесу · готелі й комплекси відпочинку", en: "Solar for business · hotels and resorts" },
      title: { uk: "Сонячна електростанція\nдля готелю", en: "Solar power plant\nfor your hotel" },
      lead: {
        uk: "СЕС на даху готелю чи комплексу відпочинку зменшує витрати на електроенергію на 40–70% і тримає рецепцію, Wi-Fi, ліфти й освітлення під час відключень. INIT ENERGY проєктує, монтує й запускає станцію без зупинки роботи готелю.",
        en: "A rooftop solar plant cuts electricity costs for a hotel or resort by 40–70% and keeps reception, Wi-Fi, lifts and lighting running through outages. INIT ENERGY designs, installs and commissions it while the hotel stays open.",
      },
      primaryCta: { uk: "Розрахувати СЕС для готелю", en: "Size a plant for your hotel" },
      secondaryCta: { uk: "Залишити заявку", en: "Send a request" },
      image: {
        mobile: "/images/cec/rishennya/hotel/01-750.avif",
        mobilePortrait: "/images/cec/rishennya/hotel/01-portrait.avif",
        tablet: "/images/cec/rishennya/hotel/01-1280.avif",
        laptop: "/images/cec/rishennya/hotel/01-1440.avif",
        wide: "/images/cec/rishennya/hotel/01-1920.avif",
        desktop: "/images/cec/rishennya/hotel/01-2560.avif",
        alt: {
          uk: "Гірський готель із сонячними панелями на даху",
          en: "Mountain hotel with solar panels on the roof",
        },
      },
      mediaLabel: { uk: "Фото СЕС на даху готелю — буде додано", en: "Photo of a hotel rooftop plant — coming soon" },
    },
    facts: {
      title: { uk: "СЕС для готелю в цифрах", en: "Hotel solar in numbers" },
      lead: {
        uk: "Готелю зазвичай потрібна СЕС на 30–200 кВт. Вона зменшує витрати на електроенергію на 40–70%, а в готелях з рестораном, кондиціонерами, пральнею чи SPA на місці використовується 70–90% генерації.",
        en: "A hotel usually needs a 30–200 kW solar plant. It lowers electricity costs by 40–70%, and hotels with a restaurant, air conditioning, a laundry or a spa use 70–90% of the output on site.",
      },
      rows: [
        { label: { uk: "Типова потужність", en: "Typical capacity" }, value: { uk: "30–200 кВт", en: "30–200 kW" } },
        // TODO(content): the old page gives 450–550 m² in one place and 500–550 m² in another; verify.
        { label: { uk: "Площа даху на 100 кВт", en: "Roof area per 100 kW" }, value: { uk: "450–550 м²", en: "450–550 m²" } },
        { label: { uk: "Економія на електроенергії", en: "Electricity savings" }, value: { uk: "40–70%", en: "40–70%" } },
        // TODO(content): verify; payback depends on the tariff and the system price.
        { label: { uk: "Окупність", en: "Payback" }, value: { uk: "3–5 років", en: "3–5 years" } },
        { label: { uk: "Тип системи", en: "System type" }, value: { uk: "мережева або гібридна", en: "grid-tied or hybrid" } },
        { label: { uk: "Строк служби панелей", en: "Panel service life" }, value: { uk: "понад 25 років", en: "25+ years" } },
        { label: { uk: "Монтаж", en: "Installation" }, value: { uk: "2–4 тижні", en: "2–4 weeks" } },
      ],
      cards: [
        { value: { uk: "30–200 кВт", en: "30–200 kW" }, label: { uk: "типова потужність СЕС для готелю", en: "typical solar capacity for a hotel" }, tone: "sky" },
        { value: { uk: "40–70%", en: "40–70%" }, label: { uk: "економія на рахунках за електроенергію", en: "lower electricity bills" }, tone: "surface" },
        { value: { uk: "70–90%", en: "70–90%" }, label: { uk: "генерації використовується на місці в готелях з рестораном, кондиціонерами, пральнею чи SPA", en: "of the output used on site in hotels with a restaurant, AC, laundry or spa" }, tone: "navy" },
        { value: { uk: "2–4 тижні", en: "2–4 weeks" }, label: { uk: "монтаж без зупинки роботи готелю", en: "installation while the hotel stays open" }, tone: "ink" },
      ],
    },
    consumers: {
      title: { uk: "Куди йде енергія в готелі", en: "Where a hotel’s energy goes" },
      lead: {
        uk: "Найбільше електроенергії в готелі забирають басейн і SPA, клімат, вода, кухня, пральня й освітлення. Значна частина цих навантажень припадає на день — коли станція виробляє найбільше.",
        en: "Pools and spas, climate control, hot water, the kitchen, the laundry and lighting draw most of a hotel’s power. Much of that load falls in daytime, when the plant produces the most.",
      },
      items: [
        { icon: "pool", name: { uk: "Басейн і SPA", en: "Pool and spa" }, text: { uk: "Насоси, підігрів і фільтрація води працюють цілий день.", en: "Pumps, heating and water filtration run all day." }, tone: "white" },
        { icon: "climate", name: { uk: "Кондиціонування й вентиляція", en: "Air conditioning and ventilation" }, text: { uk: "Найбільше навантаження влітку — у години найвищої генерації.", en: "The peak load comes in summer, during the hours of highest generation." }, tone: "sky" },
        { icon: "water", name: { uk: "Водопостачання", en: "Water supply" }, text: { uk: "Насоси й бойлери гарячої води для номерів і кухні.", en: "Pumps and hot-water boilers for rooms and the kitchen." }, tone: "navy" },
        { icon: "kitchen", name: { uk: "Кухня й ресторан", en: "Kitchen and restaurant" }, text: { uk: "Плити, холодильні камери, посудомийні машини.", en: "Cookers, cold rooms and dishwashers." }, tone: "white" },
        { icon: "laundry", name: { uk: "Пральня", en: "Laundry" }, text: { uk: "Пральні й сушильні машини — переважно вдень.", en: "Washers and dryers, mostly in daytime." }, tone: "ink" },
        { icon: "lighting", name: { uk: "Освітлення", en: "Lighting" }, text: { uk: "Номери, коридори, фасад і територія.", en: "Rooms, corridors, the facade and the grounds." }, tone: "white" },
      ],
    },
    sizing: {
      title: { uk: "Яка СЕС потрібна вашому готелю", en: "What size plant your hotel needs" },
      lead: {
        uk: "Потужність залежить від кількості номерів, добового споживання й площі даху. Таблиця дає орієнтир для типових об’єктів; точну потужність визначаємо за річним споживанням.",
        en: "Capacity depends on the number of rooms, daily consumption and roof area. The table gives a guide for typical properties; we set the exact size from annual consumption.",
      },
      // TODO(content): 100 kW roof area — 450–550 m² vs 500–550 m² on the old page; verify.
      kind: "rooms",
      rows: [
        { type: { uk: "Малий готель", en: "Small hotel" }, rooms: { uk: "20–30", en: "20–30" }, kwhDay: { uk: "80–120", en: "80–120" }, kw: { uk: "30–40", en: "30–40" }, panels: { uk: "≈ 55 (30 кВт)", en: "≈ 55 (30 kW)" }, roof: { uk: "160–180", en: "160–180" } },
        { type: { uk: "Середній готель", en: "Mid-size hotel" }, rooms: { uk: "40–60", en: "40–60" }, kwhDay: { uk: "150–300", en: "150–300" }, kw: { uk: "50–100", en: "50–100" }, panels: { uk: "≈ 90 (50 кВт)", en: "≈ 90 (50 kW)" }, roof: { uk: "250–300", en: "250–300" } },
        { type: { uk: "Комплекс відпочинку", en: "Resort" }, rooms: { uk: "80+", en: "80+" }, kwhDay: { uk: "400–800", en: "400–800" }, kw: { uk: "100–300", en: "100–300" }, panels: { uk: "≈ 180 (100 кВт)", en: "≈ 180 (100 kW)" }, roof: { uk: "500–550", en: "500–550" } },
      ],
      factors: [
        { uk: "Орієнтація даху", en: "Roof orientation" },
        { uk: "Кут нахилу", en: "Tilt angle" },
        { uk: "Затінення", en: "Shading" },
        { uk: "Профіль споживання", en: "Consumption profile" },
        { uk: "Сезонність", en: "Seasonality" },
      ],
    },
    backup: {
      title: { uk: "Готель працює й під час відключень", en: "The hotel keeps running through outages" },
      lead: {
        uk: "Коли діють графіки погодинних відключень (ГПВ) чи обмеження потужності (ГОП), гібридна СЕС з накопичувачем автоматично тримає критичні системи готелю. Мережева СЕС під час відключення вимикається.",
        en: "When rolling blackouts or power limitation schedules are in force, a hybrid plant with storage automatically keeps the hotel’s critical systems running. A grid-tied plant switches off during an outage.",
      },
      priorities: [
        { icon: "reception", label: { uk: "Рецепція", en: "Reception" } },
        { icon: "security", label: { uk: "Системи безпеки", en: "Security systems" } },
        { icon: "server", label: { uk: "Серверне обладнання", en: "Servers" } },
        { icon: "wifi", label: { uk: "Wi-Fi", en: "Wi-Fi" } },
        { icon: "emergency", label: { uk: "Аварійне освітлення", en: "Emergency lighting" } },
        { icon: "elevator", label: { uk: "Ліфти", en: "Lifts" } },
      ],
      modes: [
        { title: { uk: "Власне споживання", en: "Self-consumption" }, text: { uk: "Уся генерація йде на потреби готелю вдень.", en: "All the output covers the hotel’s daytime needs." } },
        { title: { uk: "Net billing", en: "Net billing" }, text: { uk: "Надлишок віддається в мережу й зараховується в рахунок.", en: "Surplus goes to the grid and is credited to the bill." } },
        { title: { uk: "Гібридний", en: "Hybrid" }, text: { uk: "Під час відключення готель автоматично переходить на накопичувач.", en: "During an outage the hotel switches to the battery automatically." }, highlight: true },
      ],
      products: ["svitPlus16000", "lithiumvalley"],
    },
    build: {
      title: { uk: "Що входить у СЕС і як ми її будуємо", en: "What’s in the plant and how we build it" },
      lead: {
        uk: "Станція складається зі стандартних вузлів. Монтаж триває 2–4 тижні й іде без зупинки роботи готелю.",
        en: "The plant is made of standard components. Installation takes 2–4 weeks while the hotel stays open.",
      },
      components: [
        { icon: "panels", label: { uk: "Сонячні панелі", en: "Solar panels" } },
        { icon: "inverter", label: { uk: "Інвертор мережевий або гібридний", en: "Grid-tied or hybrid inverter" } },
        { icon: "mounting", label: { uk: "Монтажні конструкції", en: "Mounting structures" } },
        { icon: "cables", label: { uk: "Кабельні лінії", en: "Cabling" } },
        { icon: "protection", label: { uk: "Захисна автоматика", en: "Protection devices" } },
        { icon: "monitoring", label: { uk: "Система моніторингу", en: "Monitoring system" } },
        { icon: "battery", label: { uk: "Накопичувач — за потреби", en: "Battery storage, if needed" } },
      ],
      steps: [
        { title: { uk: "Аналіз споживання", en: "Consumption analysis" }, text: { uk: "Дивимося, скільки й коли готель споживає енергії.", en: "We look at how much power the hotel uses and when." } },
        { title: { uk: "Проєкт", en: "Design" }, text: { uk: "Потужність, обладнання, схема підключення.", en: "Capacity, equipment and the connection scheme." } },
        { title: { uk: "Монтаж", en: "Installation" }, text: { uk: "Без зупинки роботи готелю.", en: "While the hotel stays open." } },
        { title: { uk: "Запуск і підключення", en: "Commissioning" }, text: { uk: "Запуск станції й підключення до мережі.", en: "Start-up and grid connection." } },
      ],
      image: {
        src: "/images/cec/rishennya/hotel/hotel.avif",
        width: 2674,
        height: 2730,
        // Nearly square source: the 3:4 crop keeps the solar array on the right.
        position: "right",
        alt: {
          uk: "Дерев’яний гірський готель із сонячними панелями на схилі поруч",
          en: "Wooden mountain hotel with a solar array on the slope beside it",
        },
      },
      mediaLabel: { uk: "Фото СЕС на даху готелю — буде додано", en: "Photo of a hotel rooftop plant — coming soon" },
    },
    projectSegment: "business",
    faq: {
      title: { uk: "Питання про СЕС для готелю", en: "Hotel solar questions" },
      lead: { uk: "Про графіки обмеження потужності, генератор, net billing, окупність і кредити.", en: "About power limits, generators, net billing, payback and loans." },
      // TODO(content): article «Мережева чи гібридна СЕС» and hotel/business articles — link here once they exist.
      links: [
        { label: { uk: "СЕС для бізнесу", en: "Solar for business" }, href: routes.services.business },
        { label: { uk: "Калькулятор окупності СЕС", en: "Solar payback calculator" }, href: routes.calculators.sesPayback },
      ],
    },
    lead: {
      comment: { uk: "Кількість номерів, є басейн чи SPA, площа даху", en: "Number of rooms, pool or spa, roof area" },
      objectType: "hotel",
      objectTypes: ["hotel", "business", "infrastructure", "other"],
    },
    power: { title: { uk: "СЕС для готелю за потужністю", en: "Hotel solar plants by size" }, kws: [50, 100] },
  },
  // Dacha (owner's design 2026-12-15). Size-dependent numbers are `{ses.<kW>.<field>}` (lib/ses-figures.ts).
  {
    slug: "ses-dlya-dachi",
    parent: "dlya-domu",
    updatedAt: "2026-12-15",
    faqPage: "ses-dacha",
    serviceType: "Solar power plant for a country house",
    calculatorType: "house",
    watermark: "DACHA",
    headerSections: ["nicheFacts", "nicheSizing", "nicheSeason", "nicheOutages", "faq"],
    meta: {
      title: { uk: "Сонячні панелі на дачу: СЕС для дачі під ключ", en: "Solar panels for a country house: turnkey plants" },
      description: {
        uk: "Сонячна електростанція для дачі на 5–10 кВт: скільки панелей потрібно, скільки вона генерує влітку й узимку, як працює під час відключень і без вас.",
        en: "A 5–10 kW solar plant for a country house: how many panels you need, what it makes in summer and winter, and how it runs during outages and while you are away.",
      },
    },
    breadcrumb: { uk: "Для дачі", en: "For a country house" },
    hero: {
      eyebrow: { uk: "СЕС для дому · дачі й заміські будинки", en: "Home solar · country and holiday houses" },
      title: { uk: "Сонячні панелі\nна дачу", en: "Solar panels for\nyour country house" },
      lead: {
        uk: "Станція на 5–10 кВт на даху дачі дає ≈ {ses.5.month}–{ses.10.month} кВт·год на місяць, з накопичувачем тримає насос і холодильник під час відключень і працює сама, поки вас немає. INIT ENERGY підбирає систему під ваш сезон, проєктує й монтує під ключ.",
        en: "A 5–10 kW plant on the roof of a country house makes ≈ {ses.5.month}–{ses.10.month} kWh a month, keeps the pump and the fridge running through outages with a battery and works on its own while you are away. INIT ENERGY sizes the system for your season, designs and installs it turnkey.",
      },
      primaryCta: { uk: "Розрахувати СЕС для дачі", en: "Size a plant for your house" },
      secondaryCta: { uk: "Залишити заявку", en: "Send a request" },
      // TODO(content): owner to confirm the photo is the company's own (not stock); the source is 1010 px wide.
      image: {
        mobile: "/images/cec/rishennya/dacha/hero-mobile.avif",
        mobilePortrait: "/images/cec/rishennya/dacha/hero-portrait.avif",
        tablet: "/images/cec/rishennya/dacha/hero-1010.avif",
        laptop: "/images/cec/rishennya/dacha/hero-1010.avif",
        wide: "/images/cec/rishennya/dacha/hero-1010.avif",
        desktop: "/images/cec/rishennya/dacha/hero-1010.avif",
        alt: {
          uk: "Монтажники встановлюють сонячні панелі на даху заміського будинку",
          en: "Installers mounting solar panels on the roof of a country house",
        },
      },
      mediaLabel: { uk: "Фото СЕС на даху дачі", en: "Photo of a solar plant on a country house" },
    },
    facts: {
      title: { uk: "СЕС для дачі в цифрах", en: "Country-house solar in numbers" },
      lead: {
        uk: "Дачі зазвичай вистачає СЕС на 5–10 кВт. Станція 5 кВт — це {ses.5.panels} панелей і ≈ {ses.5.year} кВт·год на рік; найбільше вона генерує з травня по серпень, саме тоді, коли на дачі працюють насос, полив і кондиціонер.",
        en: "A country house usually needs a 5–10 kW plant. A 5 kW plant is {ses.5.panels} panels and ≈ {ses.5.year} kWh a year; it makes the most from May to August, exactly when the pump, the watering and the air conditioner are running.",
      },
      rows: [
        { label: { uk: "Типова потужність", en: "Typical capacity" }, value: { uk: "5–10 кВт", en: "5–10 kW" } },
        { label: { uk: "Кількість панелей", en: "Number of panels" }, value: { uk: "{ses.5.panels}–{ses.10.panels} по 550–570 Вт", en: "{ses.5.panels}–{ses.10.panels} of 550–570 W" } },
        { label: { uk: "Площа панелей на даху", en: "Panel area on the roof" }, value: { uk: "≈ {ses.5.area}–{ses.10.area} м²", en: "≈ {ses.5.area}–{ses.10.area} m²" } },
        { label: { uk: "Генерація 5 кВт", en: "5 kW output" }, value: { uk: "≈ {ses.5.month} кВт·год на місяць у середньому", en: "≈ {ses.5.month} kWh a month on average" } },
        { label: { uk: "Економія 5 кВт", en: "5 kW savings" }, value: { uk: "до ≈ {ses.5.savings} грн на рік", en: "up to ≈ UAH {ses.5.savings} a year" } },
        { label: { uk: "Тип системи", en: "System type" }, value: { uk: "гібридна або мережева", en: "hybrid or grid-tied" } },
        { label: { uk: "Строк служби панелей", en: "Panel service life" }, value: { uk: "понад 25 років", en: "25+ years" } },
        // TODO(content): installation time for a country-house plant — add a «Монтаж» row once the owner confirms it.
      ],
      note: {
        uk: `Середні значення по Україні; тариф ${formatNumber(householdTariff.value, "uk")} грн/кВт·год.`,
        en: `National averages; tariff UAH ${formatNumber(householdTariff.value, "en")}/kWh.`,
      },
      cards: [
        { value: { uk: "5–10 кВт", en: "5–10 kW" }, label: { uk: "типова потужність СЕС для дачі", en: "typical plant size for a country house" }, tone: "sky" },
        { value: { uk: "до {ses.5.savings} грн", en: "UAH {ses.5.savings}" }, label: { uk: "економії на рік зі станцією 5 кВт", en: "a year saved at most with a 5 kW plant" }, tone: "surface" },
        { value: { uk: "{ses.5.june} кВт·год", en: "{ses.5.june} kWh" }, label: { uk: "генерує станція 5 кВт у червні — у розпал дачного сезону", en: "made by a 5 kW plant in June, at the height of the season" }, tone: "navy" },
        { value: { uk: "24/7", en: "24/7" }, label: { uk: "станцію видно в застосунку на телефоні, навіть коли вас немає на дачі", en: "the plant is visible in a phone app, even when you are not there" }, tone: "ink" },
      ],
    },
    scenarios: {
      title: { uk: "Яка у вас дача — така й станція", en: "Your house, your plant" },
      lead: {
        uk: "Дача, куди їздять лише влітку, і будинок за містом, де живуть цілий рік, потребують різних систем. Оберіть свій варіант: потужність і кількість панелей розраховані для середньої генерації по Україні.",
        en: "A house you visit only in summer and one you live in all year need different systems. Pick yours: the size and the number of panels are worked out for the national average output.",
      },
      items: [
        {
          kw: 5,
          label: { uk: "Сезонна дача", en: "Summer house" },
          title: { uk: "Приїжджаєте з весни до осені", en: "You come from spring to autumn" },
          points: [
            { uk: "Насос, полив, холодильник, освітлення", en: "Pump, watering, fridge, lighting" },
            { uk: "Влітку станція перекриває споживання з запасом", en: "In summer the plant covers the use with room to spare" },
            { uk: "Накопичувач ≈ 5 кВт·год — за бажанням", en: "A ≈ 5 kWh battery if you want one" },
          ],
          image: { src: "/images/cec/rishennya/dacha/dacha-4.avif", width: 960, height: 1150, alt: { uk: "Сонячні панелі на даху з профнастилу на дачі", en: "Solar panels on a metal-sheet roof of a country house" } },
        },
        {
          kw: 8,
          popular: true,
          label: { uk: "Літо й вихідні", en: "Summer and weekends" },
          title: { uk: "Дача, де живете все літо і на вихідних", en: "You stay all summer and at weekends" },
          points: [
            { uk: "Плюс кондиціонер, бойлер і свердловина", en: "Plus the air conditioner, water heater and well pump" },
            { uk: "Гібридний інвертор тримає дачу під час відключень", en: "A hybrid inverter keeps the house running through outages" },
            { uk: "Накопичувач ≈ 5–16 кВт·год", en: "A ≈ 5–16 kWh battery" },
          ],
          image: { src: "/images/cec/rishennya/dacha/dacha-2.avif", width: 1280, height: 960, alt: { uk: "Сонячні панелі на двох скатах даху заміського будинку", en: "Solar panels on both slopes of a country house roof" } },
        },
        {
          kw: 10,
          label: { uk: "Цілий рік за містом", en: "All year out of town" },
          title: { uk: "Заміський будинок для постійного життя", en: "A house you live in all year" },
          points: [
            { uk: "Усе для дому цілий рік", en: "Everything a home needs, all year" },
            { uk: "Гібридна система з накопичувачем", en: "A hybrid system with a battery" },
            { uk: "З тепловим насосом — дивіться 20 кВт", en: "With a heat pump, look at 20 kW" },
          ],
          image: { src: "/images/cec/rishennya/dacha/dacha-3.avif", width: 740, height: 960, alt: { uk: "Великий масив сонячних панелей на даху приватного будинку", en: "A large solar array on the roof of a private house" } },
        },
      ],
    },
    consumers: {
      title: { uk: "Куди йде енергія на дачі", en: "Where a country house’s energy goes" },
      lead: {
        uk: "Найбільше на дачі споживають насоси, полив, нагрів води й кондиціонер. Більшість цих навантажень припадає на літній день, коли панелі виробляють найбільше, тому енергія йде одразу в справу.",
        en: "Pumps, watering, water heating and air conditioning use the most at a country house. Most of that load falls on a summer day, when the panels produce the most, so the energy is used straight away.",
      },
      items: [
        { icon: "well", name: { uk: "Насос свердловини", en: "Well pump" }, text: { uk: "Вода в будинку й на ділянці, навіть коли немає світла.", en: "Water in the house and the garden, even without grid power." }, tone: "white" },
        { icon: "watering", name: { uk: "Полив", en: "Watering" }, text: { uk: "Насос і автополив працюють у найсонячніші години.", en: "The pump and the sprinklers run in the sunniest hours." }, tone: "sky" },
        { icon: "boiler", name: { uk: "Бойлер", en: "Water heater" }, text: { uk: "Гаряча вода вдень — від сонця, а не з мережі.", en: "Hot water in the daytime from the sun, not the grid." }, tone: "navy" },
        { icon: "climate", name: { uk: "Кондиціонер", en: "Air conditioner" }, text: { uk: "Пік спеки збігається з піком генерації.", en: "The hottest hours match the peak output." }, tone: "white" },
        { icon: "fridge", name: { uk: "Холодильник і морозильна камера", en: "Fridge and freezer" }, text: { uk: "Працюють цілодобово, тож урожай і запаси не зіпсуються.", en: "They run day and night, so the harvest and supplies keep." }, tone: "ink" },
        { icon: "cctv", name: { uk: "Відеонагляд і сигналізація", en: "Cameras and alarm" }, text: { uk: "Дача під охороною й тоді, коли ви в місті.", en: "The house is watched even when you are in town." }, tone: "white" },
        { icon: "lighting", name: { uk: "Освітлення", en: "Lighting" }, text: { uk: "Будинок, двір, альтанка й доріжки.", en: "The house, the yard, the gazebo and the paths." }, tone: "surface" },
        { icon: "heating", name: { uk: "Котел і циркуляційний насос", en: "Boiler and circulation pump" }, text: { uk: "Узимку без них опалення зупиняється разом зі світлом.", en: "In winter heating stops with the power without them." }, tone: "sky" },
      ],
    },
    sizing: {
      kind: "power",
      title: { uk: "Яка СЕС потрібна вашій дачі", en: "What size plant your house needs" },
      lead: {
        uk: "Потужність підбираємо за вашим рахунком: подивіться, скільки кВт·год дача споживає за місяць, і знайдіть свій рядок. Точну систему інженер визначає після огляду даху.",
        en: "We size the plant from your bill: check how many kWh the house uses a month and find your row. An engineer sets the exact system after looking at the roof.",
      },
      rows: [
        { type: { uk: "Сезонна дача", en: "Summer house" }, kw: 5 },
        { type: { uk: "Дача на літо й вихідні", en: "Summer and weekends" }, kw: 8 },
        { type: { uk: "Заміський будинок", en: "All-year house" }, kw: 10 },
        { type: { uk: "Будинок з тепловим насосом", en: "House with a heat pump" }, kw: 20 },
      ],
      factorsTitle: { uk: "Що впливає на генерацію", en: "What changes the output" },
      factors: [
        { uk: "Орієнтація даху", en: "Roof orientation" },
        { uk: "Кут нахилу", en: "Tilt angle" },
        { uk: "Тінь від дерев", en: "Shade from trees" },
        { uk: "Область", en: "Region" },
        { uk: "Сезон, коли ви на дачі", en: "When you are there" },
      ],
    },
    season: {
      kw: 5,
      title: { uk: "Влітку з запасом, узимку менше: як станція живе впродовж року", en: "Plenty in summer, less in winter: a plant through the year" },
      lead: {
        uk: "У червні станція 5 кВт дає ≈ {ses.5.june} кВт·год, у грудні ≈ {ses.5.december} кВт·год, тобто в {ses.5.ratio} разів менше. Для сезонної дачі це зручно: найбільше енергії саме тоді, коли ви там живете.",
        en: "In June a 5 kW plant makes ≈ {ses.5.june} kWh, in December ≈ {ses.5.december} kWh — {ses.5.ratio} times less. That suits a summer house: the most energy comes exactly when you are there.",
      },
      points: [
        { title: { uk: "Літо", en: "Summer" }, text: { uk: "Насос, полив і кондиціонер працюють від сонця. Надлишок іде в накопичувач або в мережу.", en: "The pump, watering and air conditioner run on the sun. The surplus goes to the battery or the grid." } },
        { title: { uk: "Зима, коли дача пустує", en: "Winter, with nobody there" }, text: { uk: "Станція працює сама. З накопичувачем котел, відеонагляд і роутер живляться під час відключень, а стан системи видно в застосунку.", en: "The plant runs on its own. With a battery the boiler, cameras and router keep running through outages, and the app shows how the system is doing." } },
        { title: { uk: "Надлишок — у мережу", en: "Surplus to the grid" }, text: { uk: "Енергію, яку ви не використали, можна продавати за «зеленим тарифом»: для домашніх станцій до 30 кВт. Умови перевіряємо перед оформленням.", en: "Energy you do not use can be sold at the green tariff, for home plants up to 30 kW. We check the terms before you apply." } },
      ],
    },
    plantTypes: {
      title: { uk: "Мережева, гібридна чи автономна", en: "Grid-tied, hybrid or off-grid" },
      lead: {
        uk: "Для дачі з підключенням до мережі радимо гібридну СЕС: вона заощаджує вдень і тримає світло під час відключень. Автономна потрібна лише ділянці без мережі.",
        en: "For a house with a grid connection we recommend a hybrid plant: it saves in the daytime and keeps the lights on during outages. Off-grid is only for a plot without a connection.",
      },
      rows: [
        {
          id: "outage",
          label: { uk: "Світло під час відключень", en: "Power during outages" },
          cells: {
            grid: { status: "bad", text: { uk: "вимикається разом з мережею", en: "switches off with the grid" } },
            hybrid: { status: "good", text: { uk: "переходить на накопичувач автоматично", en: "switches to the battery automatically" } },
            off: { status: "good", text: { uk: "мережі немає, працює завжди", en: "no grid, always running" } },
          },
        },
        {
          id: "export",
          label: { uk: "Продаж надлишку («зелений тариф»)", en: "Selling the surplus (green tariff)" },
          cells: {
            grid: { status: "good", text: { uk: "так", en: "yes" } },
            hybrid: { status: "good", text: { uk: "так", en: "yes" } },
            off: { status: "bad", text: { uk: "ні", en: "no" } },
          },
        },
        {
          id: "winter",
          label: { uk: "Взимку, коли сонця мало", en: "In winter, with little sun" },
          cells: {
            grid: { status: "good", text: { uk: "добирає з мережі", en: "takes the rest from the grid" } },
            hybrid: { status: "good", text: { uk: "добирає з мережі", en: "takes the rest from the grid" } },
            off: { status: "limited", text: { uk: "потрібен більший накопичувач або генератор", en: "needs a bigger battery or a generator" } },
          },
        },
        {
          id: "fits",
          label: { uk: "Для якої дачі", en: "Which house" },
          cells: {
            grid: { text: { uk: "сезонна, де відключення не страшні", en: "a summer house where outages do not matter" } },
            hybrid: { text: { uk: "більшість дач з мережею", en: "most houses with a grid connection" } },
            off: { text: { uk: "ділянка без підключення до мережі", en: "a plot without a grid connection" } },
          },
        },
      ],
    },
    backup: {
      title: { uk: "Дача зі світлом і водою під час відключень", en: "Power and water at the house during outages" },
      lead: {
        uk: "Коли діють графіки погодинних відключень, гібридна СЕС з накопичувачем автоматично перемикає дачу на батарею: вода зі свердловини, холодильник і котел працюють далі. Мережева СЕС під час відключення вимикається.",
        en: "During rolling blackouts a hybrid plant with a battery switches the house to the battery automatically: water from the well, the fridge and the boiler keep working. A grid-tied plant switches off during an outage.",
      },
      priorities: [
        { icon: "well", label: { uk: "Насос свердловини", en: "Well pump" } },
        { icon: "fridge", label: { uk: "Холодильник", en: "Fridge" } },
        { icon: "heating", label: { uk: "Котел і циркуляційний насос", en: "Boiler and circulation pump" } },
        { icon: "cctv", label: { uk: "Відеонагляд", en: "Cameras" } },
        { icon: "router", label: { uk: "Роутер", en: "Router" } },
        { icon: "lighting", label: { uk: "Освітлення", en: "Lighting" } },
      ],
      modes: [
        { title: { uk: "Власне споживання", en: "Self-consumption" }, text: { uk: "Уся генерація йде на потреби дачі вдень.", en: "All the output covers the house’s daytime needs." } },
        { title: { uk: "«Зелений тариф»", en: "Green tariff" }, text: { uk: "Надлишок продається в мережу за «зеленим тарифом».", en: "The surplus is sold to the grid at the green tariff." } },
        { title: { uk: "Гібридний", en: "Hybrid" }, text: { uk: "Під час відключення дача автоматично переходить на накопичувач.", en: "During an outage the house switches to the battery automatically." }, highlight: true },
      ],
      productsTitle: { uk: "Накопичувачі для дачі", en: "Batteries for a country house" },
      products: ["svitHome", "svitPlus5000"],
      note: { uk: "Ставимо також Deye, Victron, Huawei — під ваш бюджет.", en: "We also install Deye, Victron and Huawei to fit your budget." },
    },
    roofs: {
      title: { uk: "Ставимо панелі на будь-який дах", en: "Panels on any roof" },
      lead: {
        uk: "Металочерепиця, керамічна черепиця, профнастил чи плоский дах: кріплення підбираємо під покрівлю, щоб не порушити гідроізоляцію. Якщо дах у тіні чи замалий, ставимо панелі на землі на ділянці.",
        en: "Metal tiles, clay tiles, metal sheet or a flat roof: we pick the mounting for the roof so the waterproofing stays intact. If the roof is shaded or too small, we put the panels on the ground.",
      },
      types: [
        { uk: "Металочерепиця", en: "Metal tiles" },
        { uk: "Керамічна черепиця", en: "Clay tiles" },
        { uk: "Профнастил", en: "Metal sheet" },
        { uk: "Плоский дах з кутом нахилу", en: "Flat roof with tilted frames" },
        { uk: "Наземні конструкції", en: "Ground mounts" },
      ],
      photos: [
        { src: "/images/cec/rishennya/dacha/dacha-4.avif", width: 960, height: 1150, alt: { uk: "Панелі на кронштейнах із кутом нахилу на даху з профнастилу", en: "Panels on tilted brackets on a metal-sheet roof" }, caption: { uk: "Профнастил, панелі під кутом", en: "Metal sheet, tilted panels" } },
        { src: "/images/cec/rishennya/dacha/dacha-2.avif", width: 1280, height: 960, alt: { uk: "Панелі на двох скатах даху з металочерепиці", en: "Panels on two slopes of a metal-tile roof" }, caption: { uk: "Металочерепиця, два скати", en: "Metal tiles, two slopes" } },
        { src: "/images/cec/rishennya/dacha/dacha-3.avif", width: 740, height: 960, alt: { uk: "Масив панелей на даху з червоної черепиці", en: "A panel array on a red tile roof" }, caption: { uk: "Черепиця", en: "Tiles" } },
        { src: "/images/cec/rishennya/dacha/hero-1010.avif", width: 1010, height: 568, alt: { uk: "Монтаж сонячних панелей на даху", en: "Installing solar panels on a roof" }, caption: { uk: "Монтаж на черепиці", en: "Installing on tiles" } },
      ],
    },
    build: {
      title: { uk: "Що входить у СЕС і як ми її будуємо", en: "What’s in the plant and how we build it" },
      lead: {
        uk: "Станція складається зі стандартних вузлів. Ви погоджуєте проєкт і кошторис, а все інше робимо ми: від огляду даху до запуску й налаштування застосунку.",
        en: "The plant is made of standard components. You approve the design and the estimate; we do the rest, from the roof survey to start-up and setting up the app.",
      },
      components: [
        { icon: "panels", label: { uk: "Сонячні панелі", en: "Solar panels" } },
        { icon: "inverter", label: { uk: "Інвертор гібридний або мережевий", en: "Hybrid or grid-tied inverter" } },
        { icon: "mounting", label: { uk: "Кріплення під вашу покрівлю", en: "Mounting for your roof" } },
        { icon: "cables", label: { uk: "Кабельні лінії", en: "Cabling" } },
        { icon: "protection", label: { uk: "Захисна автоматика", en: "Protection devices" } },
        { icon: "monitoring", label: { uk: "Моніторинг у застосунку", en: "Monitoring in an app" } },
        { icon: "battery", label: { uk: "Накопичувач — за потреби", en: "Battery, if needed" } },
      ],
      steps: [
        { title: { uk: "Заявка й попередній розрахунок", en: "Request and first estimate" }, text: { uk: "Дивимося на ваш рахунок і на те, коли ви буваєте на дачі.", en: "We look at your bill and at when you are at the house." } },
        { title: { uk: "Огляд даху", en: "Roof survey" }, text: { uk: "Інженер перевіряє покрівлю, тінь і місце під інвертор.", en: "An engineer checks the roof, the shade and a place for the inverter." } },
        // TODO(content): installation time for a country-house plant — add it here once the owner confirms it.
        { title: { uk: "Монтаж", en: "Installation" }, text: { uk: "Ставимо кріплення, панелі, інвертор і автоматику.", en: "We fit the mounting, panels, inverter and protection." } },
        { title: { uk: "Запуск і застосунок", en: "Start-up and the app" }, text: { uk: "Запускаємо станцію й показуємо, як стежити за нею з телефону.", en: "We start the plant and show you how to follow it on your phone." } },
      ],
      image: { src: "/images/cec/rishennya/dacha/dacha-3.avif", width: 740, height: 960, alt: { uk: "Сонячні панелі на даху приватного будинку", en: "Solar panels on the roof of a private house" } },
      mediaLabel: { uk: "Фото СЕС на даху дачі", en: "Photo of a solar plant on a country house" },
    },
    projectSegment: "house",
    faq: {
      title: { uk: "Питання про сонячні панелі на дачу", en: "Questions about solar for a country house" },
      lead: { uk: "Про сезонну дачу, зиму, відключення, «зелений тариф» і дах.", en: "About summer use, winter, outages, the green tariff and the roof." },
      links: [
        { label: { uk: "Сонячні електростанції", en: "Solar power plants" }, href: routes.services.turnkeySes },
        { label: { uk: "Калькулятор окупності СЕС", en: "Solar payback calculator" }, href: routes.calculators.sesPayback },
        { label: { uk: "Резервне живлення", en: "Backup power" }, href: routes.backup.hub },
      ],
    },
    lead: {
      title: { uk: "Розрахуємо СЕС для вашої дачі", en: "We’ll size a plant for your house" },
      text: {
        uk: "Залиште телефон — менеджер зателефонує, уточнить, коли ви буваєте на дачі, і підготує конфігурацію з вартістю під ключ.",
        en: "Leave your number: a manager will call, ask when you are at the house and prepare a configuration with a turnkey price.",
      },
      comment: { uk: "Буваєте на дачі взимку? Є свердловина чи котел? Тип даху", en: "Are you there in winter? A well or a boiler? Roof type" },
      objectType: "house",
      objectTypes: ["house", "apartment", "business", "other"],
    },
    power: { title: { uk: "СЕС для дачі за потужністю", en: "Country-house plants by size" }, kws: [5, 6, 8, 10, 20] },
  },
];

/** Ukrainian path of a niche page, e.g. "/rishennya/ses-dlya-gotelyu/" (URL kept from init.energy). */
export function solutionPath(page: SolutionPage): string {
  return toPath(slugs.solutions.hub, page.slug);
}

export function solutionPageBySlug(slug: string): SolutionPage | undefined {
  return solutionPages.find((page) => page.slug === slug);
}
