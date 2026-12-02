import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';

export type SummaryArtifactStatProps = {
  label: string;
  value: string;
  dotClassName?: string;
  delta?: string | null;
  testID: string;
};

export function SummaryArtifactStat({ label, value, dotClassName, delta, testID }: SummaryArtifactStatProps) {
  return (
    <View testID={testID} className="min-w-0 flex-1 rounded-2xl bg-paper-200 px-3 py-2.5">
      <View className="flex-row items-center gap-1.5">
        {dotClassName ? <View className={`size-2 rounded-full ${dotClassName}`} /> : null}
        <Text numberOfLines={1} className="shrink text-meta font-medium text-ink-500">{label}</Text>
      </View>
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.6} className="mt-0.5 text-row-title font-semibold text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>{value}</Text>
      {delta ? <Text testID={`${testID}-delta`} className="text-meta text-ink-500" style={{ fontVariant: ['tabular-nums'] }}>{delta}</Text> : null}
    </View>
  );
}
