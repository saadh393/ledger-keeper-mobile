import * as React from 'react';
import Animated, { useReducedMotion } from 'react-native-reanimated';
import { artifactMotion, fadeRise, LiveSwap, swapExit } from '@/features/assistant/components/artifacts/artifact-motion';

export type ArtifactStatusFadeProps = {
  status: string;
  children: React.ReactNode;
  /** Rise distance of the new state. Cards use the default; inline text uses `artifactMotion.swapRise`. */
  distance?: number;
  className?: string;
};

/**
 * Crossfades between states keyed by `status`. The first render does not
 * animate (the message around it already rises in). Later swaps fade-rise in
 * while the old state fades out faster. Reduced motion keeps only the fade.
 */
export function ArtifactStatusFade({ status, children, distance = artifactMotion.rise, className }: ArtifactStatusFadeProps) {
  const [initialStatus] = React.useState(status);
  const [changed, setChanged] = React.useState(false);
  if (!changed && status !== initialStatus)
    setChanged(true);
  const reducedMotion = useReducedMotion();
  const entering = React.useMemo(() => (changed ? fadeRise(reducedMotion ? 0 : distance) : undefined), [changed, reducedMotion, distance]);

  return (
    <Animated.View key={status} entering={entering} exiting={changed ? swapExit : undefined} className={className}>
      <LiveSwap value={changed}>{children}</LiveSwap>
    </Animated.View>
  );
}
