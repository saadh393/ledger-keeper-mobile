import type { Language } from '@/lib/i18n/resources';
import { resolveLocale, timeZone } from '@/lib/format/locale';

export function formatMonthShort(month: number, locale: Language) {
  return new Intl.DateTimeFormat(resolveLocale(locale), { month: 'short', timeZone }).format(new Date(Date.UTC(2000, month - 1, 15)));
}
