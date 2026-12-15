import Image from "next/image";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { SectionWatermark } from "@/components/ui/section-watermark";
import { anchors } from "@/content/routes";
import type { SolutionPage } from "@/content/solutions";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";

const titleId = "niche-roofs-title";

/** Gallery cells on lg: one large photo on the left over two rows, two small and one wide on the right. */
const cellClasses = ["lg:col-span-6 lg:row-span-2", "lg:col-span-3", "lg:col-span-3", "lg:col-span-6"];

/**
 * «Ставимо панелі на будь-який дах»: roof types as plain labels (not links) and a gallery
 * with a caption pill on each photo. Phones: the photos one under another, 4:3.
 */
export function NicheRoofs({ roofs, locale }: { roofs: NonNullable<SolutionPage["roofs"]>; locale: Locale }) {
  const t = getMessages().nichePage;

  return (
    <section id={anchors.nicheRoofs} aria-labelledby={titleId} className="relative scroll-mt-28 overflow-hidden pt-section-sm lg:pt-section">
      <SectionWatermark text="ROOFS" side="right" />
      <Container className="relative flex flex-col gap-section-head-sm lg:gap-section-head">
        <Reveal>
          <SectionHeader eyebrow={t.eyebrows.roofs} title={roofs.title[locale]} titleId={titleId} lead={roofs.lead[locale]} />
        </Reveal>
        <Reveal>
          <ul aria-label={t.roofs.typesLabel} className="flex flex-wrap gap-2">
            {roofs.types.map((type) => (
              <li key={type.en} className="inline-flex h-10 items-center rounded-full border border-line px-4 text-small font-medium text-ink sm:h-11 sm:px-5">
                {type[locale]}
              </li>
            ))}
          </ul>
        </Reveal>
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:aspect-2/1 lg:grid-cols-12 lg:grid-rows-2">
          {roofs.photos.map((photo, index) => (
            <li key={photo.caption.en} className={`relative aspect-4/3 overflow-clip rounded-card lg:aspect-auto ${cellClasses[index] ?? "lg:col-span-6"}`}>
              <Reveal delay={(index % 2) * 0.08} className="absolute inset-0">
                <figure className="group absolute inset-0">
                  <Image
                    src={photo.src}
                    alt={photo.alt[locale]}
                    fill
                    sizes={index === 0 || index === 3 ? "(min-width: 1024px) 50vw, (min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 768px) 50vw, 100vw"}
                    className="object-cover transition-transform duration-700 ease-tech motion-safe:group-hover:scale-103"
                  />
                  <figcaption className="absolute bottom-4 left-4 rounded-full bg-white px-3 py-1.5 text-small font-medium text-ink">{photo.caption[locale]}</figcaption>
                </figure>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
