import { localizePath, type Locale } from "@/i18n/config";

import { blogRoot } from "./blog-index";

// Single source of URL slugs. Build paths with `toPath`, never hardcode them in JSX.
// Page structure mirrors https://init.energy (see docs/ai/CONTEXT.md).
export const slugs = {
  // TODO(content): catalog page with all SVIT products — planned, not built yet.
  catalog: "svit",
  // TODO(content): about page — planned by the owner, not built yet.
  about: "pro-nas",
  // TODO(content): projects archive and individual case pages are planned.
  projects: "proekty",
  // TODO(content): privacy policy page is planned, not built yet.
  privacy: "polityka-konfidentsiinosti",
  cookies: "polityka-cookie",
  // TODO(content): terms page is planned, not built yet.
  terms: "umovy-vykorystannya",
  products: {
    svit600: "svit-600",
    svitPlus5000: "svit-plus-5000",
    svitPlus16000: "svit-plus-16000",
    svitHome: "svit-home",
    lithiumvalley: "bess",
  },
  services: {
    turnkeySes: "cec",
    // TODO(content): solar plant pages per segment are planned, not built yet.
    house: "dlya-domu",
    business: "dlya-biznesu",
  },
  backup: {
    hub: "rezervne-zhyvlennya",
    apartment: "dlya-kvartyry",
    house: "dlya-budynku",
    business: "dlya-biznesu",
  },
  /** Niche solar pages: /rishennya/{slug}/, URLs kept from init.energy (data: `solutionPages` in content/solutions.ts). */
  solutions: {
    hub: "rishennya",
    hotel: "ses-dlya-gotelyu",
  },
  calculators: { hub: "kalkulyator", sesPayback: "okupnist-ses" },
} as const;

/** Home page section anchors. */
export const anchors = {
  solutions: "solutions",
  aboutUs: "about-us",
  products: "products",
  /** Comparison table under the product tabs. */
  compare: "compare",
  projects: "projects",
  calculator: "calculator",
  faq: "faq",
  contacts: "contacts",
  // Product pages.
  advantages: "advantages",
  composition: "composition",
  inside: "inside",
  configurations: "configurations",
  ports: "ports",
  runtime: "runtime",
  specs: "specs",
  scaling: "scaling",
  applications: "applications",
  process: "process",
  sesSegments: "ses-segments",
  sesTypes: "ses-types",
  sesHybrid: "ses-hybrid",
  sesSteps: "ses-steps",
  // Niche solar pages (/rishennya/{slug}/).
  nicheFacts: "facts",
  nicheConsumers: "consumers",
  nicheSizing: "sizing",
  nicheBackup: "backup",
  nicheBuild: "build",
  sesYield: "ses-yield",
  sesMethod: "ses-method",
  // Solar by region: the section on /cec/ and the region pages (/cec/{region}/).
  sesRegions: "ses-regions",
  regionYield: "region-yield",
  // Solar plant by power (/cec/5-kvt/ …).
  powerFigures: "power-figures",
  powerCompare: "power-compare",
  powerYield: "power-yield",
  powerRegions: "power-regions",
  powerTurnkey: "power-turnkey",
  powerTypes: "power-types",
  powerOutage: "power-outage",
  // Backup power hub (/rezervne-zhyvlennya/).
  backupSegments: "backup-segments",
  backupHow: "backup-how",
  backupEquipment: "backup-equipment",
  backupRuntime: "backup-runtime",
  backupRegions: "backup-regions",
  /** Backup region pages: «Підберемо найкраще рішення». */
  backupChoice: "backup-choice",
  backupCompare: "backup-compare",
  backupSteps: "backup-steps",
} as const;

export function toPath(...segments: string[]): string {
  return segments.length ? `/${segments.join("/")}/` : "/";
}

export function toAnchor(anchor: string): string {
  return `${toPath()}#${anchor}`;
}

export const routes = {
  home: toPath(),
  /** Internal screen used by proxy while maintenance mode is enabled. */
  maintenance: toPath("maintenance"),
  catalog: toPath(slugs.catalog),
  about: toPath(slugs.about),
  projects: toPath(slugs.projects),
  privacy: toPath(slugs.privacy),
  cookies: toPath(slugs.cookies),
  /** Blog: /blog/ and /blog/{slug}/ (articles — src/content/blog/*.md). */
  blog: blogRoot,
  terms: toPath(slugs.terms),
  /** Rewrite target for planned pages (src/proxy.ts); not linked, never indexed. */
  inProgress: toPath("v-rozrobtsi"),
  /** Rewrite target for unknown URLs in both languages (src/proxy.ts); not linked, never indexed. */
  notFound: toPath("ne-znaideno"),
  products: {
    svit600: toPath(slugs.products.svit600),
    svitPlus5000: toPath(slugs.products.svitPlus5000),
    svitPlus16000: toPath(slugs.products.svitPlus16000),
    svitHome: toPath(slugs.products.svitHome),
    lithiumvalley: toPath(slugs.products.lithiumvalley),
  },
  services: {
    turnkeySes: toPath(slugs.services.turnkeySes),
    house: toPath(slugs.services.turnkeySes, slugs.services.house),
    business: toPath(slugs.services.turnkeySes, slugs.services.business),
  },
  backup: {
    hub: toPath(slugs.backup.hub),
    apartment: toPath(slugs.backup.hub, slugs.backup.apartment),
    house: toPath(slugs.backup.hub, slugs.backup.house),
    business: toPath(slugs.backup.hub, slugs.backup.business),
  },
  solutions: {
    hotel: toPath(slugs.solutions.hub, slugs.solutions.hotel),
  },
  calculators: {
    sesPayback: toPath(slugs.calculators.hub, slugs.calculators.sesPayback),
  },
  sections: {
    solutions: toAnchor(anchors.solutions),
    aboutUs: toAnchor(anchors.aboutUs),
    projects: toAnchor(anchors.projects),
    products: toAnchor(anchors.products),
    calculator: toAnchor(anchors.calculator),
    faq: toAnchor(anchors.faq),
    contacts: toAnchor(anchors.contacts),
  },
} as const;

/**
 * Pages that are linked from the site but not built yet. They render the
 * «page in progress» screen (still a 404 with noindex) instead of a bare 404.
 * Remove a path from here when its page is created.
 */
export const plannedPaths: readonly string[] = [
  routes.catalog,
  routes.about,
  routes.projects,
  routes.privacy,
  routes.terms,
  routes.backup.apartment,
  routes.backup.house,
  routes.backup.business,
  routes.services.house,
  routes.services.business,
];

/**
 * A home-page anchor in a locale: "/#contacts" on Ukrainian pages,
 * "/en/#contacts" on English ones.
 */
export function sectionHref(anchor: string, locale: Locale): string {
  return localizePath(toAnchor(anchor), locale);
}
