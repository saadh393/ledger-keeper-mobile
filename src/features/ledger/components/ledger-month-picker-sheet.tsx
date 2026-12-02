import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BottomSheet, BottomSheetView, Text, useBottomSheetModalRef } from '@/components/ui';
import { LedgerMonthCell } from '@/features/ledger/components/ledger-month-cell';
import { useLedgerMonth } from '@/features/ledger/hooks/use-ledger-month';
import { formatMonthShort } from '@/features/ledger/utils/format-month-short';
import { isFutureMonth } from '@/features/ledger/utils/is-future-month';
import { getCurrentMonth } from '@/features/ledger/utils/month';
import { formatNumber } from '@/lib/format/number';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

const months = Array.from({ length: 12 }, (_, index) => index + 1);

export type LedgerMonthPickerSheetProps = {
  onDismiss: () => void;
};

export function LedgerMonthPickerSheet({ onDismiss }: LedgerMonthPickerSheetProps) {
  const { t, i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  const themeColors = useThemeColors();
  const insets = useSafeAreaInsets();
  const modal = useBottomSheetModalRef();
  const { month, now, setMonth } = useLedgerMonth();
  const [year, setYear] = React.useState(month.year);
  const isLastYear = year >= getCurrentMonth(now).year;

  React.useEffect(() => {
    modal.present();
  }, [modal]);

  const select = (value: number) => {
    setMonth({ year, month: value });
    modal.dismiss();
  };

  return (
    <BottomSheet ref={modal.ref} title={t('ledger.monthPicker.title')} onDismiss={onDismiss} testID="ledger-month-picker">
      <BottomSheetView className="px-4" style={{ paddingBottom: insets.bottom + 16 }}>
        <View className="mb-3 flex-row items-center justify-between pl-2">
          <Text testID="ledger-month-picker-year" className="text-row-title font-semibold text-ink-900 tabular-nums">
            {formatNumber(year, locale, { useGrouping: false })}
          </Text>
          <View className="flex-row">
            <Pressable
              testID="ledger-month-picker-previous"
              accessibilityRole="button"
              accessibilityLabel={t('ledger.monthPicker.previousYear')}
              onPress={() => setYear(year - 1)}
              className="size-11 items-center justify-center rounded-full active:bg-paper-200"
            >
              <ChevronLeft size={20} strokeWidth={1.75} color={themeColors['ink-900']} />
            </Pressable>
            <Pressable
              testID="ledger-month-picker-next"
              accessibilityRole="button"
              accessibilityLabel={t('ledger.monthPicker.nextYear')}
              accessibilityState={{ disabled: isLastYear }}
              disabled={isLastYear}
              onPress={() => setYear(year + 1)}
              className={`size-11 items-center justify-center rounded-full active:bg-paper-200 ${isLastYear ? 'opacity-35' : ''}`}
            >
              <ChevronRight size={20} strokeWidth={1.75} color={themeColors['ink-900']} />
            </Pressable>
          </View>
        </View>
        <View className="flex-row flex-wrap justify-between gap-y-2">
          {months.map(value => (
            <LedgerMonthCell
              key={value}
              month={value}
              label={formatMonthShort(value, locale)}
              selected={year === month.year && value === month.month}
              disabled={isFutureMonth({ year, month: value }, now)}
              onSelect={select}
            />
          ))}
        </View>
      </BottomSheetView>
    </BottomSheet>
  );
}
