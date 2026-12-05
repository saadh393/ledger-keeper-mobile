import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withTiming } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { colorMs, standardEasing } from '@/lib/theme/motion';

export type ReceiptCategoryGroup = { name: string; count: number; sum: number };

export type ReceiptCategorySummaryProps = {
  groups: ReceiptCategoryGroup[];
  colorOf: (name: string) => string;
  /** The category the rows are filtered to, or null for all. */
  filter: string | null;
  currency: string;
  /** A name toggles that filter; null clears it. */
  onFilter: (name: string | null) => void;
};

/** One part of the stacked category bar. Fades back when another category is the filter. */
function StackSegment({ color, flex, dimmed }: { color: string; flex: number; dimmed: boolean }) {
  const reducedMotion = useReducedMotion();
  const style = useAnimatedStyle(() => {
    const opacity = dimmed ? 0.25 : 1;
    return { opacity: reducedMotion ? opacity : withTiming(opacity, { duration: colorMs, easing: standardEasing }) };
  });
  return <Animated.View style={[{ flex, backgroundColor: color }, style]} />;
}

/**
 * Spend split by category: a stacked bar, then a plain list (dot, name · count,
 * amount). Tapping a line filters the item rows; tapping it again or
 * "Show all" clears the filter.
 */
export function ReceiptCategorySummary({ groups, colorOf, filter, currency, onFilter }: ReceiptCategorySummaryProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const filtered = filter === null ? null : groups.find(group => group.name === filter);

  return (
    <>
      {groups.length
        ? (
            <>
              <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" className="mb-2.5 h-2.5 flex-row gap-0.5 overflow-hidden rounded-full">
                {groups.map(group => (
                  <StackSegment key={group.name} color={colorOf(group.name)} flex={Math.max(group.sum, 0) || 1} dimmed={filter !== null && filter !== group.name} />
                ))}
              </View>
              <View testID="receipt-saved-categories" className="-mx-1.5 mb-2">
                {groups.map((group) => {
                  const selected = filter === group.name;
                  const amount = formatCurrency(group.sum, locale, currency);
                  const count = t('receipts.draft.itemCount', { count: group.count, number: formatNumber(group.count, locale) });
                  return (
                    <Pressable
                      key={group.name}
                      testID={`receipt-saved-category-${group.name}`}
                      accessibilityRole="button"
                      accessibilityLabel={`${group.name}, ${count}, ${amount}`}
                      accessibilityHint={t(selected ? 'receipts.saved.clearFilter' : 'receipts.saved.filterHint')}
                      accessibilityState={{ selected }}
                      onPress={() => onFilter(group.name)}
                      className={`min-h-10 flex-row items-center gap-2 rounded-[8px] px-1.5 ${selected ? 'bg-paper-200' : 'active:bg-paper-200'}`}
                    >
                      <View className="size-2 rounded-full" style={{ backgroundColor: colorOf(group.name) }} />
                      <Text numberOfLines={1} className={`min-w-0 shrink text-label ${selected ? 'font-semibold text-ink-900' : 'text-ink-700'}`}>{group.name}</Text>
                      <Text className="flex-1 text-label text-ink-500 tabular-nums">{`· ${formatNumber(group.count, locale)}`}</Text>
                      <Text className="text-label font-semibold text-ink-900 tabular-nums">{amount}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </>
          )
        : null}
      {filtered
        ? (
            <View testID="receipt-saved-filter" className="mb-1 flex-row items-center justify-between gap-3">
              <Text numberOfLines={1} className="shrink text-meta text-ink-500">
                {t('receipts.saved.filtered', { count: filtered.count, number: formatNumber(filtered.count, locale), name: filtered.name })}
              </Text>
              <Pressable testID="receipt-saved-filter-clear" accessibilityRole="button" hitSlop={10} onPress={() => onFilter(null)} className="min-h-6 justify-center">
                <Text className="text-label font-semibold text-accent">{t('receipts.saved.showAllItems')}</Text>
              </Pressable>
            </View>
          )
        : null}
    </>
  );
}
