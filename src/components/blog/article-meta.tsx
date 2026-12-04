import { CalendarDays, Clock, User } from "lucide-react";
import type { ReactNode } from "react";

import type { Locale } from "@/i18n/config";
import { getMessagesFor } from "@/i18n/messages";
import { formatLongDate } from "@/lib/format";
import { format } from "@/lib/messages";

const iconProps = { "aria-hidden": true, size: 16, strokeWidth: 1.7, className: "shrink-0" } as const;

function Item({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <li className="inline-flex items-center gap-2">
      {icon}
      <span>{children}</span>
    </li>
  );
}

/**
 * «Автор · Оновлено {дата} · N хв читання» with icons: under the article title (with the author)
 * and under each article on /blog/ (date and minutes only).
 */
export function ArticleMeta({ locale, date, minutes, author, label = "updated", className }: { locale: Locale; date: string; minutes: number; author?: string; label?: "updated" | "date"; className?: string }) {
  const t = getMessagesFor(locale).blog.extras;
  const day = formatLongDate(date, locale);
  return (
    <ul className={`flex flex-wrap gap-x-6 gap-y-2 text-small text-muted ${className ?? ""}`}>
      {author ? <Item icon={<User {...iconProps} />}>{author}</Item> : null}
      <Item icon={<CalendarDays {...iconProps} />}>
        <time dateTime={date}>{label === "updated" ? format(t.updated, { date: day }) : day}</time>
      </Item>
      <Item icon={<Clock {...iconProps} />}>{format(t.minutes, { minutes: String(minutes) })}</Item>
    </ul>
  );
}
