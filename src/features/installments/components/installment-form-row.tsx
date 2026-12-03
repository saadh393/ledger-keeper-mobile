import * as React from 'react';
import { View } from 'react-native';
import { Text } from '@/components/ui';

export type InstallmentFormRowProps = {
  label: string;
  hint?: string;
  children: React.ReactNode;
  /** The label keeps one line and the control fills the rest (120–176dp), e.g. a text input. */
  fill?: boolean;
};

/**
 * Label on the left, a compact control on the right. The label takes the free
 * space and wraps; when it gets narrower than 120dp (large font scale, small
 * screen) the control moves to its own line and stays right-aligned.
 */
export function InstallmentFormRow({ label, hint, children, fill = false }: InstallmentFormRowProps) {
  return (
    <View className="min-h-[44px] flex-row flex-wrap items-center gap-x-4 gap-y-2">
      <View className={fill ? 'shrink-0 gap-0.5' : 'min-w-[120px] flex-1 gap-0.5'}>
        <Text className="text-row-title text-ink-900">{label}</Text>
        {hint ? <Text className="text-meta text-ink-500">{hint}</Text> : null}
      </View>
      <View className={fill ? 'ml-auto max-w-[176px] min-w-[120px] flex-1' : 'ml-auto'}>{children}</View>
    </View>
  );
}
