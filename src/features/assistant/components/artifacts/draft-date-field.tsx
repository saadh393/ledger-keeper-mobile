import { CalendarDays, ChevronDown, ChevronRight, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, View } from 'react-native';
import { BottomSheet, Text, useBottomSheetModalRef } from '@/components/ui';
import { TransactionDatePicker } from '@/features/ledger/components/transaction-date-picker';
import { formatDate } from '@/lib/format/date';
import { resolveLanguage } from '@/lib/i18n/resolve-language';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type DraftDateFieldProps = {
  value: string | null;
  onChange: (dateIso: string) => void;
  disabled: boolean;
  label?: string;
  placeholder?: string;
  onClear?: () => void;
  allowFuture?: boolean;
  testID?: string;
};

export function DraftDateField({ value, onChange, disabled, label, placeholder, onClear, allowFuture, testID = 'draft-date' }: DraftDateFieldProps) {
  const { t, i18n } = useTranslation();
  const themeColors = useThemeColors();
  const modal = useBottomSheetModalRef();
  const title = label ?? t('assistant.draft.date');
  const shown = value ? formatDate(value, resolveLanguage(i18n.language)) : placeholder ?? '';

  return (
    <View className="mb-4">
      <Text className="mb-1 text-label text-ink-900">{title}</Text>
      <View className="flex-row items-center gap-2">
        <Pressable
          testID={testID}
          accessibilityRole="button"
          accessibilityLabel={`${title}, ${shown}`}
          disabled={disabled}
          onPress={() => modal.present()}
          className={`min-h-[44px] flex-1 flex-row items-center rounded-[12px] bg-paper-100 px-4 py-3 active:opacity-80 ${disabled ? 'opacity-50' : ''}`}
        >
          <Text numberOfLines={1} className={`flex-1 text-body-l tabular-nums ${value ? 'text-ink-900' : 'text-ink-500'}`}>{shown}</Text>
          <ChevronRight size={18} strokeWidth={1.75} color={themeColors['ink-500']} />
        </Pressable>
        {value && onClear
          ? (
              <Pressable
                testID={`${testID}-clear`}
                accessibilityRole="button"
                accessibilityLabel={t('loans.form.clearDueDate')}
                disabled={disabled}
                hitSlop={4}
                onPress={onClear}
                className="size-11 items-center justify-center rounded-full active:bg-paper-100"
              >
                <X size={18} strokeWidth={1.75} color={themeColors['ink-500']} />
              </Pressable>
            )
          : null}
      </View>
      <DraftDateSheet modal={modal} title={title} value={value} allowFuture={allowFuture} onChange={onChange} />
    </View>
  );
}

type DraftDateSheetProps = {
  modal: ReturnType<typeof useBottomSheetModalRef>;
  title: string;
  value: string | null;
  allowFuture?: boolean;
  onChange: (dateIso: string) => void;
};

function DraftDateSheet({ modal, title, value, allowFuture, onChange }: DraftDateSheetProps) {
  return (
    <BottomSheet ref={modal.ref} title={title} snapPoints={['70%']} showCloseButton>
      <View className="flex-1 px-4 pb-4">
        <TransactionDatePicker
          selected={value ?? new Date().toISOString()}
          allowFuture={allowFuture}
          onSelect={(dateIso) => {
            onChange(dateIso);
            modal.dismiss();
          }}
          onBack={modal.dismiss}
        />
      </View>
    </BottomSheet>
  );
}

export type DraftDateChipProps = {
  value: string;
  onChange: (dateIso: string) => void;
  disabled: boolean;
  testID?: string;
};

/** Compact date: a chip with a calendar icon that opens the same date picker sheet. */
export function DraftDateChip({ value, onChange, disabled, testID = 'draft-date' }: DraftDateChipProps) {
  const { t, i18n } = useTranslation();
  const themeColors = useThemeColors();
  const modal = useBottomSheetModalRef();
  const title = t('assistant.draft.date');
  const shown = formatDate(value, resolveLanguage(i18n.language));

  return (
    <>
      <Pressable
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${shown}`}
        accessibilityHint={t('receipts.draft.changeDate')}
        disabled={disabled}
        hitSlop={4}
        onPress={() => modal.present()}
        className={`min-h-9 flex-row items-center gap-1.5 rounded-full border border-border bg-paper-100 pr-2.5 pl-3 active:bg-paper-200 ${disabled ? 'opacity-50' : ''}`}
      >
        <CalendarDays size={15} strokeWidth={1.8} color={themeColors['ink-700']} />
        <Text numberOfLines={1} className="shrink text-label text-ink-900 tabular-nums">{shown}</Text>
        <ChevronDown size={14} strokeWidth={2} color={themeColors['ink-500']} />
      </Pressable>
      <DraftDateSheet modal={modal} title={title} value={value} onChange={onChange} />
    </>
  );
}
