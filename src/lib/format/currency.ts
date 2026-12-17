import type { Language } from '@/lib/i18n/resources';
import { ISO_4217_CURRENCIES } from '@/features/currency/data/currencies';
import { numberFormat } from '@/lib/format/intl-cache';
import { resolveLocale } from '@/lib/format/locale';
import { formatNumber } from '@/lib/format/number';

function knownSymbol(currency: string) {
  return ISO_4217_CURRENCIES.find(item => item.code === currency)?.symbol ?? currency;
}

function intlSymbol(currency: string, locale: Language) {
  try {
    const parts = numberFormat(resolveLocale(locale), {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
    }).formatToParts(0);
    const symbol = parts.find(part => part.type === 'currency')?.value ?? currency;
    return symbol === currency ? knownSymbol(currency) : symbol;
  }
  catch {
    return knownSymbol(currency);
  }
}

const symbols = new Map<string, string>();

export function currencySymbol(currency: string, locale: Language) {
  const key = `${locale}|${currency}`;
  let shown = symbols.get(key);
  if (shown === undefined) {
    const symbol = intlSymbol(currency, locale);
    shown = /\p{L}$/u.test(symbol) ? `${symbol} ` : symbol;
    symbols.set(key, shown);
  }
  return shown;
}

export function formatCurrency(value: number, locale: Language, currency = 'BDT') {
  return `${currencySymbol(currency, locale)}${formatNumber(value, locale)}`;
}
