import type { DateInput } from '@/lib/format/date';
import type { Language } from '@/lib/i18n/resources';
import { formatMonthDay } from '@/lib/format/date';
import { formatDayHeader } from '@/lib/format/day-header';
import { formatWeekdayDate } from '@/lib/format/weekday-date';

export function formatLedgerDay(day: DateInput, locale: Language, now: DateInput) {
  const date = formatWeekdayDate(day, locale);
  const relative = formatDayHeader(day, locale, now);
  return relative === formatMonthDay(day, locale) ? date : `${relative} · ${date}`;
}
