import { Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { useQuantityLabel } from '@/features/receipts/hooks/use-quantity-label';
import { formatCurrency } from '@/lib/format/currency';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ReceiptItemRowProps = {
  title: string;
  /** Null shows "AI picks": the server chooses the category on save. */
  category: string | null;
  color: string | null;
  quantity: number | null;
  unit: string | null;
  amount: number;
  currency: string;
  /** First row in the list draws no divider above it. */
  first: boolean;
  onPress?: () => void;
  testID: string;
};

/** Category colour dot. Dashed and empty while the AI still has to pick. */
export function CategoryDot({ color }: { color: string | null }) {
  const colors = useThemeColors();
  return color
    ? <View className="size-2 rounded-full" style={{ backgroundColor: color }} />
    : <View className="size-[9px] rounded-full border-[1.5px] border-dashed" style={{ borderColor: colors['ink-500'] }} />;
}

/** "AI picks" with a sparkle, in the accent colour. */
export function AiPicksLabel({ className = 'text-meta' }: { className?: string }) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  return (
    <View className="flex-row items-center gap-1">
      <Sparkles size={12} strokeWidth={1.9} color={colors.accent} />
      <Text className={`${className} font-semibold text-accent`}>{t('receipts.draft.aiPicks')}</Text>
    </View>
  );
}

/**
 * One receipt item as a compact row: colour dot, name, "Category · 5 kg",
 * amount on the right. Draft rows are tappable (open the editor); saved rows
 * are read only.
 */
export function ReceiptItemRow({ title, category, color, quantity, unit, amount, currency, first, onPress, testID }: ReceiptItemRowProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const quantityLabel = useQuantityLabel(quantity, unit);
  const amountLabel = amount > 0 ? formatCurrency(amount, locale, currency) : t('receipts.draft.addAmount');
  const categoryLabel = category ?? t('receipts.draft.aiPicks');

  return (
    <Pressable
      testID={testID}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={[title || t('receipts.draft.addName'), [categoryLabel, quantityLabel].filter(Boolean).join(' · '), amountLabel].join(', ')}
      accessibilityHint={onPress ? t('receipts.draft.editHint') : undefined}
      onPress={onPress}
      className={`min-h-12 flex-row items-center gap-2.5 rounded-[12px] px-1.5 py-[9px] active:bg-paper-200 ${first ? '' : 'border-t border-border'}`}
    >
      <CategoryDot color={category ? color : null} />
      <View className="min-w-0 flex-1">
        {title
          ? <Text numberOfLines={1} className="text-body font-medium text-ink-900">{title}</Text>
          : <Text numberOfLines={1} className="text-body font-semibold text-wheat-700">{t('receipts.draft.addName')}</Text>}
        <View className="flex-row items-center">
          {category ? <Text numberOfLines={1} className="shrink text-meta text-ink-500">{category}</Text> : <AiPicksLabel />}
          {quantityLabel ? <Text numberOfLines={1} className="text-meta text-ink-500 tabular-nums">{` · ${quantityLabel}`}</Text> : null}
        </View>
      </View>
      {amount > 0
        ? <Text className="text-body font-semibold text-ink-900 tabular-nums">{amountLabel}</Text>
        : <Text className="text-meta font-semibold text-wheat-700">{amountLabel}</Text>}
    </Pressable>
  );
}
