import type { LucideIcon } from 'lucide-react-native';
import * as React from 'react';
import { Pressable, View } from 'react-native';
import { Text } from '@/components/ui/text';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

/** Building blocks for the expanded view of a list row (installments, loans). */

export function DetailStat({ label, value, tone }: { label: string; value: string; tone?: 'forest' | 'clay' }) {
  const color = tone === 'forest' ? 'text-forest-500' : tone === 'clay' ? 'text-clay-500' : 'text-ink-900';
  return (
    <View className="min-w-[88px] flex-1 gap-0.5 rounded-[12px] bg-paper-200 px-3 py-2">
      <Text className="text-meta text-ink-500">{label}</Text>
      <Text numberOfLines={1} adjustsFontSizeToFit className={`text-row-title font-semibold ${color}`} style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

export function DetailInfoRow({ icon: Icon, label, value, testID }: { icon: LucideIcon; label: string; value: string; testID?: string }) {
  const colors = useThemeColors();
  return (
    <View testID={testID} className="min-h-[32px] flex-row items-center gap-3">
      <Icon size={16} strokeWidth={1.75} color={colors['ink-500']} />
      <Text className="text-body text-ink-700">{label}</Text>
      <Text numberOfLines={2} className="flex-1 text-right text-body text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
    </View>
  );
}

export function DetailIconAction({ icon: Icon, label, testID, color, onPress }: { icon: LucideIcon; label: string; testID: string; color: string; onPress: () => void }) {
  return (
    <Pressable testID={testID} accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className="size-11 items-center justify-center rounded-full bg-paper-200 active:opacity-70">
      <Icon size={18} strokeWidth={1.75} color={color} />
    </Pressable>
  );
}
