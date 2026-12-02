import type { Language } from '@/lib/i18n/resources';
import { formatSignedCurrency } from '@/lib/format/signed-currency';

export function formatDayNet(net: number, locale: Language, currency: string) {
  return formatSignedCurrency(Math.abs(net), locale, { kind: net < 0 ? 'expense' : 'income', currency, fractionDigits: Number.isInteger(net) ? 0 : 2 });
}
