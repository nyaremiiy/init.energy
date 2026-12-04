/**
 * Which blog articles exist: one entry per `src/content/blog/{slug}.md`, `en` when `{slug}.en.md` is next to it.
 * The list is read from the folder in next.config.ts and inlined into every bundle (proxy, pages, client)
 * as `BLOG_INDEX`, so a new article file needs no code change. The articles themselves are parsed
 * and validated at build time in lib/blog/articles.ts. Outside Next (node --test) the list is empty.
 */
export type BlogIndexEntry = { slug: string; en: boolean };

export const blogIndex: BlogIndexEntry[] = JSON.parse(process.env.BLOG_INDEX ?? "[]");

/** The blog page: /blog/. */
export const blogRoot = "/blog/";

export function blogArticlePath(slug: string): string {
  return `${blogRoot}${slug}/`;
}

/** The blog has an English version as soon as one article has one. */
export const blogHasEnglish = blogIndex.some((entry) => entry.en);
