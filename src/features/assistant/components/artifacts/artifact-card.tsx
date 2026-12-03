import type { LucideIcon } from 'lucide-react-native';
import type { Tone } from '@/components/ui';
import * as React from 'react';
import { View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { Text, ToneTile } from '@/components/ui';
import { artifactMotion, successPop, useLiveSwap } from '@/features/assistant/components/artifacts/artifact-motion';
import { ArtifactStatusFade } from '@/features/assistant/components/artifacts/artifact-status-fade';

export type ArtifactCardProps = {
  label?: string;
  icon?: LucideIcon;
  meta?: React.ReactNode;
  tone?: Tone;
  summary?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  testID: string;
  /** Pop the header icon when the card arrives from a live state change (saved). */
  celebrate?: boolean;
};

export function ArtifactCard({ label, icon, meta, tone = 'info', summary, footer, children, testID, celebrate = false }: ArtifactCardProps) {
  const reducedMotion = useReducedMotion();
  const liveSwap = useLiveSwap();
  const popIcon = celebrate && liveSwap && !reducedMotion;

  return (
    <View testID={testID} className="rounded-3xl bg-surface-container">
      <View accessible={Boolean(summary)} accessibilityLabel={summary}>
        {label
          ? (
              <View testID={`${testID}-header`} accessibilityRole={summary ? undefined : 'header'} className="min-h-11 flex-row items-center gap-2.5 px-4 pt-3">
                {icon
                  ? (
                      <Animated.View entering={popIcon ? successPop : undefined}>
                        <ToneTile tone={tone} icon={icon} iconSize={15} className="size-7 rounded-[9px]" />
                      </Animated.View>
                    )
                  : null}
                <ArtifactStatusFade status={label} distance={artifactMotion.swapRise} className="min-w-0 flex-1">
                  <Text numberOfLines={2} className="text-label text-ink-700">{label}</Text>
                </ArtifactStatusFade>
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
