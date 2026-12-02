import type { LucideIcon } from 'lucide-react-native';
import type { Tone } from '@/components/ui';
import type { ColorToken } from '@/lib/theme/colors';
import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ArtifactCardProps = {
  label?: string;
  icon?: LucideIcon;
  meta?: React.ReactNode;
  tone?: Tone;
  summary?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  testID: string;
};

const bandColors: Record<Tone, string> = {
  info: 'bg-paper-200',
  income: 'bg-forest-100',
  expense: 'bg-clay-100',
  warning: 'bg-wheat-200',
};

const iconColors: Record<Tone, ColorToken> = {
  info: 'link',
  income: 'forest-500',
  expense: 'clay-500',
  warning: 'wheat-500',
};

export function ArtifactCard({ label, icon: Icon, meta, tone = 'info', summary, footer, children, testID }: ArtifactCardProps) {
  const themeColors = useThemeColors();

  return (
    <View testID={testID} className="overflow-hidden rounded-3xl border border-card-border bg-card">
      <View accessible={Boolean(summary)} accessibilityLabel={summary}>
        {label
          ? (
              <View testID={`${testID}-band`} className={`flex-row items-center gap-2.5 border-b border-card-border px-4 py-2.5 ${bandColors[tone]}`}>
                {Icon ? <Icon size={16} strokeWidth={1.9} color={themeColors[iconColors[tone]]} /> : null}
                <Text numberOfLines={1} className="min-w-0 flex-1 text-label text-ink-700">{label}</Text>
                {meta}
              </View>
            )
          : null}
        <View className={`px-4 pb-1 ${label ? 'pt-1' : 'pt-3.5'}`}>{children}</View>
      </View>
      {footer ? <View className="flex-row flex-wrap items-center gap-2 border-t border-card-border px-2 py-1">{footer}</View> : null}
    </View>
  );
}
