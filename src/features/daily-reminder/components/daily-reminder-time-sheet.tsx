import dayjs from 'dayjs';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DateTimePicker from 'react-native-ui-datepicker';
import { BottomSheet, BottomSheetView, Button, useBottomSheetModalRef } from '@/components/ui';
import { useDatePickerTheme } from '@/components/ui/date-picker-theme';
import { clockToDate, parseClockTime, toClockString } from '@/features/daily-reminder/utils/daily-reminder-time';
import { resolveLanguage } from '@/lib/i18n/resolve-language';

export type DailyReminderTimeSheetProps = {
  time: string;
  onSave: (time: string) => void;
  onDismiss: () => void;
};

const PICKER_HEIGHT = 240;

/** Time wheel for the daily reminder. Phone time zone, like the daily trigger. */
export function DailyReminderTimeSheet({ time, onSave, onDismiss }: DailyReminderTimeSheetProps) {
  const { t, i18n } = useTranslation();
  const insets = useSafeAreaInsets();
  const modal = useBottomSheetModalRef();
  const locale = resolveLanguage(i18n.language);
  const theme = useDatePickerTheme(locale);
  const [draft, setDraft] = React.useState(() => clockToDate(parseClockTime(time)));

  React.useEffect(() => {
    modal.present();
  }, [modal]);

  return (
    // Content panning off: a vertical drag must turn the time wheels, not move the sheet.
    <BottomSheet ref={modal.ref} title={t('dailyReminder.time')} enableContentPanningGesture={false} onDismiss={onDismiss} testID="daily-reminder-time-sheet">
      <BottomSheetView className="gap-3 px-4" style={{ paddingBottom: insets.bottom + 16 }}>
        <View style={{ height: PICKER_HEIGHT }}>
          <DateTimePicker
            mode="single"
            date={draft}
            onChange={({ date }) => date && setDraft(dayjs(date).toDate())}
            locale={locale}
            timePicker
            use12Hours
            hideHeader
            initialView="time"
            containerHeight={PICKER_HEIGHT}
            styles={theme.styles}
            components={theme.components}
          />
        </View>
        <Button
          testID="daily-reminder-time-save"
          label={t('dailyReminder.save')}
          onPress={() => {
            onSave(toClockString(draft));
            modal.dismiss();
          }}
        />
      </BottomSheetView>
    </BottomSheet>
  );
}
