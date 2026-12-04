import type { Localized } from "@/i18n/config";

/**
 * Blog authors: the `author` field of an article (src/content/blog/*.md) is one of these ids.
 * An article with `author: TODO` shows the neutral «Інженер INIT ENERGY» (messages.blog.authorFallback).
 * TODO(content): add the engineers who sign the articles (name, role, what they do).
 */
export type Author = {
  id: string;
  name: Localized;
  role: Localized;
  /** One short phrase: what the author works on. */
  about: Localized;
};

export const authors: Author[] = [];

export const authorIds: string[] = authors.map((author) => author.id);

export function authorById(id: string): Author | undefined {
  return authors.find((author) => author.id === id);
}
