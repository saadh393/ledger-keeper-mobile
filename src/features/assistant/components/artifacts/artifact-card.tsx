import type { LucideIcon } from 'lucide-react-native';
import type { Tone } from '@/components/ui';
import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion, withTiming } from 'react-native-reanimated';
import { ToneTile } from '@/components/ui';
import { successPop, useLiveSwap } from '@/features/assistant/components/artifacts/artifact-motion';
import { MorphHeight } from '@/features/assistant/components/artifacts/morph-height';
import { SwapText } from '@/features/assistant/components/artifacts/swap-text';
import { standardEasing } from '@/lib/theme/motion';
import { useThemeColors } from '@/lib/theme/use-theme-colors';

export type ArtifactCardProps = {
  label?: string;
  icon?: LucideIcon;
  meta?: React.ReactNode;
  /** `muted` = discarded (paper-200 tile, ink-500 icon). */
  tone?: Tone | 'muted';
  summary?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
  testID: string;
  /** Pop the header icon when the card arrives from a live state change (saved). */
  celebrate?: boolean;
  /** The label swaps in from above (going back, discarded). */
  labelDown?: boolean;
  /** Spring the card height when the body changes (sentence cards). */
  morph?: boolean;
};

/** The old tile leaves in 150 ms, shrinking to 0.6, while the new one pops in at the same spot. */
function tileExit() {
  'worklet';
  const timing = { duration: 150, easing: standardEasing };
  return {
    initialValues: { opacity: 1, transform: [{ scale: 1 }] },
    animations: { opacity: withTiming(0, timing), transform: [{ scale: withTiming(0.6, timing) }] },
  };
}

export function ArtifactCard({ label, icon, meta, tone = 'info', summary, footer, children, testID, celebrate = false, labelDown, morph = false }: ArtifactCardProps) {
  const reducedMotion = useReducedMotion();
  const liveSwap = useLiveSwap();
  const colors = useThemeColors();
  const tileKey = `${tone}:${icon?.displayName ?? ''}`;
  const [firstTileKey] = React.useState(tileKey);
  const tileChanged = tileKey !== firstTileKey && !reducedMotion;
  const popIcon = (celebrate && liveSwap && !reducedMotion) || tileChanged;
  const Icon = icon;

  const body = <View className={`px-4 ${label ? 'pt-1' : 'pt-4'} ${footer ? 'pb-1' : 'pb-4'}`}>{children}</View>;
  const footerRow = footer ? <View className="flex-row flex-wrap items-center justify-end gap-x-2 px-2 pb-2">{footer}</View> : null;

  return (
    <View testID={testID} className="rounded-3xl bg-surface-container">
      <View accessible={Boolean(summary)} accessibilityLabel={summary}>
        {label
          ? (
              <View testID={`${testID}-header`} accessibilityRole={summary ? undefined : 'header'} className="min-h-11 flex-row items-center gap-2.5 px-4 pt-3">
                {Icon
                  ? (
                      <View className="size-7">
                        <Animated.View key={tileKey} entering={popIcon ? successPop : undefined} exiting={tileChanged ? tileExit : undefined} style={StyleSheet.absoluteFill}>
                          {tone === 'muted'
                            ? <ToneTile tone="info" icon={<Icon color={colors['ink-500']} />} iconSize={15} className="size-7 rounded-[9px]" style={{ backgroundColor: colors['paper-200'] }} />
                            : <ToneTile tone={tone} icon={Icon} iconSize={15} className="size-7 rounded-[9px]" />}
                        </Animated.View>
                      </View>
                    )
                  : null}
                <SwapText text={label} down={labelDown} numberOfLines={2} className="text-label text-ink-700" containerStyle={styles.label} />
                {meta}
              </View>
            )
          : null}
        {morph ? null : body}
      </View>
      {morph
        ? (
            <MorphHeight>
              {body}
              {footerRow}
            </MorphHeight>
          )
        : footerRow}
    </View>
  );
}

const styles = StyleSheet.create({
  label: { flex: 1, minWidth: 0 },
});
