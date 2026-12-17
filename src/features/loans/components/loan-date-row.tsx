import type { Language } from '@/lib/i18n/resources';
import dayjs from 'dayjs';
import { CalendarDays, X } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import Animated from 'react-native-reanimated';
import DateTimePicker from 'react-native-ui-datepicker';
import { Text } from '@/components/ui';
import { useDatePickerTheme } from '@/components/ui/date-picker-theme';
import { FormRow } from '@/components/ui/form-row';
import { toDayKey } from '@/lib/format/day-key';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { timeZone } from '@/lib/format/locale';
import { useFormMotion } from '@/lib/theme/use-form-motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type LoanDateRowProps = {
  testID: string;
  label: string;
  hint?: string;
  /** ISO date, or '' when not set. */
  value: string;
  /** Shown when no date is set (optional dates). */
  placeholder?: string;
  locale: Language;
  error?: string;
  disabled: boolean;
  minDate?: string;
  maxDate?: string;
  open: boolean;
  onToggle: () => void;
  onChange: (iso: string) => void;
  /** Shows an X that clears the value (optional dates). */
  clearLabel?: string;
};

const CALENDAR_HEIGHT = 280;

// The calendar works in plain calendar days. The library takes "start of day" in
// the phone's time zone, which can differ from the app's (Asia/Dhaka), so days
// go in as local midnight of the Dhaka day and come out as YYYY-MM-DD.
const toCalendarDay = (iso: string) => dayjs(toDayKey(iso)).toDate();

// Same rule as the ledger date picker: today keeps the current time, other days use noon UTC.
function toIso(dayKey: string) {
  return dayKey === toDayKey(new Date()) ? new Date().toISOString() : `${dayKey}T12:00:00.000Z`;
}

type DayCalendarProps = {
  value: string;
  minDate?: string;
  maxDate?: string;
  locale: Language;
  onPick: (iso: string) => void;
};

function DayCalendar({ value, minDate, maxDate, locale, onPick }: DayCalendarProps) {
  const theme = useDatePickerTheme(locale);
  return (
    <DateTimePicker
      mode="single"
      date={toCalendarDay(value || maxDate || new Date().toISOString())}
      // No timeZone prop: with one, the library reports the initial date on mount
      // as if the user had picked it.
      onChange={({ date }) => date && onPick(toIso(dayjs(date).format('YYYY-MM-DD')))}
      locale={locale}
      minDate={minDate ? toCalendarDay(minDate) : undefined}
      maxDate={maxDate ? toCalendarDay(maxDate) : undefined}
      containerHeight={CALENDAR_HEIGHT - 44}
      navigationPosition="right"
      showOutsideDays={false}
      styles={theme.styles}
      components={theme.components}
    />
  );
}

/** Label on the left, a date pill on the right; the calendar opens in place, no second screen. */
export function LoanDateRow({ testID, label, hint, value, placeholder, locale, error, disabled, minDate, maxDate, open, onToggle, onChange, clearLabel }: LoanDateRowProps) {
  const colors = useThemeColors();
  const motion = useFormMotion();
  const active = Boolean(value) || open;
  const text = value
    ? dateTimeFormat(locale === 'bn' ? 'bn' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone }).format(new Date(value))
    : placeholder ?? '';

  return (
    <Animated.View layout={motion.layout} className="gap-3">
      <FormRow label={label} hint={hint}>
        <View className="flex-row items-center gap-1">
          <Pressable
            testID={testID}
            accessibilityRole="button"
            accessibilityLabel={`${label}, ${text}`}
            accessibilityState={{ expanded: open, disabled }}
            disabled={disabled}
            onPress={onToggle}
            className={`min-h-[40px] flex-row items-center gap-2 rounded-full px-3.5 ${active ? 'bg-selected' : 'bg-paper-200'} ${error ? 'border border-clay-500' : ''} active:opacity-80`}
          >
            <CalendarDays size={16} strokeWidth={1.75} color={colors[active ? 'on-selected' : 'ink-900']} />
            <Text testID={`${testID}-value`} className={`text-label ${active ? 'text-on-selected' : 'text-ink-900'}`} style={{ fontVariant: ['tabular-nums'] }}>{text}</Text>
          </Pressable>
          {value && clearLabel
            ? (
                <Pressable testID={`${testID}-clear`} accessibilityRole="button" accessibilityLabel={clearLabel} disabled={disabled} onPress={() => onChange('')} hitSlop={6} className="size-8 items-center justify-center rounded-full active:bg-paper-200">
                  <X size={16} strokeWidth={1.75} color={colors['ink-500']} />
                </Pressable>
              )
            : null}
        </View>
      </FormRow>
      {error ? <Text testID={`${testID}-error`} accessibilityRole="alert" className="text-meta text-clay-500">{error}</Text> : null}
      {open
        ? (
            <Animated.View testID={`${testID}-picker`} entering={motion.entering} exiting={motion.exiting} className="rounded-[16px] bg-surface-container p-3" style={{ height: CALENDAR_HEIGHT + 24 }}>
              <DayCalendar value={value} minDate={minDate} maxDate={maxDate} locale={locale} onPick={onChange} />
            </Animated.View>
          )
        : null}
    </Animated.View>
  );
}
