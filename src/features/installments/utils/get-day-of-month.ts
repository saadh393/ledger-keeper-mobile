import { toDayKey } from '@/lib/format/day-key';

export function getDayOfMonth(date: Date) {
  return Number(toDayKey(date).slice(8));
}
