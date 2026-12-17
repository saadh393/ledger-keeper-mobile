import type { Language } from '@/lib/i18n/resources';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Text } from '@/components/ui';
import { formatNumber } from '@/lib/format/number';

export type LedgerListFooterProps = {
  count: number;
  shown: number;
  locale: Language;
};

/** Under the list only while a search or filter hides rows: "2 of 4 transactions". The month totals live in the summary cards. */
export function LedgerListFooter({ count, shown, locale }: LedgerListFooterProps) {
  const { t } = useTranslation();
  if (shown === count)
    return null;
  return (
    <Text testID="ledger-list-footer-shown" className="mx-4 mt-4 text-label text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
      {t('ledger.list.shownOfTotal', { shown: formatNumber(shown, locale), total: formatNumber(count, locale) })}
    </Text>
  );
}
