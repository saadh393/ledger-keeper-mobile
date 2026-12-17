import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { formatMonthLabel } from '@/features/ledger/utils/month';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type MonthCalendarProps = {
  selected: Date;
  today: Date;
  onSelect: (date: Date) => void;
  onCancel: () => void;
  /** Height of the keypad zone it replaces. */
  height: number;
};

const sameDay = (a: Date, b: Date) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();

/** One month of days in the number pad's place. Future days are off; the next month opens only up to this one. */
export function MonthCalendar({ selected, today, onSelect, onCancel, height }: MonthCalendarProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const colors = useThemeColors();
  const [view, setView] = React.useState({ year: selected.getFullYear(), month: selected.getMonth() });
  const first = new Date(view.year, view.month, 1).getDay();
  const count = new Date(view.year, view.month + 1, 0).getDate();
  const atToday = view.year === today.getFullYear() && view.month === today.getMonth();
  const weekdays = Array.from({ length: 7 }, (_, day) => dateTimeFormat(locale, { weekday: 'narrow' }).format(new Date(2026, 1, day + 1)));
  const shift = (by: number) => setView(({ year, month }) => {
    const next = new Date(year, month + by, 1);
    return { year: next.getFullYear(), month: next.getMonth() };
  });
  // Fits the keypad zone: header 40, weekday row 24, then up to 6 week rows share the rest.
  const day = Math.max(28, Math.min(36, Math.floor((height - 64) / 6)));
  const cells: (number | null)[] = [...Array.from({ length: first }, () => null), ...Array.from({ length: count }, (_, i) => i + 1)];

  return (
    <View testID="by-hand-calendar">
      <View className="h-10 flex-row items-center gap-1.5">
        <Pressable testID="by-hand-month-prev" accessibilityRole="button" accessibilityLabel={t('ledger.byHand.prevMonth')} onPress={() => shift(-1)} className="size-9 items-center justify-center rounded-full bg-paper-100 active:opacity-70">
          <ChevronLeft size={18} strokeWidth={2} color={colors['ink-900']} />
        </Pressable>
        <Text className="flex-1 text-center text-row-title font-bold text-ink-900">{formatMonthLabel({ year: view.year, month: view.month + 1 }, locale)}</Text>
        <Pressable testID="by-hand-month-next" accessibilityRole="button" accessibilityLabel={t('ledger.byHand.nextMonth')} accessibilityState={{ disabled: atToday }} disabled={atToday} onPress={() => shift(1)} className={`size-9 items-center justify-center rounded-full bg-paper-100 active:opacity-70 ${atToday ? 'opacity-35' : ''}`}>
          <ChevronRight size={18} strokeWidth={2} color={colors['ink-900']} />
        </Pressable>
        <Pressable testID="by-hand-calendar-cancel" accessibilityRole="button" onPress={onCancel} className="min-h-9 justify-center rounded-full px-2.5 active:bg-paper-200">
          <Text className="text-label font-bold text-link">{t('ledger.byHand.cancel')}</Text>
        </Pressable>
      </View>
      <View className="flex-row">
        {weekdays.map((day, i) => (
          // eslint-disable-next-line react/no-array-index-key -- narrow weekday letters repeat (T, S)
          <Text key={i} className="h-6 flex-1 text-center text-meta leading-6 font-semibold text-ink-500">{day}</Text>
        ))}
      </View>
      <View className="flex-row flex-wrap">
        {cells.map((dayNumber, i) => {
          if (dayNumber === null)
            // eslint-disable-next-line react/no-array-index-key -- blank lead-in cells have no identity
            return <View key={`blank-${i}`} className="w-[14.2857%]" style={{ height: day }} />;
          const date = new Date(view.year, view.month, dayNumber);
          const isFuture = date > today;
          const isSelected = sameDay(date, selected);
          return (
            <View key={dayNumber} className="w-[14.2857%] items-center justify-center" style={{ height: day }}>
              <Pressable
                testID={`by-hand-day-${dayNumber}`}
                accessibilityRole="button"
                accessibilityState={{ selected: isSelected, disabled: isFuture }}
                disabled={isFuture}
                onPress={() => onSelect(date)}
                style={{ width: day, height: day }}
                className={`items-center justify-center rounded-full ${isSelected ? 'bg-accent' : 'active:bg-paper-200'} ${isFuture ? 'opacity-35' : ''}`}
              >
                <Text className={`text-label font-semibold tabular-nums ${isSelected ? 'text-on-accent' : sameDay(date, today) ? 'text-link' : 'text-ink-900'}`}>
                  {formatNumber(dayNumber, locale)}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}
