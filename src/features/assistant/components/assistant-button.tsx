import { Sparkles } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { useAssistantStore } from '@/features/assistant/store/use-assistant-store';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export function AssistantButton() {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const open = useAssistantStore(state => state.open);

  return (
    <Pressable
      testID="assistant-button"
      accessibilityRole="button"
      accessibilityLabel={t('assistant.sheet.open')}
      onPress={open}
      hitSlop={4}
      className="size-11 items-center justify-center rounded-full active:bg-paper-200"
    >
      <Sparkles size={22} strokeWidth={1.75} color={themeColors.link} />
    </Pressable>
  );
}
