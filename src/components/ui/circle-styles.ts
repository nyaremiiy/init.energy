/**
 * Small round action buttons that are not IconButton (their glyph is not one of its icons):
 * the «link to section» button next to article headings (36 px, soft fill) and the share circles
 * (44 px, `line` border, hover — `ink` border; `active` — filled ink, e.g. «Скопійовано»).
 * Same role as `chipClasses`: hand-written rounded buttons outside ui/ are not allowed (lint:tokens).
 */
const circleShape =
  "inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors duration-150 ease-tech focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function circleClasses({ size, active = false }: { size: "xs" | "sm"; active?: boolean }): string {
  if (size === "xs") return `${circleShape} size-9 ${active ? "bg-ink text-white" : "bg-hover text-ink hover:bg-line"}`;
  return `${circleShape} size-11 border ${active ? "border-ink bg-ink text-white" : "border-line text-ink hover:border-ink"}`;
}
