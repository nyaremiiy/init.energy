import { Container } from "@/components/layout/container";
import { Heading } from "@/components/ui/heading";
import { PillLink } from "@/components/ui/pill-link";
import { sesPowerPages, sesPowerPath } from "@/content/ses-power";
import { localizePath, type Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { format } from "@/lib/messages";
import { formatPower } from "@/lib/ses-power-copy";

/**
 * A row of pills to power pages (content/ses-power.ts) under a heading, with a
 * line above — «Інші потужності СЕС» on the power pages, «СЕС для бізнесу з
 * BESS» on /bess/, the hotel sizes on the hotel page. Nothing without pages.
 */
export function PowerPills({ id, title, kws, locale }: { id: string; title: string; kws: readonly number[]; locale: Locale }) {
  const pages = sesPowerPages.filter((page) => kws.includes(page.kw)).toSorted((a, b) => a.kw - b.kw);
  if (pages.length === 0) return null;
  const t = getMessages().sesPower.others;

  return (
    <section aria-labelledby={id} className="pt-section-sm lg:pt-section">
      <Container>
        <div className="grid grid-cols-1 gap-6 border-t border-line pt-section-sm lg:grid-cols-12 lg:gap-16 lg:pt-section-head">
          <Heading as="h2" size="h3" weight="semibold" id={id} className="text-ink lg:col-span-4">
            {title}
          </Heading>
          <nav aria-label={title} className="flex flex-wrap gap-2 lg:col-span-8">
            {pages.map((page) => (
              <PillLink key={page.slug} href={localizePath(sesPowerPath(page), locale)} size="compact">
                {format(t.item, { power: formatPower(page.kw, locale) })}
              </PillLink>
            ))}
          </nav>
        </div>
      </Container>
    </section>
  );
}

/** «Інші потужності СЕС»: pills to the other power pages; nothing while this is the only one. */
export function PowerOthers({ kw, locale }: { kw: number; locale: Locale }) {
  const t = getMessages().sesPower.others;
  const kws = sesPowerPages.map((page) => page.kw).filter((item) => item !== kw);
  return <PowerPills id="power-others-title" title={t.title} kws={kws} locale={locale} />;
}
