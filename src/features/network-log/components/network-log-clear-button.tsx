import { Trash2 } from 'lucide-react-native';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable } from 'react-native';
import { useNetworkLogStore } from '@/lib/network-log/use-network-log-store';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export function NetworkLogClearButton() {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const isEmpty = useNetworkLogStore(state => state.entries.length === 0);
  const clear = useNetworkLogStore(state => state.clear);

  return (
    <Pressable
      testID="network-log-clear"
      accessibilityRole="button"
      accessibilityLabel={t('networkLog.clear')}
      accessibilityState={{ disabled: isEmpty }}
      disabled={isEmpty}
      onPress={clear}
      hitSlop={4}
      className="size-11 items-center justify-center rounded-full active:bg-paper-200"
    >
      <Trash2 size={22} strokeWidth={1.75} color={isEmpty ? themeColors['ink-500'] : themeColors['ink-700']} />
    </Pressable>
  );
}
