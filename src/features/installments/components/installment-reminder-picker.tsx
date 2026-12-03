import type { Language } from '@/lib/i18n/resources';
import dayjs from 'dayjs';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import DateTimePicker from 'react-native-ui-datepicker';
import { Button } from '@/components/ui';
import { useDatePickerTheme } from '@/components/ui/date-picker-theme';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { timeZone } from '@/lib/format/locale';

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
  const [view, setView] = React.useState<PickerView>('date');
  const [draft, setDraft] = React.useState(initial);
  const theme = useDatePickerTheme(locale);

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
          styles={theme.styles}
          components={theme.components}
        />
      </View>
      <View className="flex-row justify-end gap-2">
        <Button testID="installment-form-reminder-cancel" variant="text" size="compact" fullWidth={false} label={t('installments.form.reminderCancel')} onPress={onCancel} />
        <Button testID="installment-form-reminder-done" variant="primary" size="compact" fullWidth={false} label={t('installments.form.reminderDone')} onPress={() => onDone(draft)} />
      </View>
    </View>
  );
}
