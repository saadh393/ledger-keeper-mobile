import type { DateInput } from '@/lib/format/date';
import type { Language } from '@/lib/i18n/resources';
import { formatMonthDay, resolveDate } from '@/lib/format/date';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { resolveLocale, timeZone } from '@/lib/format/locale';

export function formatWeekdayDate(value: DateInput, locale: Language) {
  const weekday = dateTimeFormat(resolveLocale(locale), { weekday: 'short', timeZone }).format(resolveDate(value));
  return `${weekday} ${formatMonthDay(value, locale)}`;
}
