import type { LucideIcon } from 'lucide-react-native';
import type { Tone } from '@/components/ui';
import * as React from 'react';
import { View } from 'react-native';
import { Text, ToneTile } from '@/components/ui';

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

export function ArtifactCard({ label, icon, meta, tone = 'info', summary, footer, children, testID }: ArtifactCardProps) {
  return (
    <View testID={testID} className="rounded-3xl bg-surface-container">
      <View accessible={Boolean(summary)} accessibilityLabel={summary}>
        {label
          ? (
              <View testID={`${testID}-header`} accessibilityRole={summary ? undefined : 'header'} className="min-h-11 flex-row items-center gap-2.5 px-4 pt-3">
                {icon ? <ToneTile tone={tone} icon={icon} iconSize={15} className="size-7 rounded-[9px]" /> : null}
                <Text numberOfLines={2} className="min-w-0 flex-1 text-label text-ink-700">{label}</Text>
                {meta}
              </View>
            )
          : null}
        <View className={`px-4 ${label ? 'pt-1' : 'pt-4'} ${footer ? 'pb-1' : 'pb-4'}`}>{children}</View>
      </View>
      {footer ? <View className="flex-row flex-wrap items-center justify-end gap-x-2 px-2 pb-2">{footer}</View> : null}
    </View>
  );
}
