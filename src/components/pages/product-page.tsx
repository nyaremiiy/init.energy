import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { ProductAdvantages } from "@/components/product-page/product-advantages";
import { HowToSteps, ProductConfigurations } from "@/components/product-page/product-bess-sections";
import { ProductApplications } from "@/components/product-page/product-applications";
import { ProductComposition } from "@/components/product-page/product-composition";
import { ProductHero } from "@/components/product-page/product-hero";
import { ProductInside } from "@/components/product-page/product-inside";
import { ProductPorts, ProductRuntime } from "@/components/product-page/product-portable";
import { ProductScaling } from "@/components/product-page/product-scaling";
import { ProductSectionNav } from "@/components/product-page/product-section-nav";
import { ProductSpecs } from "@/components/product-page/product-specs";
import { RelatedProducts } from "@/components/product-page/related-products";
import { FaqSection } from "@/components/sections/home/faq-section";
import { RegionLinks } from "@/components/sections/region-links";
import { PowerPills } from "@/components/sections/ses-power/power-others";
import { sesPowerPages } from "@/content/ses-power";
import { BESS_FROM_KW } from "@/lib/calc/ses-power";
import { LeadSection } from "@/components/sections/LeadSection";
import { JsonLd } from "@/components/seo/JsonLd";
import { MediaPlaceholder } from "@/components/ui/media-placeholder";
import { productPageBySlug } from "@/content/product-pages";
import { products } from "@/content/products";
import { anchors, routes, sectionHref, toPath } from "@/content/routes";
import { localizePath } from "@/i18n/config";
import { getMessages } from "@/i18n/server";
import { formatQuantity, type Locale } from "@/lib/format";
import { format } from "@/lib/messages";
import { absoluteUrl, buildMetadata } from "@/lib/seo/metadata";
import { fillHours } from "@/lib/product-text";
import {
  breadcrumbSchema,
  howToSchema,
  organizationSchema,
} from "@/lib/seo/schema";

export function buildProductPageMetadata(
  slug: string,
  locale: Locale,
): Metadata {
  const page = productPageBySlug(slug);
  if (!page) return {};

  return buildMetadata({
    title: page.meta.title[locale],
    description: fillHours(page.meta.description[locale], locale),
    path: toPath(page.slug),
    locale,
  });
}

