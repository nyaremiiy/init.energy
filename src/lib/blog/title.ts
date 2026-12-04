/**
 * Title tag of a blog page, at most 60 characters: the article title with the brand suffix when it fits,
 * otherwise the title alone, cut at a word with «…» if even that is longer.
 */
export const maxTitleLength = 60;

export function blogTitle(title: string, suffix: string): string {
  const length = (text: string) => [...text].length;
  if (length(title + suffix) <= maxTitleLength) return title + suffix;
  if (length(title) <= maxTitleLength) return title;
  const words = title.split(" ");
  let cut = "";
  for (const word of words) {
    const next = cut ? `${cut} ${word}` : word;
    if (length(next) + 1 > maxTitleLength) break;
    cut = next;
  }
  return `${cut.replace(/[,:;—–-]+$/, "").trimEnd()}…`;
}
