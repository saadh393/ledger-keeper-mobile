import { PencilLine, Plus, X } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, TextInput, View } from 'react-native';
import Animated, { FadeOut } from 'react-native-reanimated';
import { Text } from '@/components/ui';
import { durations } from '@/lib/theme/motion';
import { textSwapIn } from '@/lib/theme/text-swap';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type NoteFieldProps = {
  note: string;
  onChange: (note: string) => void;
};

const quickOut = FadeOut.duration(durations.quick);

/**
 * "Add note" opens a field with ×. Leaving the field folds the note into a chip (× still clears it);
 * an empty note just closes. Each state swaps in place.
 */
export function NoteField({ note, onChange }: NoteFieldProps) {
  const { t } = useTranslation();
  const colors = useThemeColors();
  const [open, setOpen] = React.useState(false);

  const clear = () => {
    onChange('');
    setOpen(false);
  };

  return (
    <View className="min-h-11 items-center justify-center">
      {open
        ? (
            <Animated.View key="field" entering={textSwapIn} exiting={quickOut} className="min-h-11 w-full flex-row items-center gap-1 rounded-xl border border-accent bg-paper-100 pr-1 pl-3.5">
              <TextInput
                testID="by-hand-note-input"
                value={note}
                onChangeText={onChange}
                autoFocus
                maxLength={120}
                returnKeyType="done"
                onSubmitEditing={() => setOpen(false)}
                onBlur={() => {
                  onChange(note.trim());
                  setOpen(false);
                }}
                placeholder={t('ledger.byHand.notePlaceholder')}
                placeholderTextColor={colors['ink-500']}
                accessibilityLabel={t('ledger.byHand.notePlaceholder')}
                className="flex-1 py-2.5 text-body-l text-ink-900"
              />
              <Pressable testID="by-hand-note-clear" accessibilityRole="button" accessibilityLabel={t('ledger.byHand.removeNote')} onPress={clear} hitSlop={6} className="size-9 items-center justify-center rounded-full active:bg-paper-200">
                <X size={16} strokeWidth={2} color={colors['ink-500']} />
              </Pressable>
            </Animated.View>
          )
        : note
          ? (
              <Animated.View key="chip" entering={textSwapIn} exiting={quickOut} className="max-w-full flex-row items-center rounded-full bg-paper-100 pl-3">
                <Pressable testID="by-hand-note-edit" accessibilityRole="button" accessibilityLabel={t('ledger.byHand.editNote', { note })} onPress={() => setOpen(true)} className="min-h-9 shrink flex-row items-center gap-1.5">
                  <PencilLine size={14} strokeWidth={2} color={colors['ink-700']} />
                  <Text numberOfLines={1} className="shrink text-label font-semibold text-ink-900">{note}</Text>
                </Pressable>
                <Pressable testID="by-hand-note-clear" accessibilityRole="button" accessibilityLabel={t('ledger.byHand.removeNote')} onPress={clear} hitSlop={6} className="size-9 items-center justify-center rounded-full active:bg-paper-200">
                  <X size={14} strokeWidth={2} color={colors['ink-500']} />
                </Pressable>
              </Animated.View>
            )
          : (
              <Animated.View key="add" entering={textSwapIn} exiting={quickOut}>
                <Pressable testID="by-hand-note-add" accessibilityRole="button" onPress={() => setOpen(true)} className="min-h-9 flex-row items-center gap-1.5 rounded-full px-3 active:bg-paper-200">
                  <Plus size={16} strokeWidth={2} color={colors.accent} />
                  <Text className="text-label font-semibold text-link">{t('ledger.byHand.addNote')}</Text>
                </Pressable>
              </Animated.View>
            )}
    </View>
  );
}
