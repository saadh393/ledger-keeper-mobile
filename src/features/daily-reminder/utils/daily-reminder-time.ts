import type { Language } from '@/lib/i18n/resources';
import { DEFAULT_DAILY_REMINDER_TIME } from '@/features/daily-reminder/store/use-daily-reminder-store';
import { dateTimeFormat } from '@/lib/format/intl-cache';
import { resolveLocale } from '@/lib/format/locale';
import { toLocaleDigits } from '@/lib/format/locale-digits';

export type ClockTime = { hour: number; minute: number };

/** "HH:mm" → hour and minute. A bad value falls back to the default time. */
export function parseClockTime(value: string): ClockTime {
  const match = /^(\d{2}):(\d{2})$/.exec(value);
  const hour = match ? Number(match[1]) : Number.NaN;
  const minute = match ? Number(match[2]) : Number.NaN;
  if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59)
    return { hour, minute };
  return parseClockTime(DEFAULT_DAILY_REMINDER_TIME);
}

export function toClockString(date: Date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
}

/** Today at the given phone time. */
export function clockToDate({ hour, minute }: ClockTime, now = new Date()) {
  const date = new Date(now);
  date.setHours(hour, minute, 0, 0);
  return date;
}

/** "9:00 PM" / "৯:০০ PM". Phone time zone, because the daily trigger fires on phone time. */
export function formatClockTime(value: string, locale: Language) {
  const formatter = dateTimeFormat(resolveLocale(locale), { hour: 'numeric', minute: '2-digit', hour12: true });
  return toLocaleDigits(formatter.format(clockToDate(parseClockTime(value))), locale);
}
