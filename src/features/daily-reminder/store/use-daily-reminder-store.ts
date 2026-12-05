import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';

/** "HH:mm", phone time. 21:00: the end of the day, when the day's spending is easy to recall. */
export const DEFAULT_DAILY_REMINDER_TIME = '21:00';

type DailyReminderState = {
  enabled: boolean;
  time: string;
  /** The permission prompt was shown once for this reminder. It is not shown again on app start. */
  asked: boolean;
  setEnabled: (enabled: boolean) => void;
  setTime: (time: string) => void;
  markAsked: () => void;
};

// A phone setting, like the theme: it stays after sign-out.
export const useDailyReminderStore = create<DailyReminderState>()(
  persist(
    set => ({
      enabled: true,
      time: DEFAULT_DAILY_REMINDER_TIME,
      asked: false,
      setEnabled: enabled => set({ enabled }),
      setTime: time => set({ time }),
      markAsked: () => set({ asked: true }),
    }),
    { name: 'daily_reminder', storage: createJSONStorage(() => zustandStorage) },
  ),
);
