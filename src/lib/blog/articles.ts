import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { authorIds } from "@/content/authors";
import { blogArticlePath } from "@/content/blog-index";
import { blogSectionIds } from "@/content/blog-sections";
import { isKnownPath, localizePath, type Locale } from "@/i18n/config";
import { sesPowerPages } from "@/content/ses-power";
import { formatNumber } from "@/lib/format";
import { fillHours } from "@/lib/product-text";
import { powerFacts } from "@/lib/ses-power-facts";

import { BlogError, parseArticle, readingMinutes, type ParsedArticle } from "./parse";
import { fillSes, type SesValues } from "./placeholders";

/**
 * Blog articles from src/content/blog/*.md, parsed and validated at build time (pages are static).
 * A broken article stops the build with «file:line: what is wrong» (docs/blog.md).
 */
export type Article = ParsedArticle & {
  slug: string;
  locale: Locale;
  /** Path in this locale: /blog/{slug}/ or /en/blog/{slug}/. */
  path: string;
  minutes: number;
};

const blogDir = path.join(process.cwd(), "src/content/blog");
const publicDir = path.join(process.cwd(), "public");

/** `{ses.<kW>.<field>}`: the figures of /cec/{N}-kvt/ (powerFacts), for the sizes that have a page. */
function sesValues(kw: number): SesValues | undefined {
  const page = sesPowerPages.find((item) => item.kw === kw);
  if (!page) return undefined;
  const facts = powerFacts(page);
  return {
    panels: facts.panels,
    area: facts.area,
    year: facts.year,
    month: facts.month,
    june: facts.june,
    december: facts.december,
    fitsLow: facts.fits.low,
    fitsHigh: facts.fits.high,
    least: facts.leastSunny.year,
    most: facts.sunniest.year,
    ratio: facts.ratio,
    savings: facts.savings,
  };
}

const isKnownAsset = (src: string) => existsSync(path.join(publicDir, src.split("?")[0]));

function readAll(): Record<Locale, Article[]> {
  const files = readdirSync(blogDir).filter((file) => file.endsWith(".md"));
  const result: Record<Locale, Article[]> = { uk: [], en: [] };
  // Links to other articles are checked against the files themselves: `next dev` builds BLOG_INDEX
  // (and so isKnownPath) once at start, and an article added later would look like a missing page.
  const articlePaths = new Set(files.filter((file) => !file.endsWith(".en.md")).map((file) => blogArticlePath(file.slice(0, -".md".length))));
  const isKnownLink = (link: string) => isKnownPath(link) || articlePaths.has(link);

  for (const file of files) {
    const locale: Locale = file.endsWith(".en.md") ? "en" : "uk";
    const slug = file.slice(0, -(locale === "en" ? ".en.md" : ".md").length);
    const relative = `src/content/blog/${file}`;
    if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) throw new BlogError(relative, null, "ім'я файлу — slug: латиниця, цифри й дефіси (напр. yak-vybraty-invertor.md)");
    if (locale === "en" && !files.includes(`${slug}.md`)) throw new BlogError(relative, null, `немає української версії ${slug}.md`);

    const parsed = parseArticle(readFileSync(path.join(blogDir, file), "utf8"), relative, {
      locale,
      sections: blogSectionIds,
      authors: authorIds,
      isKnownPath: isKnownLink,
      isKnownAsset,
      fill: (text) => fillSes(fillHours(text, locale), sesValues, (value) => formatNumber(value, locale)),
    });
    result[locale].push({ ...parsed, slug, locale, path: localizePath(blogArticlePath(slug), locale), minutes: readingMinutes(parsed.words) });
  }

  for (const locale of ["uk", "en"] as const) {
    // Newest first.
    result[locale].sort((a, b) => b.meta.published.localeCompare(a.meta.published) || a.slug.localeCompare(b.slug));
    // Two articles must not compete for one search query or share a title.
    const seen = new Map<string, string>();
    for (const article of result[locale]) {
      for (const key of [`title:${article.meta.title.toLowerCase()}`, ...article.meta.queries.map((query) => `query:${query.toLowerCase()}`)]) {
        const other = seen.get(key);
        if (other) throw new BlogError(`src/content/blog/${article.slug}${locale === "en" ? ".en" : ""}.md`, null, `${key.startsWith("title:") ? "title" : "запит"} «${key.slice(key.indexOf(":") + 1)}» уже є в статті ${other}`);
        seen.set(key, article.slug);
      }
    }
  }
  return result;
}

let cache: Record<Locale, Article[]> | null = null;

function all(): Record<Locale, Article[]> {
  // In dev every request re-reads the folder, so edits show up without a restart.
  if (process.env.NODE_ENV !== "production") return readAll();
  cache ??= readAll();
  return cache;
}

/** Articles in a locale, newest first. */
export function getArticles(locale: Locale): Article[] {
  return all()[locale];
}

export function getArticle(slug: string, locale: Locale): Article | undefined {
  return all()[locale].find((article) => article.slug === slug);
}

const warned = new Set<string>();

/**
 * «Читайте також»: the `related` slugs that exist, then the newest articles of the same section, up to 3.
 * Missing `related` slugs are skipped with a build warning (articles planned but not written yet).
 */
export function relatedArticles(article: Article, count = 3): Article[] {
  const articles = getArticles(article.locale);
  const picked: Article[] = [];
  for (const slug of article.meta.related) {
    const found = articles.find((item) => item.slug === slug);
    if (found && found.slug !== article.slug) {
      picked.push(found);
    } else if (!found && !warned.has(`${article.slug}:${slug}`)) {
      warned.add(`${article.slug}:${slug}`);
      console.warn(`[blog] ${article.slug}: related «${slug}» — такої статті ще немає, пропущено`);
    }
  }
  for (const item of articles) {
    if (picked.length >= count) break;
    if (item.slug !== article.slug && item.meta.section === article.meta.section && !picked.includes(item)) picked.push(item);
  }
  return picked.slice(0, count);
}
