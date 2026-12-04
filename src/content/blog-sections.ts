import type { LeadObjectType } from "@/components/forms/LeadForm";
import type { Localized } from "@/i18n/config";

import { routes } from "./routes";

/**
 * Blog sections: the `section` field of an article. Each section leads to its commercial page (SILO):
 * block «Підберемо систему…» at the end of every article and the lead form's object type.
 * `/nakopychuvachi/` does not exist yet, so batteries lead to the backup power hub.
 */
export type BlogSection = {
  id: "ses" | "rezervne-zhyvlennya" | "nakopychuvachi" | "biznes";
  label: Localized;
  /** Commercial page the article leads to. */
  href: string;
  /** Name of that page in the link. */
  hrefLabel: Localized;
  ctaTitle: Localized;
  ctaText: Localized;
  objectType: LeadObjectType;
};

export const blogSections: BlogSection[] = [
  {
    id: "ses",
    label: { uk: "Сонячні станції", en: "Solar plants" },
    href: routes.services.turnkeySes,
    hrefLabel: { uk: "Сонячні електростанції під ключ", en: "Turnkey solar power plants" },
    ctaTitle: { uk: "Підберемо сонячну станцію під ваш об'єкт", en: "We will size a solar plant for your site" },
    ctaText: {
      uk: "Інженер INIT ENERGY порахує потужність станції за вашим споживанням і областю, підбере панелі, інвертор і батарею під бюджет і змонтує станцію під ключ. Детальніше — на сторінці",
      en: "An INIT ENERGY engineer sizes the plant from your consumption and region, selects panels, an inverter and a battery to fit the budget, and installs it turnkey. More on the page",
    },
    objectType: "house",
  },
  {
    id: "rezervne-zhyvlennya",
    label: { uk: "Резервне живлення", en: "Backup power" },
    href: routes.backup.hub,
    hrefLabel: { uk: "Резервне живлення під ключ", en: "Turnkey backup power" },
    ctaTitle: { uk: "Підберемо резервне живлення під ваш будинок", en: "We will size backup power for your home" },
    ctaText: {
      uk: "Інженер INIT ENERGY порахує потужність ваших приладів, підбере інвертор і батарею під потрібні години й бюджет — власні SVIT або Deye, Victron, Huawei — і змонтує систему. Детальніше — на сторінці",
      en: "An INIT ENERGY engineer adds up your appliances, selects an inverter and a battery for the hours and budget you need — our own SVIT or Deye, Victron, Huawei — and installs the system. More on the page",
    },
    objectType: "house",
  },
  {
    id: "nakopychuvachi",
    label: { uk: "Накопичувачі", en: "Batteries" },
    href: routes.backup.hub,
    hrefLabel: { uk: "Резервне живлення під ключ", en: "Turnkey backup power" },
    ctaTitle: { uk: "Підберемо накопичувач під ваші прилади", en: "We will choose a battery for your appliances" },
    ctaText: {
      uk: "Інженер INIT ENERGY порахує, скільки енергії потрібно на ваше відключення, і підбере накопичувач — від зарядної станції до системи на десятки кВт·год. Детальніше — на сторінці",
      en: "An INIT ENERGY engineer works out how much energy your outage needs and selects a battery — from a portable power station to a system of tens of kWh. More on the page",
    },
    objectType: "house",
  },
  {
    id: "biznes",
    label: { uk: "Бізнес", en: "Business" },
    href: routes.products.lithiumvalley,
    hrefLabel: { uk: "Промислові системи накопичення BESS", en: "Industrial battery energy storage (BESS)" },
    ctaTitle: { uk: "Підберемо систему для вашого підприємства", en: "We will design a system for your business" },
    ctaText: {
      uk: "Інженер INIT ENERGY розбере графік навантаження й обмеження потужності, порахує сонячну станцію й систему накопичення та змонтує їх під ключ. Детальніше — на сторінці",
      en: "An INIT ENERGY engineer reviews your load profile and power limits, sizes the solar plant and the storage system, and installs them turnkey. More on the page",
    },
    objectType: "business",
  },
];

export const blogSectionIds: string[] = blogSections.map((section) => section.id);

export function blogSectionById(id: string): BlogSection {
  const section = blogSections.find((item) => item.id === id);
  if (!section) throw new Error(`Unknown blog section: ${id}`);
  return section;
}
