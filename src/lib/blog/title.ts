/**
 * Title tag of a blog page: the article title with « | INIT ENERGY» when that fits in 60 characters,
 * otherwise the title alone (the parser keeps titles within 60, so it never needs cutting). The H1 is the title.
 */
export const maxTitleLength = 60;

export function blogTitle(title: string, suffix: string): string {
  return [...(title + suffix)].length <= maxTitleLength ? title + suffix : title;
}
