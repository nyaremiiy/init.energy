import { ArrowUpRight, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { ArrowLink } from "./arrow-link";
import { CapacityScale } from "./capacity-scale";
import { CardLabel } from "./card-label";
import { Heading } from "./heading";

type SolutionPhotoCardProps = {
  segment: string;
  segmentIcon: LucideIcon;
  image: { src: string; alt: string };
  capacity: { value: string; unit: string };
  capacityLabel: string;
  /** Position on the shared line-up scale (0–1); `to` draws a range. */
  scale: { from: number; to?: number };
  scaleTicks: Array<{ position: number; label: string }>;
  title: string;
  description: string;
  loads: Array<{ icon: LucideIcon; label: string }>;
  recommendLabel: string;
  links: Array<{ label: string; spec?: string; href: string }>;
  navLabel: string;
  ctaLabel: string;
  ctaHref: string;
};

/**
 * Home «Що вам потрібно живити?» card: a framed photo on top, then the segment, title,
 * capacity on the shared line-up scale (the dot moves right from apartment to business),
 * what it powers, recommended products and one text CTA. Light `surface` card,
 * everything visible without hover. Server Component.
 */
export function SolutionPhotoCard({
  segment,
  segmentIcon,
  image,
  capacity,
  capacityLabel,
  scale,
  scaleTicks,
  title,
  description,
  loads,
  recommendLabel,
  links,
  navLabel,
  ctaLabel,
  ctaHref,
}: SolutionPhotoCardProps) {
  return (
    /* On lg the card is a subgrid of the row (5 tracks), so capacity, loads and products line up across the three cards. */
    <article className="group grid overflow-clip rounded-card bg-surface lg:row-span-5 lg:grid-rows-subgrid">
      <div className="relative aspect-3/2 overflow-clip">
        <Image
          src={image.src}
          alt={image.alt}
          fill
          sizes="(min-width: 1024px) 33vw, 100vw"
          quality={90}
          className="object-cover transition-transform duration-700 ease-tech motion-safe:group-hover:scale-103"
        />
      </div>

      <div className="flex flex-col px-card-sm pt-card-sm lg:px-card lg:pt-card">
        <CardLabel icon={segmentIcon}>{segment}</CardLabel>
        <Heading as="h3" size="h3" className="mt-4">
          {title}
        </Heading>
        <p className="mt-2 text-body text-muted">{description}</p>
      </div>

      <div className="px-card-sm pt-8 lg:px-card">
        <p className="flex flex-wrap items-baseline gap-x-2 whitespace-nowrap">
          <span className="font-heading text-number-sm font-light tracking-tight tabular-nums">{capacity.value}</span>
          <span className="font-heading text-lead font-light">{capacity.unit}</span>
        </p>
        <p className="mt-1 text-small text-muted">{capacityLabel}</p>
        <CapacityScale from={scale.from} to={scale.to} ticks={scaleTicks} className="mt-4" />
      </div>

      <div className="px-card-sm pt-6 lg:px-card">
        <ul className="flex flex-wrap gap-x-5 gap-y-3 border-t border-line pt-6">
          {loads.map(({ icon: Icon, label }) => (
            <li key={label} className="flex items-center gap-2 text-small whitespace-nowrap">
              <Icon aria-hidden className="size-4.5 shrink-0 text-muted" strokeWidth={1.7} />
              {label}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col px-card-sm pt-8 pb-card-sm lg:px-card lg:pb-card">
        <p className="text-small text-muted">{recommendLabel}</p>
        <nav aria-label={navLabel} className="mt-2">
          <ul>
            {links.map((link) => (
              <li key={link.href} className="border-t border-line">
                <Link
                  href={link.href}
                  className="group/row flex min-h-11 min-w-0 items-center gap-2 py-3 text-body font-semibold focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ink"
                >
                  {/* Name and capacity never break inside; if both don't fit, the capacity moves under the name. */}
                  <span className="flex min-w-0 flex-1 flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                    <span className="leading-tight whitespace-nowrap">{link.label}</span>
                    {link.spec ? (
                      <span className="text-small font-normal whitespace-nowrap text-muted tabular-nums transition-colors duration-200 group-hover/row:text-ink">
                        {link.spec}
                      </span>
                    ) : null}
                  </span>
                  <ArrowUpRight
                    aria-hidden
                    className="size-4 shrink-0 transition-transform duration-200 motion-safe:group-hover/row:translate-x-0.5 motion-safe:group-hover/row:-translate-y-0.5"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-auto border-t border-line pt-6">
          <ArrowLink href={ctaHref}>{ctaLabel}</ArrowLink>
        </div>
      </div>
    </article>
  );
}
