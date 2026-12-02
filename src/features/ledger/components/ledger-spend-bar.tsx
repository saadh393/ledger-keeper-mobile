import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, withSpring } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { formatCurrency } from '@/lib/format/currency';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { fluidSpring } from '@/lib/theme/motion';

export type LedgerSpendBarProps = {
  percent: number;
  left: number;
  currency: string;
};

export function LedgerSpendBar({ percent, left, currency }: LedgerSpendBarProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const reducedMotion = useReducedMotion();
  const width = Math.min(percent, 100);
  const fillStyle = useAnimatedStyle(() => ({ transform: [{ scaleX: reducedMotion ? width / 100 : withSpring(width / 100, fluidSpring) }] }));

  return (
    <View testID="ledger-spend-bar" className="mx-4 mt-2 gap-1.5">
      <View className="h-1.5 overflow-hidden rounded-full bg-paper-200">
        <Animated.View className="size-full rounded-full bg-clay-500" style={[{ transformOrigin: 'left' }, fillStyle]} />
      </View>
      <View className="flex-row justify-between">
        <Text className="text-meta text-ink-500 tabular-nums">{t('ledger.stats.spentShare', { percent: formatNumber(percent, locale) })}</Text>
        <Text className="text-meta text-ink-500 tabular-nums">{t('ledger.stats.left', { amount: formatCurrency(left, locale, currency) })}</Text>
      </View>
    </View>
  );
}
