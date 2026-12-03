import type { Language } from '@/lib/i18n/resources';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as React from 'react';
import { fontFamily } from '@/lib/theme/font-family';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import 'dayjs/locale/bn';

/** Theme for react-native-ui-datepicker: app tokens, Manrope / Noto Sans Bengali, round selection. */
export function useDatePickerTheme(locale: Language) {
  const colors = useThemeColors();
  return React.useMemo(() => {
    const font = (weight: 400 | 500 | 600) => ({ fontFamily: fontFamily(weight, locale) });
    return {
      styles: {
        header: { paddingBottom: 4 },
        // Time has its own tab where it is used, so hide the header's time shortcut.
        time_selector: { display: 'none' as const },
        month_selector_label: { ...font(600), fontSize: 15, color: colors['ink-900'] },
        year_selector_label: { ...font(600), fontSize: 15, color: colors['ink-900'] },
        weekday_label: { ...font(500), fontSize: 12, color: colors['ink-500'] },
        day_label: { ...font(400), fontSize: 15, color: colors['ink-900'] },
        today: { borderWidth: 1, borderColor: colors.link, borderRadius: 999 },
        today_label: { color: colors.link },
        // Fixed circle, so the highlight never stretches to the cell width.
        day: { width: 40, height: 40, borderRadius: 999, alignSelf: 'center' as const },
        selected: { backgroundColor: colors.accent, borderRadius: 999 },
        selected_label: { ...font(600), color: colors['on-accent'] },
        disabled_label: { color: colors['ink-500'], opacity: 0.4 },
        month_label: { ...font(500), color: colors['ink-900'] },
        year_label: { ...font(500), color: colors['ink-900'] },
        time_label: { ...font(500), fontSize: 20, color: colors['ink-900'] },
        time_selected_indicator: { backgroundColor: colors['paper-200'], borderRadius: 12 },
      },
      components: {
        IconPrev: <ChevronLeft size={20} strokeWidth={1.75} color={colors['ink-900']} />,
        IconNext: <ChevronRight size={20} strokeWidth={1.75} color={colors['ink-900']} />,
      },
    };
  }, [colors, locale]);
}
