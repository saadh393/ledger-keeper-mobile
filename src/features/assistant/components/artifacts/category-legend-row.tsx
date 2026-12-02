import * as React from 'react';
import { View } from 'react-native';
import { Meter, Text } from '@/components/ui';

export type CategoryLegendRowProps = {
  name: string;
  color: string;
  amount: string;
  share: string;
  percent: number;
  testID: string;
};

export function CategoryLegendRow({ name, color, amount, share, percent, testID }: CategoryLegendRowProps) {
  return (
    <View testID={testID}>
      <View className="flex-row items-center gap-2">
        <View className="size-2.5 rounded-full" style={{ backgroundColor: color }} />
        <Text numberOfLines={1} className="min-w-0 flex-1 text-body text-ink-900">{name}</Text>
        <Text className="text-row-title font-semibold text-ink-900" style={{ fontVariant: ['tabular-nums'] }}>{amount}</Text>
        <Text className="min-w-10 text-right text-meta text-ink-500" style={{ fontVariant: ['tabular-nums'] }}>{share}</Text>
      </View>
      <Meter percent={percent} color={color} className="mt-2 ml-[18px] h-1" />
    </View>
  );
}
