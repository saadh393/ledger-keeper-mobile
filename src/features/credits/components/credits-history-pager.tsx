import type { Language } from '@/lib/i18n/resources';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui';
import { formatNumber } from '@/lib/format/number';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type CreditsHistoryPagerProps = {
  page: number;
  pageCount: number;
  locale: Language;
  onChange: (page: number) => void;
};

export function CreditsHistoryPager({ page, pageCount, locale, onChange }: CreditsHistoryPagerProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();

  if (pageCount <= 1)
    return null;

  const steps = [
    { testID: 'credits-history-previous', label: t('credits.history.previous'), icon: ChevronLeft, target: page - 1, disabled: page <= 1 },
    { testID: 'credits-history-next', label: t('credits.history.next'), icon: ChevronRight, target: page + 1, disabled: page >= pageCount },
  ];
  const [previous, next] = steps.map(step => (
    <Pressable
      key={step.testID}
      testID={step.testID}
      accessibilityRole="button"
      accessibilityLabel={step.label}
      accessibilityState={{ disabled: step.disabled }}
      disabled={step.disabled}
      onPress={() => onChange(step.target)}
      className={`size-11 items-center justify-center rounded-full bg-surface-container active:bg-paper-200 ${step.disabled ? 'opacity-40' : ''}`}
    >
      <step.icon size={20} strokeWidth={1.75} color={themeColors['ink-900']} />
    </Pressable>
  ));

  return (
    <View testID="credits-history-pager" className="flex-row items-center justify-between px-4 pt-3">
      {previous}
      <Text testID="credits-history-page" className="text-label text-ink-700" style={{ fontVariant: ['tabular-nums'] }}>
        {t('credits.history.page', { page: formatNumber(page, locale), total: formatNumber(pageCount, locale) })}
      </Text>
      {next}
    </View>
  );
}
