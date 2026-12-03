import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { registerSignOutHook } from '@/features/auth';
import { zustandStorage } from '@/lib/storage';

export type ReminderTime = { hour: number; minute: number };

/** "HH:mm" in Asia/Dhaka, the app's time zone. */
export const DEFAULT_REMINDER_TIME = '10:00';

export function parseReminderTime(value: string | undefined): ReminderTime {
  const match = /^(\d{2}):(\d{2})$/.exec(value ?? '');
  const hour = match ? Number(match[1]) : Number.NaN;
  const minute = match ? Number(match[2]) : Number.NaN;
  if (hour >= 0 && hour <= 23 && minute >= 0 && minute <= 59)
    return { hour, minute };
  return parseReminderTime(DEFAULT_REMINDER_TIME);
}

type ReminderTimesState = {
  /** Plan id → "HH:mm". The backend stores only the day, so the time lives on this phone. */
  times: Record<string, string>;
  setTime: (planId: string, time: string | null) => void;
  reset: () => void;
};

export const useReminderTimesStore = create<ReminderTimesState>()(
  persist(
    set => ({
      times: {},
      setTime: (planId, time) => set((state) => {
        const { [planId]: _previous, ...rest } = state.times;
        return { times: time ? { ...rest, [planId]: time } : rest };
      }),
      reset: () => set({ times: {} }),
    }),
    { name: 'installment_reminder_times', storage: createJSONStorage(() => zustandStorage) },
  ),
);

registerSignOutHook(() => useReminderTimesStore.getState().reset());
