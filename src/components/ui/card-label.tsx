import type { LucideIcon } from "lucide-react";
import type { ComponentPropsWithoutRef } from "react";

type CardLabelTone = "light" | "dark";

type CardLabelProps = {
  /** "light" — dark outline on light cards; "dark" — light outline on dark cards or photos. */
  tone?: CardLabelTone;
  /** Turn the label light when the parent card is hovered (cards that go dark on hover). */
  hoverInverse?: boolean;
  /** Segment icon shown before the text. */
  icon?: LucideIcon;
  /** Let a long label break into lines (narrow cards); one line by default. */
  wrap?: boolean;
} & ComponentPropsWithoutRef<"span">;

const toneClasses: Record<CardLabelTone, string> = {
  light: "border-line text-muted",
  dark: "border-line-dark text-muted-dark",
};

/** Pill label for cards: same look as the filter chips on the site. */
export function CardLabel({
  tone = "light",
  hoverInverse = false,
  icon: Icon,
  wrap = false,
  className,
  children,
  ...props
}: CardLabelProps) {
  const hover = hoverInverse
    ? "group-hover:border-line-dark group-hover:text-muted-dark"
    : "";

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 self-start rounded-full border px-2.5 py-1 text-caption font-medium sm:px-3 sm:text-small ${wrap ? "" : "whitespace-nowrap"} transition-colors duration-200 ease-tech ${toneClasses[tone]} ${hover} ${className ?? ""}`}
      {...props}
    >
      {Icon ? <Icon aria-hidden className="size-4 shrink-0" /> : null}
      {children}
    </span>
  );
}
