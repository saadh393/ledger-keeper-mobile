import { ChevronDown } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { Text } from '@/components/ui/text';
import { LedgerMonthPickerSheet } from '@/features/ledger/components/ledger-month-picker-sheet';
import { useLedgerMonth } from '@/features/ledger/hooks/use-ledger-month';
import { formatMonthLabel } from '@/features/ledger/utils/month';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { twMerge } from '@/lib/tw-merge';

export function MonthSwitcher() {
  const { t, i18n } = useTranslation();
  const themeColors = useThemeColors();
  const { month, isCurrentMonth } = useLedgerMonth();
  const [isOpen, setIsOpen] = React.useState(false);
  const label = formatMonthLabel(month, resolveLanguage(i18n.language));

  return (
    <>
      <Pressable
        testID="month-switcher"
        accessibilityRole="button"
        accessibilityLabel={`${label}, ${t('ledger.monthPicker.title')}`}
        onPress={() => setIsOpen(true)}
        className="h-11 min-w-0 flex-1 flex-row items-center gap-1.5 self-center rounded-xl px-2 active:bg-paper-200"
      >
        <Text
          testID="month-switcher-label"
          numberOfLines={1}
          className={twMerge('shrink text-title font-semibold text-ink-900 tabular-nums', !isCurrentMonth && 'text-link')}
        >
          {label}
        </Text>
        <ChevronDown size={18} strokeWidth={1.75} color={themeColors['ink-500']} />
      </Pressable>
      {isOpen ? <LedgerMonthPickerSheet onDismiss={() => setIsOpen(false)} /> : null}
    </>
  );
}
