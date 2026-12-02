import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/theme/use-theme-colors';
import { withAlpha } from '@/lib/theme/with-alpha';

export type LoanStatusBadgeProps = {
  label: string;
  tone: 'neutral' | 'warning';
  testID?: string;
};

export function LoanStatusBadge({ label, tone, testID }: LoanStatusBadgeProps) {
  const themeColors = useThemeColors();
  const color = themeColors[tone === 'warning' ? 'wheat-700' : 'ink-500'];

  return (
    <View testID={testID} className="shrink-0 rounded-full px-2 py-0.5" style={{ backgroundColor: withAlpha(color, 0.16) }}>
      <Text className="text-meta font-semibold" style={{ color }}>{label}</Text>
    </View>
  );
}
