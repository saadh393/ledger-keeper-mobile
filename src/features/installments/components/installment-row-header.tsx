import type { Installment } from '@/features/installments/schemas/installment-schema';
import type { Language } from '@/lib/i18n/resources';
import { CalendarClock, CheckCircle2, ChevronDown } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming } from 'react-native-reanimated';
import { Meter, Text, ToneTile } from '@/components/ui';
import { parseReminderTime, useReminderTimesStore } from '@/features/installments/store/use-reminder-times-store';
import { getInstallmentSchedule } from '@/features/installments/utils/get-installment-schedule';
import { formatCurrency } from '@/lib/format/currency';
import { timeZone } from '@/lib/format/locale';
import { formatNumber } from '@/lib/format/number';
import { standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type InstallmentRowHeaderProps = {
  installment: Installment;
  locale: Language;
  expanded: boolean;
};

const intlLocale = (locale: Language) => (locale === 'bn' ? 'bn' : 'en-GB');

/** Collapsed row: what the user needs at a glance. Everything else lives in the expanded details. */
export function InstallmentRowHeader({ installment, locale, expanded }: InstallmentRowHeaderProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const time = useReminderTimesStore(state => state.times[installment.id]);
  const completed = installment.status === 'completed';
  const now = new Date();
  const { paidThisMonth, nextDue } = getInstallmentSchedule(installment, now, time ? parseReminderTime(time) : undefined);
  const rotation = useSharedValue(Number(expanded));
  const chevronStyle = useAnimatedStyle(() => ({ transform: [{ rotate: `${rotation.get() * 180}deg` }] }));

  React.useEffect(() => {
    rotation.set(reducedMotion ? Number(expanded) : withTiming(Number(expanded), { duration: 240, easing: standardEasing }));
  }, [expanded, reducedMotion, rotation]);

  const status = completed
    ? { icon: CheckCircle2, color: colors['ink-500'], text: t('installments.card.completed') }
    : paidThisMonth
      ? { icon: CheckCircle2, color: colors['forest-500'], text: t('installments.card.paidFor', { month: new Intl.DateTimeFormat(intlLocale(locale), { month: 'long', timeZone }).format(now) }) }
      : nextDue
        ? { icon: CalendarClock, color: colors['ink-500'], text: t('installments.card.due', { date: new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short', timeZone }).format(nextDue) }) }
        : null;
  const progress = installment.totalCount ? Math.min(100, (installment.paidCount / installment.totalCount) * 100) : null;
  const count = installment.totalCount === null
    ? formatNumber(installment.paidCount, locale)
    : `${formatNumber(installment.paidCount, locale)}/${formatNumber(installment.totalCount, locale)}`;

  return (
    <View className="gap-3 px-4 py-3">
      <View className="flex-row items-center gap-3">
        <ToneTile tone={completed ? 'info' : 'expense'} icon={CalendarClock} iconSize={18} />
        <View className="min-w-0 flex-1 gap-0.5">
          <Text testID="installment-summary-title" numberOfLines={1} className="text-row-title text-ink-900">{installment.title}</Text>
          <View className="flex-row items-center gap-1.5">
            <Text className="text-meta text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
              {formatCurrency(installment.amount, locale, installment.currency)}
            </Text>
            {status
              ? (
                  <>
                    <Text className="text-meta text-ink-500">·</Text>
                    <status.icon size={13} strokeWidth={2} color={status.color} />
                    <Text testID="installment-row-status" numberOfLines={1} className="shrink text-meta" style={{ color: status.color }}>{status.text}</Text>
                  </>
                )
              : null}
          </View>
        </View>
        <Text testID="installment-summary-count" className="text-row-title font-semibold text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>{count}</Text>
        <Animated.View style={chevronStyle}>
          <ChevronDown size={18} strokeWidth={1.75} color={colors['ink-500']} />
        </Animated.View>
      </View>
      {progress === null ? null : <Meter testID="installment-summary-progress" percent={progress} className="h-1" color={completed ? colors['forest-500'] : colors['clay-500']} />}
    </View>
  );
}
