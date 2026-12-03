import * as React from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { artifactMotion, fadeRise } from '@/features/assistant/components/artifacts/artifact-motion';

export type ArtifactRowsProps = {
  children: React.ReactNode;
  inset?: number;
};

const { staggerMs, staggerCap, rise } = artifactMotion;
// Built once: index n of the newly shown rows starts n × 40 ms later, capped.
const rowEnter = Array.from({ length: staggerCap + 1 }, (_, index) => fadeRise(rise, undefined, index * staggerMs));

/**
 * Rows split by hairlines. Rows that exist on first render do not animate
 * (the message around them already rises in). Rows added later, such as
 * after "Show all", fade-rise in one after another.
 */
export function ArtifactRows({ children, inset = 0 }: ArtifactRowsProps) {
  const rows = React.Children.toArray(children);
  const [initialCount] = React.useState(rows.length);
  const reducedMotion = useReducedMotion();

  return rows.map((child, index) => {
    const added = index - initialCount;
    return (
      <Animated.View key={React.isValidElement(child) ? child.key : index} entering={added >= 0 && !reducedMotion ? rowEnter[Math.min(added, staggerCap)] : undefined}>
        {index ? <View aria-hidden className="bg-border-strong" style={{ height: StyleSheet.hairlineWidth, marginLeft: inset }} /> : null}
        {child}
      </Animated.View>
    );
  });
}
