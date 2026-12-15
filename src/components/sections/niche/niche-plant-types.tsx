import { BatteryFull, Cable, Snowflake, Sun, Upload, Users, ZapOff, type LucideIcon } from "lucide-react";

import { Container } from "@/components/layout/container";
import { ComparisonTable } from "@/components/ui/comparison-table";
import { Panel } from "@/components/ui/panel";
import { Reveal } from "@/components/ui/reveal";
import { SectionHeader } from "@/components/ui/section-header";
import { anchors } from "@/content/routes";
import { plantTypes, type PlantTypeId } from "@/content/ses";
import type { SolutionPage } from "@/content/solutions";
import type { Locale } from "@/i18n/config";
import { getMessages } from "@/i18n/server";

const titleId = "niche-types-title";

type Rows = NonNullable<SolutionPage["plantTypes"]>["rows"];

const columnIcons: Record<PlantTypeId, LucideIcon> = { grid: Cable, hybrid: Sun, off: BatteryFull };
const rowIcons: Record<Rows[number]["id"], LucideIcon> = { outage: ZapOff, export: Upload, winter: Snowflake, fits: Users };

/** Grid-tied, hybrid (recommended) or off-grid for this niche: the shared ComparisonTable in a light Panel. */
export function NichePlantTypes({ plantTypes: block, locale }: { plantTypes: NonNullable<SolutionPage["plantTypes"]>; locale: Locale }) {
  const t = getMessages().nichePage;

  return (
    <Panel as="section" variant="light" id={anchors.nicheTypes} aria-labelledby={titleId} className="scroll-mt-28 pt-section-sm lg:pt-section">
      <Container inPanel className="flex flex-col gap-section-head-sm py-panel-y-sm lg:gap-section-head lg:py-panel-y">
        <Reveal>
          <SectionHeader eyebrow={t.eyebrows.types} title={block.title[locale]} titleId={titleId} lead={block.lead[locale]} />
        </Reveal>
        <Reveal>
          <ComparisonTable
            caption={t.types.caption}
            featureLabel={t.types.feature}
            columns={plantTypes.map((type) => ({
              id: type.id,
              label: type.label[locale],
              icon: columnIcons[type.id],
              highlight: type.highlight,
            }))}
            rows={block.rows.map((row) => ({
              id: row.id,
              label: row.label[locale],
              icon: rowIcons[row.id],
              cells: Object.fromEntries(
                Object.entries(row.cells).map(([id, cell]) => [id, { status: cell.status, text: cell.text[locale] }]),
              ),
            }))}
          />
        </Reveal>
      </Container>
    </Panel>
  );
}
