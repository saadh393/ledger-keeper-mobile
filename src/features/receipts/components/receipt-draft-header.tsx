import type { ReceiptDraftValues } from '@/features/receipts/utils/receipt-draft-values';
import { Store } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Input, Text } from '@/components/ui';
import { DraftDateChip } from '@/features/assistant/components/artifacts/draft-date-field';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptDraftHeaderProps = {
  values: ReceiptDraftValues;
  showCount: boolean;
  disabled: boolean;
  onChange: (values: ReceiptDraftValues) => void;
};

/** Header facts without labels: the shop as plain text with a store icon, the date chip, and the item count. */
export function ReceiptDraftHeader({ values, showCount, disabled, onChange }: ReceiptDraftHeaderProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const count = values.items.length;

  return (
    <View className="mt-1 mb-2 gap-0.5">
      <View className="min-h-10 flex-row items-center gap-2.5 px-1">
        <Store size={18} strokeWidth={1.7} color={colors['ink-500']} />
        <Input
          testID="receipt-merchant"
          accessibilityLabel={t('receipts.draft.merchant')}
          placeholder={t('receipts.draft.merchantPlaceholder')}
          value={values.merchant}
          onChangeText={merchant => onChange({ ...values, merchant })}
          disabled={disabled}
          maxLength={200}
          className="min-h-10 rounded-none border-0 border-b border-transparent bg-transparent px-0 py-2 text-row-title font-semibold"
          containerClassName="mb-0 min-w-0 flex-1"
        />
      </View>
      <View className="min-h-10 flex-row items-center justify-between gap-3 px-1">
        <DraftDateChip testID="receipt-date" value={values.dateIso} onChange={dateIso => onChange({ ...values, dateIso })} disabled={disabled} />
        {showCount
          ? <Text testID="receipt-item-count" className="text-meta text-ink-500 tabular-nums">{t('receipts.draft.itemCount', { count, number: formatNumber(count, locale) })}</Text>
          : null}
      </View>
    </View>
  );
}
