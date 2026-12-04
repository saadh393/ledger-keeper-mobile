import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { TextInput } from 'react-native';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type AiDockInputProps = {
  value: string;
  editable: boolean;
  onChangeText: (text: string) => void;
  onHeightChange: (height: number) => void;
  onBlur: () => void;
};

const maxHeight = 136;
/** The slot's 1 dp border on top and bottom sits outside the text box. */
const slotBorder = 2;

export function AiDockInput({ value, editable, onChangeText, onHeightChange, onBlur }: AiDockInputProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();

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
      placeholder={t('assistant.bar.typePlaceholder')}
      placeholderTextColor={themeColors['ink-500']}
      accessibilityLabel={t('assistant.bar.inputLabel')}
      className="size-full px-4 py-[11px] text-body-l text-ink-900"
      // Top alignment: the padding already centres one line, and the first line stays put when a second arrives.
      style={{ textAlignVertical: 'top' }}
    />
  );
}