/** Shared server-rendered product page for root Ukrainian and /en/ routes. */
export function ProductPageView({
  slug,
  locale,
}: {
  slug: string;
  locale: Locale;
}) {
  const page = productPageBySlug(slug);
  if (!page) notFound();

  const t = getMessages().productPage;
  const product = products[page.id];
  const path = localizePath(toPath(page.slug), locale);
  const heroId = "product-hero";
  const variableSection = page.configurations
    ? { id: anchors.configurations, label: t.nav.configurations }
    : page.inside
    ? { id: anchors.inside, label: t.nav.inside }
    : page.composition
    ? { id: anchors.composition, label: t.nav.composition }
    : { id: anchors.scaling, label: t.nav.scaling };
  const navItems = page.portable
    ? [
        { id: anchors.advantages, label: t.nav.advantages },
        { id: anchors.ports, label: t.nav.ports },
        { id: anchors.runtime, label: t.nav.runtime },
        { id: anchors.specs, label: t.nav.specs },
        { id: anchors.applications, label: t.nav.applications },
        { id: anchors.faq, label: t.nav.faq },
      ]
    : page.configurations
    ? [
        { id: anchors.advantages, label: t.nav.advantages },
        { id: anchors.configurations, label: t.nav.configurations },
        { id: anchors.specs, label: t.nav.specs },
        { id: anchors.applications, label: t.nav.applications },
        { id: anchors.faq, label: t.nav.faq },
      ]
    : page.composition || page.inside
    ? [
        { id: anchors.advantages, label: t.nav.advantages },
        variableSection,
        { id: anchors.specs, label: t.nav.specs },
        { id: anchors.applications, label: t.nav.applications },
        { id: anchors.faq, label: t.nav.faq },
      ]
    : [
        { id: anchors.advantages, label: t.nav.advantages },
        { id: anchors.specs, label: t.nav.specs },
        variableSection,
        { id: anchors.applications, label: t.nav.applications },
        { id: anchors.faq, label: t.nav.faq },
      ];
  const summaryText =
    page.consultation.summary?.[locale] ??
    `${product.name} · ${formatQuantity(product.capacity, locale)}`;
  const summary = (
    <div className="flex w-full items-center gap-4 rounded-tile bg-fill-dark p-4 ring-1 ring-line-dark">
      {product.image && !page.mediaPlaceholder ? (
        <div className="relative size-16 shrink-0 overflow-hidden rounded-tile bg-white">
          <Image
            src={product.image.src}
            alt=""
            fill
            unoptimized
            sizes="64px"
            className="object-cover"
          />
        </div>
      ) : (
        <MediaPlaceholder caption="" tone="dark" className="size-16 shrink-0 rounded-tile" />
      )}
      <p className="flex flex-col gap-1">
        <span className="text-small text-muted-dark">
          {t.consultation.summaryTitle}
        </span>
        <span className="font-heading text-body font-semibold text-white">
          {summaryText}
        </span>
      </p>
    </div>
  );
  return (
    <>
      <JsonLd
        data={breadcrumbSchema([
          {
            name: t.home,
            url: absoluteUrl(localizePath(routes.home, locale)),
          },
          {
            name: t.catalog,
            url: absoluteUrl(sectionHref(anchors.products, locale)),
          },
          { name: product.name, url: absoluteUrl(path) },
        ])}
      />
      <JsonLd data={organizationSchema(locale)} />
      {page.process ? <JsonLd data={howToSchema(page.process.title[locale], page.process.lead[locale], page.process.steps.map((step) => ({ name: step.title[locale], text: step.text[locale] })))} /> : null}

      <main className="pb-section-sm lg:pb-section">
        <div id={heroId}>
          <ProductHero page={page} product={product} locale={locale} />
        </div>
        <ProductSectionNav
          label={t.navLabel}
          items={navItems}
          productName={product.name}
          cta={{ href: `${path}#${anchors.contacts}`, label: t.getOffer }}
          heroId={heroId}
        />
        <ProductAdvantages page={page} name={product.name} locale={locale} />
        {page.composition ? (
          <ProductComposition page={page} locale={locale} />
        ) : null}
        {page.inside ? <ProductInside page={page} locale={locale} /> : null}
        {page.configurations ? <ProductConfigurations page={page} locale={locale} /> : null}
        {page.portable ? <ProductPorts page={page} product={product} locale={locale} /> : null}
        {page.runtime ? <ProductRuntime page={page} locale={locale} /> : null}
        <ProductSpecs page={page} product={product} locale={locale} />
        {page.scaling ? (
          <ProductScaling page={page} name={product.name} locale={locale} />
        ) : null}
        <ProductApplications page={page} name={product.name} locale={locale} />
        {page.process ? <HowToSteps page={page} locale={locale} /> : null}
        <FaqSection
          page={page.slug}
          title={format(t.faq.title, { name: product.name })}
          lead={t.faq.lead}
          filter={false}
        />
        <RelatedProducts ids={page.related} title={page.relatedTitle?.[locale]} links={page.relatedLinks?.map((item) => ({ title: item.title[locale], summary: item.summary[locale], href: item.href }))} />
        <LeadSection
          title={page.consultation.title?.[locale] ?? t.consultation.title}
          lead={page.consultation.lead[locale]}
          summary={summary}
          product={page.slug}
          submitLabel={page.consultation.submit?.[locale] ?? t.consultation.submit}
          commentPlaceholder={page.consultation.commentPlaceholder?.[locale]}
          defaultObjectType={page.slug === "bess" ? "business" : page.slug === "svit-600" ? "apartment" : undefined}
          objectTypes={page.slug === "bess" ? ["house", "business", "infrastructure", "other"] : undefined}
        />
        {/* /bess/: the plant sizes that come with an industrial BESS (from 150 kW). */}
        {page.slug === "bess" ? (
          <PowerPills
            id="bess-power-title"
            title={getMessages().sesPower.others.bessTitle}
            kws={sesPowerPages.map((item) => item.kw).filter((kw) => kw >= BESS_FROM_KW)}
            locale={locale}
          />
        ) : null}
        {/* Backup products link to the backup region pages, the rest to the solar ones. */}
        <RegionLinks variant="all" kind={page.slug === "svit-600" || page.slug === "svit-home" ? "backup" : "solar"} />
      </main>
    </>
  );
}
