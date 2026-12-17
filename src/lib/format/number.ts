import type { Language } from '@/lib/i18n/resources';
import { numberFormat } from '@/lib/format/intl-cache';
import { resolveLocale } from '@/lib/format/locale';
import { toLocaleDigits } from '@/lib/format/locale-digits';

export function formatNumber(
  value: number,
  locale: Language,
  options: Intl.NumberFormatOptions = {},
) {
  const formatter = numberFormat(resolveLocale(locale), options);
  const zero = formatter.format(0);
  return toLocaleDigits(formatter.format(Math.abs(value)) === zero ? zero : formatter.format(value), locale);
}
