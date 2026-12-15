/**
 * Locales of the site. Ukrainian lives at the domain root (no /uk/ prefix),
 * English under /en/. Only pages listed in `localizedPaths` have an English
 * version; everything else stays Ukrainian-only.
 */
import { blogArticlePath, blogHasEnglish, blogIndex, blogRoot } from "@/content/blog-index";
import { backupRegionPaths, regionPaths } from "@/content/insolation";
import { sesPowerPaths } from "@/content/ses-power";

export const locales = ["uk", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "uk";

/** Text in every locale (content files). */
export type Localized = Record<Locale, string>;

export const htmlLang: Record<Locale, string> = { uk: "uk", en: "en" };
export const ogLocale: Record<Locale, string> = { uk: "uk_UA", en: "en_US" };

/** Prefix for a locale: "" for Ukrainian (root), "/en" for English. */
export const localePrefix: Record<Locale, string> = { uk: "", en: "/en" };

/** Paths (with trailing slash) that exist in English: static pages and every region page (/cec/{region}/, /rezervne-zhyvlennya/{region}/). */
const staticLocalizedPaths = [
  "/",
  "/svit-600/",
  "/svit-plus-5000/",
  "/svit-home/",
  "/svit-plus-16000/",
  "/cec/",
  "/bess/",
  "/kalkulyator/okupnist-ses/",
  "/rishennya/ses-dlya-gotelyu/",
  "/rishennya/ses-dlya-dachi/",
  "/rezervne-zhyvlennya/",
  "/polityka-cookie/",
] as const;

/** Blog: /blog/ and the articles that have an English file ({slug}.en.md). */
const englishBlogPaths = blogHasEnglish
  ? [blogRoot, ...blogIndex.filter((entry) => entry.en).map((entry) => blogArticlePath(entry.slug))]
  : [];

export const localizedPaths: readonly string[] = [...staticLocalizedPaths, ...regionPaths, ...backupRegionPaths, ...sesPowerPaths, ...englishBlogPaths];

/**
 * Pages that exist only in Ukrainian: blog articles without an English file (and /blog/ itself while
 * no article has one). The one exception to «every page in both languages» (owner, 2026-12-04).
 */
export const ukrainianOnlyPaths: readonly string[] = [
  ...(blogHasEnglish ? [] : [blogRoot]),
  ...blogIndex.filter((entry) => !entry.en).map((entry) => blogArticlePath(entry.slug)),
];

/** Every public page of the site (its Ukrainian path). */
export function isKnownPath(path: string): boolean {
  return hasEnglish(path) || ukrainianOnlyPaths.includes(path);
}

export function hasEnglish(path: string): boolean {
  return localizedPaths.includes(path);
}

/**
 * The URL of `path` in `locale`. Paths without an English version stay on
 * the Ukrainian URL, so links never lead to a 404.
 */
export function localizePath(path: string, locale: Locale): string {
  if (locale === defaultLocale) return path;
  const [pathname, hash] = path.split("#");
  if (!hasEnglish(pathname)) return path;
  const localized = `${localePrefix[locale]}${pathname}`;
  return hash === undefined ? localized : `${localized}#${hash}`;
}
