import type { NetworkLogEntry } from '@/lib/network-log/types';
import * as Clipboard from 'expo-clipboard';
import * as React from 'react';
import { useTranslation } from 'react-i18next';
import { Pressable, StyleSheet, View } from 'react-native';
import { showMessage } from 'react-native-flash-message';
import { Text } from '@/components/ui';
import { formatLogCopy, formatLogMeta, formatLogStatus } from '@/features/network-log/utils/format-log-entry';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type NetworkLogRowProps = {
  entry: NetworkLogEntry;
};

export function NetworkLogRow({ entry }: NetworkLogRowProps) {
  const { t } = useTranslation();
  const themeColors = useThemeColors();
  const color = entry.error ? themeColors['clay-500'] : themeColors['forest-500'];
  const status = formatLogStatus(entry);

  const copy = async () => {
    await Clipboard.setStringAsync(formatLogCopy(entry));
    showMessage({ message: t('networkLog.copied'), type: 'success', duration: 2000 });
  };

  return (
    <Pressable
      testID={`network-log-row-${entry.id}`}
      accessibilityRole="button"
      accessibilityLabel={`${entry.method} ${entry.path}, ${status}`}
      accessibilityHint={t('networkLog.copyHint')}
      onPress={copy}
      className="gap-1 px-4 py-3 active:bg-paper-200"
      style={{ borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: themeColors['border-strong'] }}
    >
      <View className="flex-row items-start gap-3">
        <Text className="w-12 pt-0.5 text-label text-ink-500">{entry.method}</Text>
        <Text numberOfLines={2} className="flex-1 text-row-title text-ink-900">{entry.path}</Text>
        <Text
          className="overflow-hidden rounded-full px-2 py-0.5 text-label"
          style={{ color, backgroundColor: withAlpha(color, 0.16), fontVariant: ['tabular-nums'] }}
        >
          {status}
        </Text>
      </View>
      <Text selectable className="pl-[60px] text-meta text-ink-500" style={{ fontVariant: ['tabular-nums'] }}>{formatLogMeta(entry)}</Text>
      {entry.error ? <Text selectable className="pl-[60px] text-meta text-clay-500">{entry.error}</Text> : null}
    </Pressable>
  );
}
