import type { LucideIcon } from 'lucide-react-native';
import { CalendarDays, ChevronDown, Clock, Plus, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text, useBottomSheetModalRef } from '@/components/ui';
import { enterFrom } from '@/features/assistant/components/artifacts/artifact-motion';
import { DraftDateSheet } from '@/features/assistant/components/artifacts/draft-date-field';
import { formatDayHeader } from '@/lib/format/day-header';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type DetailChipProps = {
  label: string;
  icon: LucideIcon;
  selected?: boolean;
  chevron?: boolean;
  disabled?: boolean;
  onPress: () => void;
  accessibilityLabel?: string;
  testID: string;
  children?: React.ReactNode;
};

/** Small optional-detail chip under the tray (32 dp, hit slop to 48). Set = selected fill. */
export function DetailChip({ label, icon: Icon, selected = false, chevron, disabled, onPress, accessibilityLabel, testID, children }: DetailChipProps) {
  const colors = useThemeColors();
  const ink = selected ? colors['on-selected'] : colors['ink-700'];
  return (
    <View className={`min-h-8 flex-row items-center rounded-full border ${selected ? 'border-transparent bg-selected' : 'border-border bg-paper-100'} ${disabled ? 'opacity-50' : ''}`}>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel ?? label}
        accessibilityState={{ selected, disabled }}
        disabled={disabled}
        hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
        onPress={onPress}
        className={`min-h-8 flex-row items-center gap-1.5 rounded-full pl-3 ${children ? 'pr-1' : 'pr-3'} active:opacity-80`}
      >
        <Icon size={14} strokeWidth={1.8} color={ink} />
        <Text numberOfLines={1} className={`shrink text-label tabular-nums ${selected ? 'text-on-selected' : 'text-ink-900'}`}>{label}</Text>
        {chevron ? <ChevronDown size={12} strokeWidth={2} color={colors['ink-500']} /> : null}
      </Pressable>
      {children}
    </View>
  );
}

export function DetailChipRow({ children }: { children: React.ReactNode }) {
  return <View className="flex-row flex-wrap gap-2 pb-2">{children}</View>;
}

function useDayLabel() {
  const { i18n } = useTranslation();
  const locale = resolveLanguage(i18n.language);
  return (iso: string) => formatDayHeader(iso, locale, new Date());
}

export type SentenceDateChipProps = {
  value: string;
  onChange: (dateIso: string) => void;
  disabled?: boolean;
  testID: string;
};

/** Date of the entry: "Today ▾", opens the date sheet (no future dates). */
export function SentenceDateChip({ value, onChange, disabled, testID }: SentenceDateChipProps) {
  const { t } = useTranslation();
  const modal = useBottomSheetModalRef();
  const day = useDayLabel();
  const title = t('assistant.draft.date');
  return (
    <>
      <DetailChip testID={testID} icon={CalendarDays} chevron label={day(value)} accessibilityLabel={`${title}, ${day(value)}`} disabled={disabled} onPress={() => modal.present()} />
      <DraftDateSheet modal={modal} title={title} value={value} onChange={onChange} />
    </>
  );
}

export type DueDateChipProps = {
  value: string | null;
  onChange: (dateIso: string | null) => void;
  disabled?: boolean;
};

/** "+ Due date" → "🕒 Due 20 Dec ✕". The set chip scales in from 0.94. */
export function DueDateChip({ value, onChange, disabled }: DueDateChipProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const reducedMotion = useReducedMotion();
  const modal = useBottomSheetModalRef();
  const day = useDayLabel();
  const [firstValue] = React.useState(value);
  const animate = value !== firstValue && !reducedMotion;
  const label = value ? t('assistant.debtDraft.dueOn', { date: day(value) }) : t('assistant.debtDraft.addDueDate');

  return (
    <>
      <Animated.View key={value ? 'set' : 'unset'} entering={animate && value ? enterFrom({ scale: 0.94 }) : undefined}>
        <DetailChip testID="debt-draft-due-date" icon={value ? Clock : Plus} selected={Boolean(value)} label={label} disabled={disabled} onPress={() => modal.present()}>
          {value
            ? (
                <Pressable
                  testID="debt-draft-due-date-clear"
                  accessibilityRole="button"
                  accessibilityLabel={t('loans.form.clearDueDate')}
                  disabled={disabled}
                  hitSlop={10}
                  onPress={() => onChange(null)}
                  className="mr-1 size-[22px] items-center justify-center rounded-full active:bg-paper-200"
                >
                  <X size={12} strokeWidth={2.2} color={colors['on-selected']} />
                </Pressable>
              )
            : null}
        </DetailChip>
      </Animated.View>
      <DraftDateSheet modal={modal} title={t('loans.form.dueDate')} value={value} allowFuture onChange={onChange} />
    </>
  );
}
