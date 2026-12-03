import type { Language } from '@/lib/i18n/resources';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import DateTimePicker from 'react-native-ui-datepicker';
import { Button } from '@/components/ui';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { timeZone } from '@/lib/format/locale';
import { fontFamily } from '@/lib/theme/font-family';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import 'dayjs/locale/bn';

export type InstallmentReminderPickerProps = {
  initial: Date;
  locale: Language;
  onCancel: () => void;
  onDone: (date: Date) => void;
};

type PickerView = 'date' | 'time';

// Same height for both tabs, so switching never makes the sheet jump.
const PICKER_HEIGHT = 280;

export function InstallmentReminderPicker({ initial, locale, onCancel, onDone }: InstallmentReminderPickerProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [view, setView] = React.useState<PickerView>('date');
  const [draft, setDraft] = React.useState(initial);
  const font = (weight: 400 | 500 | 600) => ({ fontFamily: fontFamily(weight, locale) });

  const styles = {
    header: { paddingBottom: 4 },
    // Time has its own tab, so hide the header's time shortcut.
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
  };

  return (
    <View testID="installment-form-reminder-picker" className="gap-3 rounded-[16px] bg-surface-container p-3">
      <SegmentedControl<PickerView>
        testID="installment-form-reminder-view"
        value={view}
        onChange={setView}
        options={[
          { value: 'date', label: t('installments.form.reminderDate'), testID: 'installment-form-reminder-view-date' },
          { value: 'time', label: t('installments.form.reminderTime'), testID: 'installment-form-reminder-view-time' },
        ]}
      />
      <View style={{ height: PICKER_HEIGHT }}>
        <DateTimePicker
          key={view}
          mode="single"
          date={draft}
          onChange={({ date }) => date && setDraft(dayjs(date).toDate())}
          timeZone={timeZone}
          locale={locale}
          minDate={dayjs().startOf('day').toDate()}
          timePicker
          use12Hours
          hideHeader={view === 'time'}
          initialView={view === 'time' ? 'time' : 'day'}
          containerHeight={view === 'time' ? PICKER_HEIGHT : PICKER_HEIGHT - 44}
          navigationPosition="right"
          showOutsideDays={false}
          styles={styles}
          components={{
            IconPrev: <ChevronLeft size={20} strokeWidth={1.75} color={colors['ink-900']} />,
            IconNext: <ChevronRight size={20} strokeWidth={1.75} color={colors['ink-900']} />,
          }}
        />
      </View>
      <View className="flex-row justify-end gap-2">
        <Button testID="installment-form-reminder-cancel" variant="text" size="compact" fullWidth={false} label={t('installments.form.reminderCancel')} onPress={onCancel} />
        <Button testID="installment-form-reminder-done" variant="primary" size="compact" fullWidth={false} label={t('installments.form.reminderDone')} onPress={() => onDone(draft)} />
      </View>
    </View>
  );
}
