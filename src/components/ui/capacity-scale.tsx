/**
 * Line-up capacity scale (logarithmic, 0,87–1 044 kWh — see lib/capacity-scale.ts):
 * a dot, or a segment for a range. Decorative — the numbers are always in the text next to it.
 * `ticks` adds reference marks under the line (1 kWh · 10 · 100 · 1 000).
 */
export function CapacityScale({
  from,
  to,
  ticks,
  className,
}: {
  from: number;
  to?: number;
  ticks?: Array<{ position: number; label: string; unit?: string }>;
  className?: string;
}) {
  const left = `${from * 100}%`;
  return (
    <span aria-hidden className={`@container relative block w-full ${ticks ? "h-8" : "mt-2 h-3"} ${className ?? ""}`}>
      <span className="absolute inset-x-0 top-1.5 h-px -translate-y-1/2 bg-line" />
      {ticks?.map((tick, index) => {
        // The first label (with the unit) starts at its mark, the last one ends at it: neither runs past the card.
        const first = index === 0;
        const last = index === ticks.length - 1;
        const align = first ? "items-start" : last ? "-translate-x-full items-end" : "-translate-x-1/2 items-center";
        const mark = first ? "-translate-x-1/2" : last ? "translate-x-1/2" : "";
        return (
          <span
            key={tick.label}
            className={`absolute top-0 flex flex-col gap-1.5 ${align}`}
            style={{ left: `${tick.position * 100}%` }}
          >
            <span className={`h-3 w-px bg-line ${mark}`} />
            <span className="text-caption leading-none whitespace-nowrap text-faint tabular-nums">
              {tick.label}
              {/* The unit only where there is room: next to «10» it collides in narrow cards. */}
              {tick.unit ? <span className="hidden @xs:inline"> {tick.unit}</span> : null}
            </span>
          </span>
        );
      })}
      {to !== undefined ? (
        <span className="absolute top-1.5 h-1 -translate-y-1/2 rounded-full bg-accent" style={{ left, width: `${(to - from) * 100}%` }} />
      ) : null}
      <span className="absolute top-1.5 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" style={{ left }} />
      {to !== undefined ? (
        <span className="absolute top-1.5 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent" style={{ left: `${to * 100}%` }} />
      ) : null}
    </span>
  );
}
