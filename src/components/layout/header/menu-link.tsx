import { ArrowUpRight } from "lucide-react";

import type { NavMenuLink } from "./header-data";
import { NavLink } from "./nav-link";

/**
 * One item of the light menus (desktop panel and mobile menu): name, a short
 * caption and a muted arrow on the right (or the product capacity before it).
 * Hover / keyboard focus: `surface` background, ink arrow shifted by 2 px.
 */
/**
 * `tight` (mobile menu): 8 px side padding, so the hover background never bleeds past the 8 px page gutter.
 * `dense` (the plant sizes menu, up to 10 rows a column): the power and its caption on one line,
 * 40 px rows, so the three-column panel fits a 1280 × 720 screen (owner, 2026-12-02).
 */
export function MenuLink({ link, onNavigate, tight = false, dense = false }: { link: NavMenuLink; onNavigate?: () => void; tight?: boolean; dense?: boolean }) {
  return (
    <NavLink
      href={link.href}
      onClick={onNavigate}
      className={`group/link flex ${dense ? "min-h-10 items-center py-2" : "min-h-11 items-start py-2.5"} gap-3 rounded-tile ${tight ? "px-2" : "px-3"} transition-colors duration-150 ease-tech hover:bg-surface focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink active:bg-surface`}
    >
      <span className={`flex min-w-0 flex-1 ${dense ? "flex-row items-baseline justify-between gap-3" : "flex-col gap-0.5"}`}>
        <span className="text-body leading-snug font-semibold whitespace-nowrap text-ink">{link.label}</span>
        <span className={`text-caption text-muted ${dense ? "whitespace-nowrap" : ""}`}>{link.description}</span>
      </span>
      {link.meta ? <span className="pt-0.5 text-small whitespace-nowrap text-muted tabular-nums">{link.meta}</span> : null}
      <ArrowUpRight
        aria-hidden
        className={`${dense ? "" : "mt-1"} size-4 shrink-0 text-faint transition duration-150 ease-tech group-hover/link:text-ink group-focus-visible/link:text-ink motion-safe:group-hover/link:translate-x-0.5 motion-safe:group-hover/link:-translate-y-0.5`}
      />
    </NavLink>
  );
}
