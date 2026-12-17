import type { Language } from '@/lib/i18n/resources';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { resolveLocale, timeZone } from '@/lib/format/locale';

export function formatMonthShort(month: number, locale: Language) {
  return dateTimeFormat(resolveLocale(locale), { month: 'short', timeZone }).format(new Date(Date.UTC(2000, month - 1, 15)));
}
