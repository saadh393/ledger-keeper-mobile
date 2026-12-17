import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput, useWindowDimensions } from 'react-native';
import { getDockFieldClass } from '@/features/assistant/utils/dock-type';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type AiDockInputProps = {
  value: string;
  editable: boolean;
  onChangeText: (text: string) => void;
  onHeightChange: (height: number) => void;
  onBlur: () => void;
  /** While a sentence card is open: its question ("how much?"). */
  placeholder?: string;
  /** Number pad for an amount blank. */
  numeric?: boolean;
  /** Enter moves to the next blank instead of a new line. */
  onSubmit?: () => void;
};

const maxHeight = 136;
/** The slot's 1 dp border on top and bottom sits outside the text box. */
const slotBorder = 2;

export function AiDockInput({ value, editable, onChangeText, onHeightChange, onBlur, placeholder, numeric = false, onSubmit }: AiDockInputProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const fieldClass = getDockFieldClass(useWindowDimensions().width);

  return (
    <TextInput
      testID="ai-bar-input"
      value={value}
      onChangeText={onChangeText}
      onContentSizeChange={event => onHeightChange(Math.min(event.nativeEvent.contentSize.height + slotBorder, maxHeight))}
      onBlur={onBlur}
      autoFocus
      multiline
      editable={editable}
      placeholder={placeholder ?? t('assistant.bar.typePlaceholder')}
      keyboardType={numeric ? 'decimal-pad' : 'default'}
      submitBehavior={onSubmit ? 'submit' : 'newline'}
      returnKeyType={onSubmit ? 'next' : 'default'}
      onSubmitEditing={onSubmit}
      placeholderTextColor={themeColors['ink-500']}
      accessibilityLabel={t('assistant.bar.inputLabel')}
      className={`size-full px-4 text-ink-900 ${fieldClass}`}
      // Top alignment: the padding already centres one line, and the first line stays put when a second arrives.
      style={{ textAlignVertical: 'top' }}
    />
  );
}
