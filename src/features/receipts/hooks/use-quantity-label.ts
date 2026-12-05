import { useTranslation } from 'react-i18next';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

/** "5 kg", "× 2", or nothing. Unknown units from a scan are shown as they came. */
export function useQuantityLabel(quantity: number | null, unit: string | null) {
  const { t, i18n } = useTranslation();
  if (!quantity || quantity <= 0)
    return '';
  const number = formatNumber(quantity, resolveLanguage(i18n.language));
  return unit ? `${number} ${t(`receipts.units.${unit}`, { defaultValue: unit })}` : t('ledger.details.quantity', { quantity: number });
}
